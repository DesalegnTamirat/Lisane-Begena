// ─── Kignet (Musical Mode) ────────────────────────────────────────────────────
export type Kignet =
  | 'selamta'        // ሰላምታ
  | 'wanen'          // ዋኔን
  | 'sile_chernetih' // ስለ ቸርነትህ
  | 'ambassel'       // አምባሰል
  | 'neus_wanen'     // ንዑስ ዋኔን
  | 'neus_bati'      // ንዑስ ባቲ
  | null;

export type SingerTitle =
  | 'ዘማሪ'
  | 'ዘማሪት'
  | 'ደብተራ'
  | 'ቀሲስ'
  | 'ሊቀ መዘምር'
  | 'ሊቀ መዘምራን'
  | 'ዲ/ን'
  | 'አለቃ'
  | 'መጋቤ ስብሐት'
  | 'መሪጌታ';

// ─── Hymn ────────────────────────────────────────────────────────────────────
export interface Hymn {
  id: string;
  number: number | null;
  ethNumber: string;
  title: string;
  partNumber: number | null;
  kignet: Kignet;
  stanzas: string[];   // Each stanza is a block of newline-joined lyric lines
  singerId: string;
  singerName: string;
  singerTitle: string;
  isFavorite?: boolean;
}

// ─── Singer ───────────────────────────────────────────────────────────────────
export interface Singer {
  id: string;
  name: string;
  title: string;
  nickname: string | null;
  imageFile?: string | null;
  bio?: string | null;
  description?: string | null;
  origin?: string | null;
  era?: string | null;
  hymns: RawHymn[];    // As parsed from JSON
}

// Raw hymn from JSON (no singerId yet)
export interface RawHymn {
  id: string;
  number: number | null;
  ethNumber?: string;
  title: string;
  partNumber: number | null;
  kignet: Kignet;
  stanzas: string[];
}

export interface ParsedData {
  singers: Singer[];
}
