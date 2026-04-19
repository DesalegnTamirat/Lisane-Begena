import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import rawData from '../data/begenaData.json';
import singerProfilesData from '../data/singerProfiles.json';
import { Hymn, Singer, ParsedData } from '../types';
import { Audio } from 'expo-av';
import * as FileSystem from 'expo-file-system/legacy';
import * as Network from 'expo-network';

type SingerProfile = {
  id: string;
  imageFile?: string | null;
  bio?: string | null;
  description?: string | null;
  origin?: string | null;
  era?: string | null;
};

const singerProfileById = new Map(
  ((singerProfilesData as { singers?: SingerProfile[] }).singers || []).map((profile) => [
    profile.id,
    profile,
  ])
);

// ─── Flatten the nested JSON into flat Hymn[] with singer context ─────────────
function buildHymns(data: ParsedData): { hymns: Hymn[]; singers: Singer[] } {
  const hymns: Hymn[] = [];
  const singers: Singer[] = (data.singers || []).map((singer) => {
    const profile = singerProfileById.get(singer.id);
    return {
      ...singer,
      imageFile: profile?.imageFile ?? singer.imageFile ?? null,
      bio: profile?.bio ?? singer.bio ?? null,
      description: profile?.description ?? singer.description ?? null,
      origin: profile?.origin ?? singer.origin ?? null,
      era: profile?.era ?? singer.era ?? null,
    };
  });

  for (const singer of singers) {
    for (const rawHymn of singer.hymns) {
      hymns.push({
        ...rawHymn,
        singerId: singer.id,
        singerName: singer.name,
        singerTitle: singer.title,
        isFavorite: false,
        ethNumber: rawHymn.ethNumber || String(rawHymn.number || ''),
      });
    }
  }
  return { hymns, singers };
}

const { hymns: ALL_HYMNS, singers: ALL_SINGERS } = buildHymns(rawData as ParsedData);

// ─── Store ────────────────────────────────────────────────────────────────────
interface BegenaState {
  hymns: Hymn[];
  singers: Singer[];
  favorites: string[];
  searchQuery: string;
  filterKignet: string | null;
  filterSingerId: string | null;

  // Audio State
  activeSound: Audio.Sound | null;
  activeHymnId: string | null;
  isPlaying: boolean;
  isLoaded: boolean;
  isLoading: boolean;
  position: number;
  duration: number;
  errorState: 'NONE' | 'NETWORK' | 'NOT_FOUND';

  // Audio Actions
  playAudio: (hymnId: string) => Promise<void>;
  seekAudio: (value: number) => Promise<void>;
  stopAudio: () => Promise<void>;

  // Actions
  toggleFavorite: (hymnId: string) => void;
  setSearchQuery: (q: string) => void;
  setFilterKignet: (k: string | null) => void;
  setFilterSingerId: (id: string | null) => void;
  clearFilters: () => void;

  // Selectors (computed getters)
  getFilteredHymns: () => Hymn[];
  getHymnById: (id: string) => Hymn | undefined;
  getSingerById: (id: string) => Singer | undefined;
  getFavoriteHymns: () => Hymn[];
  getHymnsBySinger: (singerId: string) => Hymn[];
}

export const useBegenaStore = create<BegenaState>()(
  persist(
    (set, get) => ({
      hymns: ALL_HYMNS,
      singers: ALL_SINGERS,
      favorites: [],
      searchQuery: '',
      filterKignet: null,
      filterSingerId: null,

      toggleFavorite: (hymnId) =>
        set((state) => {
          if (state.favorites.includes(hymnId)) {
             return { favorites: state.favorites.filter(id => id !== hymnId) };
          } else {
             return { favorites: [...state.favorites, hymnId] };
          }
        }),

  setSearchQuery: (q) => set({ searchQuery: q }),
  setFilterKignet: (k) => set({ filterKignet: k }),
  setFilterSingerId: (id) => set({ filterSingerId: id }),
  clearFilters: () =>
    set({ searchQuery: '', filterKignet: null, filterSingerId: null }),

  getFilteredHymns: () => {
    const { hymns, searchQuery, filterKignet, filterSingerId, favorites } = get();
    return hymns
      .map((h) => ({ ...h, isFavorite: favorites.includes(h.id) }))
      .filter((h) => {
        if (filterKignet && h.kignet !== filterKignet) return false;
        if (filterSingerId && h.singerId !== filterSingerId) return false;
        if (searchQuery) {
          const q = searchQuery.toLowerCase();
          return (
            h.title.toLowerCase().includes(q) ||
            h.singerName.toLowerCase().includes(q) ||
            h.stanzas.some((s) => s.toLowerCase().includes(q))
          );
        }
        return true;
      });
  },

  getHymnById: (id) => {
    const { hymns, favorites } = get();
    const h = hymns.find((h) => h.id === id);
    if (!h) return undefined;
    return { ...h, isFavorite: favorites.includes(h.id) };
  },

  getSingerById: (id) => get().singers.find((s) => s.id === id),

  getFavoriteHymns: () => {
    const { hymns, favorites } = get();
    return hymns
      .filter((h) => favorites.includes(h.id))
      .map((h) => ({ ...h, isFavorite: true }));
  },

  getHymnsBySinger: (singerId) => {
    const { hymns, favorites } = get();
    return hymns
      .filter((h) => h.singerId === singerId)
      .map((h) => ({ ...h, isFavorite: favorites.includes(h.id) }));
  },

  // ─── AUDIO SYSTEM ────────────────────────────────────────────────────────────
  activeSound: null,
  activeHymnId: null,
  isPlaying: false,
  isLoaded: false,
  isLoading: false,
  position: 0,
  duration: 0,
  errorState: 'NONE',

  playAudio: async (hymnId) => {
    const state = get();
    
    // If clicking the current hymn
    if (state.activeHymnId === hymnId && state.isLoaded) {
      if (state.activeSound) {
        if (state.isPlaying) {
          await state.activeSound.pauseAsync();
        } else {
          await state.activeSound.playAsync();
        }
      }
      return;
    }

    // Attempting to play a completely new hymn
    set({
      isLoading: true,
      errorState: 'NONE',
    });

    try {
      // 1. Purge old audio completely!
      if (state.activeSound) {
        await state.activeSound.unloadAsync();
      }

      set({ 
        activeHymnId: hymnId, 
        isPlaying: false, 
        isLoaded: false, 
        position: 0, 
        duration: 0 
      });

      const GITHUB_OWNER = 'DesalegnTamirat';
      const GITHUB_REPO = 'lisane-begena-audio';
      const GITHUB_RELEASE_TAG = 'v1.0';

      const githubUrl = `https://github.com/${GITHUB_OWNER}/${GITHUB_REPO}/releases/download/${GITHUB_RELEASE_TAG}/${hymnId}.mp3`;
      const localFileUri = `${FileSystem.cacheDirectory}${hymnId}.mp3`;
      
      const fileInfo = await FileSystem.getInfoAsync(localFileUri);
      
      if (!fileInfo.exists) {
        const networkState = await Network.getNetworkStateAsync();
        if (!networkState.isConnected || !networkState.isInternetReachable) {
           set({ errorState: 'NETWORK', isLoading: false, activeHymnId: null });
           return;
        }

        const downloadRes = await FileSystem.downloadAsync(githubUrl, localFileUri);
        if (downloadRes.status !== 200 && downloadRes.status !== 302) {
           await FileSystem.deleteAsync(localFileUri, { idempotent: true });
           set({ errorState: 'NOT_FOUND', isLoading: false, activeHymnId: null });
           return;
        }
      }
      
      const { sound: newSound } = await Audio.Sound.createAsync(
        { uri: localFileUri },
        { shouldPlay: true, progressUpdateIntervalMillis: 1000 },
        (status) => {
          if (status.isLoaded) {
            set({
              position: status.positionMillis,
              duration: status.durationMillis || 0,
              isPlaying: status.isPlaying,
              isLoaded: true,
            });
            if (status.didJustFinish) {
              set({ isPlaying: false });
              // Reset to 0 when done
              newSound.setPositionAsync(0);
            }
          } else if (status.error) {
             set({ errorState: 'NOT_FOUND', activeHymnId: null });
          }
        }
      );

      set({
        activeSound: newSound,
        isLoading: false,
      });

    } catch (e) {
      console.log('Failed to load global audio', hymnId, e);
      set({ errorState: 'NOT_FOUND', isLoading: false, activeHymnId: null });
      if (get().activeSound) {
         get().activeSound?.unloadAsync();
         set({ activeSound: null });
      }
    }
  },

  seekAudio: async (value) => {
    const { activeSound, duration, isLoaded } = get();
    if (activeSound && isLoaded) {
      const seekPos = value * duration;
      await activeSound.setPositionAsync(seekPos);
      set({ position: seekPos });
    }
  },

  stopAudio: async () => {
    const { activeSound } = get();
    if (activeSound) {
      await activeSound.unloadAsync();
    }
    set({
      activeSound: null,
      activeHymnId: null,
      isPlaying: false,
      isLoaded: false,
      position: 0,
      duration: 0,
    });
  }

  }),
  {
    name: 'begena-store-storage',
    storage: createJSONStorage(() => AsyncStorage),
    partialize: (state) => ({ favorites: state.favorites }),
  }
 )
);
