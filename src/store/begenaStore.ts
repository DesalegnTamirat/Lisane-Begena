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
  ((singerProfilesData as { singers?: SingerProfile[] }).singers || []).map(
    (profile) => [profile.id, profile],
  ),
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

const { hymns: ALL_HYMNS, singers: rawSingers } = buildHymns(
  rawData as ParsedData,
);

// Explicit topological ordering mapping for UI prioritization
const PRIORITY_ORDER = [
  's02', // megabi sibhat alemu aga
  's04', // tafese tesfaye
  's03', // demsie desta
  's09', // zerfu demsie
  's30', // dn sibuh felege
  's15', // dn abel tesfaye
  's01', // aleka tesema weldme amanuel
  's11', // like mezemran yilma haylu
  's13', // zemarit sosina g/iyesus
  's20', // zewudu getachew
  's22', // dn kedamietsega yohanis
  's14', // sisay demsie
  's26', // tewodros yosef
];

const ALL_SINGERS = [...rawSingers].sort((a, b) => {
  const indexA = PRIORITY_ORDER.indexOf(a.id);
  const indexB = PRIORITY_ORDER.indexOf(b.id);

  if (indexA !== -1 && indexB !== -1) return indexA - indexB; // Both prioritize directly
  if (indexA !== -1) return -1; // Pull 'a' to the top
  if (indexB !== -1) return 1; // Pull 'b' to the top
  return 0; // Default behavior retains exact original mapping constraints natively
});

// ─── Store ────────────────────────────────────────────────────────────────────
interface BegenaState {
  hymns: Hymn[];
  singers: Singer[];
  favorites: string[];
  searchQuery: string;
  filterSingerId: string | null;

  // Audio State
  activeSound: Audio.Sound | null;
  activeHymnId: string | null;
  isPlaying: boolean;
  isLoaded: boolean;
  isLoading: boolean;
  isTransitioning: boolean;
  position: number;
  duration: number;
  errorState: 'NONE' | 'NETWORK' | 'NOT_FOUND';
  errorMessage: string | null;

  // Audio Actions
  playAudio: (hymnId: string) => Promise<void>;
  seekAudio: (value: number) => Promise<void>;
  stopAudio: () => Promise<void>;

  // Actions
  toggleFavorite: (hymnId: string) => void;
  setSearchQuery: (q: string) => void;
  setFilterSingerId: (id: string | null) => void;
  clearFilters: () => void;

  // Selectors (computed getters)
  getFilteredHymns: () => Hymn[];
  getHymnById: (id: string) => Hymn | undefined;
  getSingerById: (id: string) => Singer | undefined;
  getFavoriteHymns: () => Hymn[];
  getHymnsBySinger: (singerId: string) => Hymn[];
  getAdjacentHymnId: (
    currentId: string,
    direction: 'next' | 'prev',
  ) => string | null;
}

export const useBegenaStore = create<BegenaState>()(
  persist(
    (set, get) => ({
      hymns: ALL_HYMNS,
      singers: ALL_SINGERS,
      favorites: [],
      searchQuery: '',
      filterSingerId: null,

      toggleFavorite: (hymnId) =>
        set((state) => {
          if (state.favorites.includes(hymnId)) {
            return { favorites: state.favorites.filter((id) => id !== hymnId) };
          } else {
            return { favorites: [...state.favorites, hymnId] };
          }
        }),

      setSearchQuery: (q) => set({ searchQuery: q }),
      setFilterSingerId: (id) => set({ filterSingerId: id }),
      clearFilters: () => set({ searchQuery: '', filterSingerId: null }),

      getFilteredHymns: () => {
        const { hymns, searchQuery, filterSingerId, favorites } = get();
        return hymns
          .map((h) => ({ ...h, isFavorite: favorites.includes(h.id) }))
          .filter((h) => {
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

      getAdjacentHymnId: (currentId, direction) => {
        const { hymns } = get();
        const currentHymn = hymns.find((h) => h.id === currentId);
        if (!currentHymn) return null;

        // Filter strictly to the same singer to keep the boundary solid
        const singerHymns = hymns.filter(
          (h) => h.singerId === currentHymn.singerId,
        );
        if (singerHymns.length === 0) return null;

        const currentIndex = singerHymns.findIndex((h) => h.id === currentId);
        if (currentIndex === -1) return null;

        if (direction === 'next') {
          if (currentIndex + 1 < singerHymns.length) {
            return singerHymns[currentIndex + 1].id;
          }
        } else {
          if (currentIndex - 1 >= 0) {
            return singerHymns[currentIndex - 1].id;
          }
        }
        return null; // Boundary hit gracefully
      },

      // ─── AUDIO SYSTEM ────────────────────────────────────────────────────────────
      activeSound: null,
      activeHymnId: null,
      isPlaying: false,
      isLoaded: false,
      isLoading: false,
      isTransitioning: false,
      position: 0,
      duration: 0,
      errorState: 'NONE',
      errorMessage: null,

      playAudio: async (hymnId) => {
        const state = get();

        // If clicking the current hymn
        if (state.activeHymnId === hymnId && state.isLoaded) {
          if (state.activeSound) {
            set({ isTransitioning: true });
            if (state.isPlaying) {
              set({ isPlaying: false }); // Optimistic zero-latency toggle decoupled from hardware
              await state.activeSound.pauseAsync();
            } else {
              set({ isPlaying: true }); // Optimistic zero-latency toggle decoupled from hardware
              await state.activeSound.playAsync();
            }
            set({ isTransitioning: false });
          }
          return;
        }

        // Attempting to play a completely new hymn
        set({
          isLoading: true,
          errorState: 'NONE',
          errorMessage: null,
        });

        try {
          // 1. Purge old audio completely!
          if (state.activeSound) {
            await state.activeSound.unloadAsync();
          }

          set({
            activeHymnId: hymnId,
            isPlaying: true,
            isLoaded: false,
            position: 0,
            duration: 0,
          });

          const GITHUB_OWNER = 'DesalegnTamirat';
          const GITHUB_REPO = 'lisane-begena-audio';
          const GITHUB_RELEASE_TAG = 'v1.0';
          const baseUrl = `https://github.com/${GITHUB_OWNER}/${GITHUB_REPO}/releases/download/${GITHUB_RELEASE_TAG}/${hymnId}`;

          const localFileMp3 = `${FileSystem.cacheDirectory}${hymnId}.mp3`;
          const localFileM4a = `${FileSystem.cacheDirectory}${hymnId}.m4a`;

          let targetLocalUri = localFileMp3;
          let fileInfo = await FileSystem.getInfoAsync(localFileMp3);

          // Force-purge corrupt traces leftover from prior buggy API versions (e.g. 302 HTML snippets cached as MP3s)
          if (fileInfo.exists && fileInfo.size !== undefined && fileInfo.size < 50000) {
            await FileSystem.deleteAsync(localFileMp3, { idempotent: true });
            fileInfo = await FileSystem.getInfoAsync(localFileMp3);
          }

          if (!fileInfo.exists) {
            let m4aInfo = await FileSystem.getInfoAsync(localFileM4a);
            if (m4aInfo.exists && m4aInfo.size !== undefined && m4aInfo.size < 50000) {
              await FileSystem.deleteAsync(localFileM4a, { idempotent: true });
              m4aInfo = await FileSystem.getInfoAsync(localFileM4a);
            }
            if (m4aInfo.exists) {
              targetLocalUri = localFileM4a;
            }
          }

          if (!fileInfo.exists) {
            const networkState = await Network.getNetworkStateAsync();
            if (
              !networkState.isConnected ||
              !networkState.isInternetReachable
            ) {
              set({
                errorState: 'NETWORK',
                isLoading: false,
              });
              return;
            }

            const networkHeaders = {
              'User-Agent': 'LisaneBegenaApp/1.0 (Android; Mobile; Expo)',
              'Accept': '*/*, audio/mp4, audio/mpeg'
            };

            const attemptDownload = async (ext: string, localPath: string) => {
               const targetUrl = `${baseUrl}.${ext}`;
               try {
                 const res = await FileSystem.downloadAsync(targetUrl, localPath, {
                   headers: networkHeaders
                 });
                 if (res.status === 200) return true;
                 
                 // Clean up corrupted traces
                 await FileSystem.deleteAsync(localPath, { idempotent: true });
                 return false;
               } catch (e: any) {
                 await FileSystem.deleteAsync(localPath, { idempotent: true });
                 set({ errorMessage: `${ext} fetch drop: ${e?.message || JSON.stringify(e)}` });
                 return false;
               }
            };

            const mp3Success = await attemptDownload('mp3', localFileMp3);
            if (mp3Success) {
              targetLocalUri = localFileMp3;
            } else {
              const m4aSuccess = await attemptDownload('m4a', localFileM4a);
              if (m4aSuccess) {
                targetLocalUri = localFileM4a;
              } else {
                targetLocalUri = `${baseUrl}.mp3`;
              }
            }
          }

          const { sound: newSound, status } = await Audio.Sound.createAsync(
            { 
              uri: targetLocalUri,
              ...(targetLocalUri.startsWith('http') ? { headers: { 'User-Agent': 'LisaneBegenaApp/1.0 (Android; Mobile; Expo)' } } : {})
            },
            { shouldPlay: false, progressUpdateIntervalMillis: 250 },
            (status) => {
              if (get().isTransitioning) return; // Drop hardware packet silently if UI is actively asserting state!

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
                set({ 
                  errorState: 'NOT_FOUND', 
                  activeHymnId: null,
                  errorMessage: `Native ExoPlayer AV execution rejected stream for URL mapping`
                });
              }
            },
          );

          if (status.isLoaded) {
            set({
              activeSound: newSound,
              isLoading: false,
              isPlaying: true,
              isLoaded: true,
              position: status.positionMillis,
              duration: status.durationMillis || 0,
              isTransitioning: true,
            });
            await newSound.playAsync(); // Execute explicitly simultaneously alongside UI loader destruction
            set({ isTransitioning: false });
          } else {
            set({
              activeSound: newSound,
              isLoading: false,
            });
          }
        } catch (e: any) {
          console.log('Failed to load global audio', hymnId, e);
          const errorMsg = e?.message || JSON.stringify(e);
          set({
            errorState: 'NOT_FOUND',
            errorMessage: `Fatal Runtime Sandbox Error: ${errorMsg}`,
            isLoading: false,
          });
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
          set({ position: seekPos, isTransitioning: true });
          await activeSound.setPositionAsync(seekPos);
          set({ isTransitioning: false });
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
          isTransitioning: false,
          position: 0,
          duration: 0,
          errorMessage: null,
        });
      },
    }),
    {
      name: 'begena-store-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ favorites: state.favorites }),
    },
  ),
);
