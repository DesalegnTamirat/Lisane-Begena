import { create } from 'zustand';
import rawData from '../data/begenaData.json';
import singerProfilesData from '../data/singerProfiles.json';
import { Hymn, Singer, ParsedData } from '../types';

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
  favorites: Set<string>;
  searchQuery: string;
  filterKignet: string | null;
  filterSingerId: string | null;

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

export const useBegenaStore = create<BegenaState>((set, get) => ({
  hymns: ALL_HYMNS,
  singers: ALL_SINGERS,
  favorites: new Set(),
  searchQuery: '',
  filterKignet: null,
  filterSingerId: null,

  toggleFavorite: (hymnId) =>
    set((state) => {
      const fav = new Set(state.favorites);
      if (fav.has(hymnId)) fav.delete(hymnId);
      else fav.add(hymnId);
      return { favorites: fav };
    }),

  setSearchQuery: (q) => set({ searchQuery: q }),
  setFilterKignet: (k) => set({ filterKignet: k }),
  setFilterSingerId: (id) => set({ filterSingerId: id }),
  clearFilters: () =>
    set({ searchQuery: '', filterKignet: null, filterSingerId: null }),

  getFilteredHymns: () => {
    const { hymns, searchQuery, filterKignet, filterSingerId, favorites } = get();
    return hymns
      .map((h) => ({ ...h, isFavorite: favorites.has(h.id) }))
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
    return { ...h, isFavorite: favorites.has(h.id) };
  },

  getSingerById: (id) => get().singers.find((s) => s.id === id),

  getFavoriteHymns: () => {
    const { hymns, favorites } = get();
    return hymns
      .filter((h) => favorites.has(h.id))
      .map((h) => ({ ...h, isFavorite: true }));
  },

  getHymnsBySinger: (singerId) => {
    const { hymns, favorites } = get();
    return hymns
      .filter((h) => h.singerId === singerId)
      .map((h) => ({ ...h, isFavorite: favorites.has(h.id) }));
  },
}));
