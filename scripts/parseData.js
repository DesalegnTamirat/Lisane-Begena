/**
 * parseData.js
 * Run once with: node scripts/parseData.js
 * Reads ../begena.txt and writes src/data/begenaData.json
 */
const fs = require('fs');
const path = require('path');

// ── Ethiopic numeral → int ───────────────────────────────────────────────────
const ONES = { '፩': 1, '፪': 2, '፫': 3, '፬': 4, '፭': 5, '፮': 6, '፯': 7, '፰': 8, '፱': 9 };
const TENS = { '፲': 10, '፳': 20, '፴': 30, '፵': 40, '፶': 50, '፷': 60, '፸': 70, '፹': 80, '፺': 90 };
const HUNDS = { '፻': 100, '፼': 10000 };

function ethToInt(s) {
  let val = 0;
  for (const ch of s.trim()) {
    if (HUNDS[ch]) { val = val === 0 ? HUNDS[ch] : val * HUNDS[ch]; }
    else if (TENS[ch]) val += TENS[ch];
    else if (ONES[ch]) val += ONES[ch];
    else return null;
  }
  return val || null;
}

// ── Kignet ───────────────────────────────────────────────────────────────────
const KIGNET_MAP = {
  'ንዑስ ዋኔን': 'neus_wanen',
  'ንዑስ ባቲ': 'neus_bati',
  'ስለ ቸርነትህ': 'sile_chernetih',
  'ስለቸርነትህ': 'sile_chernetih',
  'ሰለ ቸርነትህ': 'sile_chernetih',
  'ሰለቸርነትህ': 'sile_chernetih',
  'አምባሰሌ': 'ambassel',
  'አምባሰል': 'ambassel',
  'ዋኔን': 'wanen',
  'ሰላምታ': 'selamta',
};
function detectKignet(text) {
  for (const [k, v] of Object.entries(KIGNET_MAP)) {
    if (text.includes(k)) return v;
  }
  return null;
}

// ── Patterns ─────────────────────────────────────────────────────────────────
const ETH_DIGIT = '[፩፪፫፬፭፮፯፰፱፲፳፴፵፶፷፸፹፺፻፼]';
const SINGER_RE = /^የ(.+?)መዝሙሮች?$/;
const HYMN_RE = new RegExp(`^(${ETH_DIGIT}+)[.)\\s]\\s*(.+)$`);
const PAGE_RE = new RegExp(`^[፩፪፫፬፭፮፯፰፱፲፳፴፵፶፷፸፹፺፻፼\\s]+$`);
const SKIP = new Set(['የበገና መዝሙሮች', '☝', '፠፠፠', '', 'ማውጫ']);

// ── Parse ─────────────────────────────────────────────────────────────────────
function parse(filePath) {
  const TITLE_PREFIXES = [
    'ሊቀ መዘምራን', 'ሊቀ መዘምር', 'መጋቤ ስብሐት', 'መሪጌታ',
    'ዘማሪት', 'ዲ/ን', 'ዘማሪ', 'ደብተራ', 'አለቃ', 'ቀሲስ'
  ];

  function getCleanSingerName(line) {
    const ms = SINGER_RE.exec(line.replace(/\*+/g,'').trim());
    if (!ms) return null;
    let namePart = ms[1].trim().replace(/\s+/g, ' ');
    namePart = namePart.replace(/\(.+?\)/g, '').trim();
    let cleanName = namePart;
    for (const tp of TITLE_PREFIXES) {
      if (namePart.startsWith(tp)) { cleanName = namePart.slice(tp.length).trim(); break; }
    }
    return cleanName;
  }

  function normTitle(t) {
    return t.replace(/ቁ\s*[፩፪፫፬፭፮፯፰፱፲፳፴፵፶፷፸፹፺፻፼]*/g, '').replace(/\s+/g, '').replace(/ቁ$/, '');
  }

  // 1. Parse begena.txt and find TOC boundary
  const lines = fs.readFileSync(filePath, 'utf8').split(/\r?\n/);
  
  let tocEnded = false;
  let currentStartIdx = 0;
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].trim() === '☝') { 
      tocEnded = true; 
      currentStartIdx = i + 1; 
      break; 
    }
  }

  // 2. Build strict Kignet map from the TOC section by Title
  const singerKignetMap = {};
  let currentMapSinger = null;
  
  for (let i = 0; i < currentStartIdx; i++) {
    const raw = lines[i].trim();
    if (!raw) continue;
    
    if (raw.startsWith('**')) {
      currentMapSinger = getCleanSingerName(raw);
      if (currentMapSinger && !singerKignetMap[currentMapSinger]) {
        singerKignetMap[currentMapSinger] = {};
      }
    } else {
      const match = /^(\d+|[\*፩-፼]+)[\.\)]*\s*(.+?)\s*[-–—]{3,}\s*(.+)$/.exec(raw);
      if (match && currentMapSinger) {
        const kignetMatch = detectKignet(match[3].trim());
        if (kignetMatch) {
          singerKignetMap[currentMapSinger][normTitle(match[2].trim())] = kignetMatch;
        }
      }
    }
  }

  const singers = [];
  let curSinger = null, curHymn = null, curLines = [];

  function flushHymn() {
    if (!curHymn) { curLines = []; return; }
    const raw = curLines.join('\n').trim();
    const stanzas = raw.split(/\n\s*\n|፠፠፠/).map(s => s.trim()).filter(Boolean);
    curHymn.stanzas = stanzas;
    curLines = [];
  }

  function flushSinger() {
    if (curHymn) { flushHymn(); curSinger.hymns.push(curHymn); curHymn = null; }
    if (curSinger) singers.push(curSinger);
  }

  for (let i = (tocEnded ? currentStartIdx : 0); i < lines.length; i++) {
    const line = lines[i].trim();
    if (SKIP.has(line)) { if (!line && curLines.length) curLines.push(''); continue; }
    if (PAGE_RE.test(line)) continue;

    // Singer header
    const ms = SINGER_RE.exec(line);
    if (ms) {
      flushSinger();
      curHymn = null; curLines = [];
      const cleanName = getCleanSingerName(line);
      let namePart = ms[1].trim().replace(/\s+/g, ' ');
      const nickMatch = /\((.+?)\)/.exec(namePart);
      const nickname = nickMatch ? nickMatch[1] : null;

      let titleVal = 'ዘማሪ';
      namePart = namePart.replace(/\(.+?\)/g, '').trim();
      for (const tp of TITLE_PREFIXES) {
        if (namePart.startsWith(tp)) { titleVal = tp; break; }
      }
      
      const id = `s${String(singers.length + 1).padStart(2, '0')}`;
      curSinger = { id, name: cleanName, title: titleVal, nickname, hymns: [] };
      continue;
    }

    // Hymn line
    const mh = HYMN_RE.exec(line);
    if (mh && curSinger) {
      if (curHymn) { flushHymn(); curSinger.hymns.push(curHymn); }
      const ethNum = mh[1];
      let title = mh[2].trim();
      const num = ethToInt(ethNum);
      
      // Get optimal kignet from TOC map by hymn normalized TITLE
      const nTitle = normTitle(title);
      let kignet = null;
      if (curSinger && singerKignetMap[curSinger.name]) {
        kignet = singerKignetMap[curSinger.name][nTitle];
      }
      if (!kignet) { 
        kignet = detectKignet(title);
      }

      if (detectKignet(title)) { 
        for (const k of Object.keys(KIGNET_MAP)) {
          title = title.replace(k, '').trim().replace(/^[-–—\s]+|[-–—\s]+$/g, ''); 
        }
      }

      const partMatch = /ቁ\s*([፩-፼]+)\s*$/.exec(title);
      const partNum = partMatch ? ethToInt(partMatch[1]) : null;
      
      curHymn = { id: `${curSinger.id}_h${num || ethNum}`, number: num, title, partNumber: partNum, kignet, stanzas: [] };
      curLines = [];
      continue;
    }

    // Lyric line
    if (curHymn) {
      curLines.push(line);
    }
  }
  flushSinger();
  return { singers };
}

const inFile = path.join(__dirname, '..', 'begena.txt');
const outDir = path.join(__dirname, '..', 'src', 'data');
const outFile = path.join(outDir, 'begenaData.json');
console.log('Reading:', inFile);
console.log('Writing:', outFile);

fs.mkdirSync(outDir, { recursive: true });
const data = parse(inFile);
const total = data.singers.reduce((n, s) => n + s.hymns.length, 0);
console.log(`Singers: ${data.singers.length}  |  Hymns: ${total}`);
data.singers.forEach(s => console.log(`  [${s.title}] ${s.name} — ${s.hymns.length} hymns`));
fs.writeFileSync(outFile, JSON.stringify(data, null, 2), 'utf8');
console.log(`\nSaved → ${outFile}`);
