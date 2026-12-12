export type SyllableWeight = 'L' | 'G';

export interface ChandasSyllable {
  text: string;
  weight: SyllableWeight;
  pādāntaGuru?: boolean;
  reason: string;
}

export interface GanaChunk {
  name: string;
  iast: string;
  pattern: string;
  syllablesText: string;
}

export interface MeterMatch {
  name: string;
  sanskritName: string;
  category: 'Vedic' | 'Samavṛtta' | 'Ardha-Śloka' | 'Mātrā';
  syllablesPerPada: string;
  patternSummary: string;
  yati: string;
  note: string;
}

export interface PadaAnalysis {
  raw: string;
  syllables: ChandasSyllable[];
  syllableCount: number;
  matraCount: number;
  pattern: string;
  patternWithPadanta: string;
  ganas: GanaChunk[];
  remainder: string;
  matches: MeterMatch[];
}

export interface ChandasSample {
  id: string;
  title: string;
  meter: string;
  source: string;
  text: string;
  note: string;
}

export interface GanaDefinition {
  symbol: string;
  name: string;
  pattern: string;
  code: string;
  mnemonic: string;
  character: string;
}

export interface CommonMeterSpec {
  id: string;
  name: string;
  sanskritName: string;
  syllables: string;
  ganaFormula: string;
  pattern: string;
  yati: string;
  sampleId: string;
  description: string;
}

const VOWEL_INDEP_SHORT = new Set(['अ', 'इ', 'उ', 'ऋ', 'ऌ', 'ऍ', 'ऎ', 'ऒ']);
const VOWEL_INDEP_LONG = new Set(['आ', 'ई', 'ऊ', 'ॠ', 'ॡ', 'ए', 'ऐ', 'ओ', 'औ']);
const MATRA_SHORT = new Set(['\u093F', '\u0941', '\u0943', '\u0962']); // ि ु ृ ॢ
const MATRA_LONG = new Set([
  '\u093E', // ा
  '\u0940', // ी
  '\u0942', // ू
  '\u0944', // ॄ
  '\u0963', // ॣ
  '\u0947', // े
  '\u0948', // ै
  '\u094B', // ो
  '\u094C', // ौ
  '\u0945', // ॅ
  '\u0946', // े short
  '\u0949', // ॉ
  '\u094A', // ो short
]);
const VIRAMA = '\u094D';
const YOGAVAHA_GURU = new Set(['\u0902', '\u0903']); // ं ः
const MODIFIERS_KEEP = new Set(['\u0901', '\u0902', '\u0903', '\u093C']); // ँ ं ः ़

function isDevanagariConsonant(ch: string): boolean {
  const code = ch.charCodeAt(0);
  return (
    (code >= 0x0915 && code <= 0x0939) ||
    code === 0x0933 || // ळ
    (code >= 0x0958 && code <= 0x095f)
  );
}

function isMatra(ch: string): boolean {
  return MATRA_SHORT.has(ch) || MATRA_LONG.has(ch);
}

function isVowelIndep(ch: string): boolean {
  return VOWEL_INDEP_SHORT.has(ch) || VOWEL_INDEP_LONG.has(ch);
}

// Mnemonic: य-मा-ता-रा-ज-भा-न-स-ल-गम्
export const ASHTA_GANA_TABLE: GanaDefinition[] = [
  {symbol: 'य', name: 'यगण (Ya)', pattern: 'L G G', code: '◡ — —', mnemonic: 'यमाता', character: 'Ādi-laghu (initial light)'},
  {symbol: 'म', name: 'मगण (Ma)', pattern: 'G G G', code: '— — —', mnemonic: 'मातारा', character: 'Sarva-guru (all heavy)'},
  {symbol: 'त', name: 'तगण (Ta)', pattern: 'G G L', code: '— — ◡', mnemonic: 'ताराज', character: 'Antya-laghu (final light)'},
  {symbol: 'र', name: 'रगण (Ra)', pattern: 'G L G', code: '— ◡ —', mnemonic: 'राजभा', character: 'Madhya-laghu (middle light)'},
  {symbol: 'ज', name: 'जगण (Ja)', pattern: 'L G L', code: '◡ — ◡', mnemonic: 'जभान', character: 'Madhya-guru (middle heavy)'},
  {symbol: 'भ', name: 'भगण (Bha)', pattern: 'G L L', code: '— ◡ ◡', mnemonic: 'भानस', character: 'Ādi-guru (initial heavy)'},
  {symbol: 'न', name: 'नगण (Na)', pattern: 'L L L', code: '◡ ◡ ◡', mnemonic: 'नसल', character: 'Sarva-laghu (all light)'},
  {symbol: 'स', name: 'सगण (Sa)', pattern: 'L L G', code: '◡ ◡ —', mnemonic: 'सलगम्', character: 'Antya-guru (final heavy)'},
];

const GANA_BY_KEY: Record<string, GanaDefinition> = Object.fromEntries(
  ASHTA_GANA_TABLE.map((g) => [g.pattern.replace(/\s+/g, ''), g]),
);

export const CHANDAS_SAMPLES: ChandasSample[] = [
  {
    id: 'anustubh-gita',
    title: 'Anuṣṭubh (Bhagavad Gītā 1.1)',
    meter: 'अनुष्टुभ् · Anuṣṭubh (8×4)',
    source: 'Bhagavad Gītā 1.1',
    text: 'धर्मक्षेत्रे कुरुक्षेत्रे समवेता युयुत्सवः।\nमामकाः पाण्डवाश्चैव किमकुर्वत सञ्जय॥',
    note: 'Every pāda has 8 syllables; syllables 5-6-7 follow L-G-G (pathyā) or L-G-L in even pādas.',
  },
  {
    id: 'upendravajra',
    title: 'Upendravajrā (Prayer)',
    meter: 'उपेन्द्रवज्रा · Upendravajrā (11×4)',
    source: 'Traditional Stotra',
    text: 'त्वमेव माता च पिता त्वमेव\nत्वमेव बन्धुश्च सखा त्वमेव',
    note: '11 syllables per pāda with Gaṇa formula ज-त-ज-ग-ग (L G L | G G L | L G L | G G).',
  },
  {
    id: 'indravajra',
    title: 'Indravajrā (Śakuntalā 4.22)',
    meter: 'इन्द्रवज्रा · Indravajrā (11×4)',
    source: 'Abhijñānaśākuntalam',
    text: 'अर्थो हि कन्या परकीय एव\nतामद्य सम्प्रेष्य परिग्रहीतुः',
    note: '11 syllables per pāda starting with Guru: त-त-ज-ग-ग (G G L | G G L | L G L | G G).',
  },
  {
    id: 'vasantatilaka',
    title: 'Vasantatilakā (Subhāṣita)',
    meter: 'वसन्ततिलका · Vasantatilakā (14×4)',
    source: 'Nītiśatakam',
    text: 'विद्या ददाति विनयं विनयाद्याति पात्रताम्',
    note: 'Wait — this is Anuṣṭubh; let us scan classic 14-syllable Vasantatilakā instead: या सृष्टिः स्रष्टुराद्या…',
  },
  {
    id: 'shardula',
    title: 'Śārdūlavikrīḍita (Sarasvatī Vandanā)',
    meter: 'शार्दूलविक्रीडितम् · Śārdūlavikrīḍita (19×4)',
    source: 'Traditional Invocation',
    text: 'या कुन्देन्दुतुषारहारधवला या शुभ्रवस्त्रावृता\nया वीणावरदण्डमण्डितकरा या श्वेतपद्मासना',
    note: '19 syllables per pāda: म-स-ज-स-त-त-ग with yati (caesura) after 12 syllables.',
  },
  {
    id: 'bhujangaprayata',
    title: 'Bhujaṅgaprayāta (Śiva Pañcākṣara / Stotra)',
    meter: 'भुजङ्गप्रयातम् · Bhujaṅgaprayāta (12×4)',
    source: 'Classical Stotra',
    text: 'नमामीशमीशाननिर्वाणरूपं\nविभुं व्यापकं ब्रह्मवेदस्वरूपम्',
    note: '12 syllables per pāda made of four consecutive Ya-gaṇas (य-य-य-य = L G G repeated 4 times).',
  },
  {
    id: 'gayatri',
    title: 'Gāyatrī Mantra (Vedic 3×8)',
    meter: 'गायत्री · Vedic Gāyatrī (24 syllables)',
    source: 'Ṛgveda 3.62.10',
    text: 'तत्सवितुर्वरेणियं\nभर्गो देवस्य धीमहि\nधियो यो नः प्रचोदयात्',
    note: 'Vedic meters count syllables rather than fixed L/G positions: 3 pādas of 8 syllables = 24. (In traditional chanting, वरेण्यम् is pronounced वरेणियम् to restore all 8 syllables.)',
  },
];

// Replace the Anuṣṭubh line in vasantatilaka sample with an authentic 14-syllable Vasantatilakā line
CHANDAS_SAMPLES[3] = {
  id: 'vasantatilaka',
  title: 'Vasantatilakā (Nītiśatakam)',
  meter: 'वसन्ततिलका · Vasantatilakā (14×4)',
  source: 'Subhāṣitaratnabhāṇḍāgāra',
  text: 'निन्दन्तु नीतिनिपुणा यदि वा स्तुवन्तु\nलक्ष्मीः समाविशतु गच्छतु वा यथेष्टम्',
  note: '14 syllables per pāda: त-भ-ज-ज-ग-ग (G G L | G L L | L G L | L G L | G G), yati after 8 syllables.',
};

export const COMMON_METERS: CommonMeterSpec[] = [
  {
    id: 'anustubh',
    name: 'Anuṣṭubh (Śloka)',
    sanskritName: 'अनुष्टुभ्',
    syllables: '8 × 4 (32)',
    ganaFormula: 'Flexible; 5th L, 6th G, 7th G (odd) / L (even)',
    pattern: 'x x x x L G G x / x x x x L G L x',
    yati: 'End of each pāda (8)',
    sampleId: 'anustubh-gita',
    description: 'Signature epic meter of the Rāmāyaṇa, Mahābhārata, Bhagavad Gītā, and Purāṇas.',
  },
  {
    id: 'indravajra',
    name: 'Indravajrā',
    sanskritName: 'इन्द्रवज्रा',
    syllables: '11 × 4 (44)',
    ganaFormula: 'त · त · ज · ग · ग',
    pattern: 'G G L | G G L | L G L | G G',
    yati: 'End of pāda (11)',
    sampleId: 'indravajra',
    description: 'Stately 11-syllable classical meter opening with two heavy syllables; mixes with Upendravajrā to form Upajāti.',
  },
  {
    id: 'upendravajra',
    name: 'Upendravajrā',
    sanskritName: 'उपेन्द्रवज्रा',
    syllables: '11 × 4 (44)',
    ganaFormula: 'ज · त · ज · ग · ग',
    pattern: 'L G L | G G L | L G L | G G',
    yati: 'End of pāda (11)',
    sampleId: 'upendravajra',
    description: 'Identical to Indravajrā except the very first syllable is light (Laghu).',
  },
  {
    id: 'bhujangaprayata',
    name: 'Bhujaṅgaprayāta',
    sanskritName: 'भुजङ्गप्रयातम्',
    syllables: '12 × 4 (48)',
    ganaFormula: 'य · य · य · य',
    pattern: 'L G G | L G G | L G G | L G G',
    yati: 'End of pāda (12)',
    sampleId: 'bhujangaprayata',
    description: 'Serpent-gliding cadence (L G G × 4), beloved in devotional stotras like Śiva Tāṇḍava / Rudrāṣṭakam.',
  },
  {
    id: 'vasantatilaka',
    name: 'Vasantatilakā',
    sanskritName: 'वसन्ततिलका',
    syllables: '14 × 4 (56)',
    ganaFormula: 'त · भ · ज · ज · ग · ग',
    pattern: 'G G L | G L L | L G L | L G L | G G',
    yati: '8, 6 (or 14)',
    sampleId: 'vasantatilaka',
    description: 'Graceful 14-syllable lyric meter favored by Kālidāsa and Bhartṛhari for dramatic and philosophical reflections.',
  },
  {
    id: 'shardulavikridita',
    name: 'Śārdūlavikrīḍita',
    sanskritName: 'शार्दूलविक्रीडितम्',
    syllables: '19 × 4 (76)',
    ganaFormula: 'म · स · ज · स · त · त · ग',
    pattern: 'G G G | L L G | L G L | L L G | G G L | G G L | G',
    yati: '12, 7',
    sampleId: 'shardula',
    description: 'The “tiger’s leap” — grand 19-syllable meter with a crisp pause after syllable 12.',
  },
  {
    id: 'gayatri',
    name: 'Gāyatrī (Vedic)',
    sanskritName: 'गायत्री (वैदिकम्)',
    syllables: '8 × 3 (24)',
    ganaFormula: 'Akṣara-based (24 syllables total)',
    pattern: '8 + 8 + 8 (free L/G tendency near end)',
    yati: '8',
    sampleId: 'gayatri',
    description: 'Foundational Vedic meter of three 8-syllable pādas; Vedic Chandas counts syllables rather than rigid classical gaṇas.',
  },
];

interface RawUnit {
  text: string;
  onsetCount: number;
  longVowel: boolean;
  hasYogavaha: boolean;
  closedByTrailingHalant: boolean;
}

function segmentLineToUnits(line: string): RawUnit[] {
  // Strip Vedic svara marks, punctuation, avagraha, digits
  const cleaned = line
    .replace(/[\u0951-\u0954\u1CD0-\u1CFF\u093D]/g, '')
    .replace(/[।॥|,.;:!?'"()\[\]0-9०-९\-—–/]/g, ' ');

  const chars = Array.from(cleaned);
  const units: RawUnit[] = [];
  let i = 0;

  while (i < chars.length) {
    const ch = chars[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }

    // 1. Independent vowel syllable
    if (isVowelIndep(ch)) {
      let text = ch;
      const longVowel = VOWEL_INDEP_LONG.has(ch);
      let hasYogavaha = false;
      i++;
      while (i < chars.length && MODIFIERS_KEEP.has(chars[i])) {
        if (YOGAVAHA_GURU.has(chars[i])) hasYogavaha = true;
        text += chars[i];
        i++;
      }
      units.push({
        text,
        onsetCount: 0,
        longVowel,
        hasYogavaha,
        closedByTrailingHalant: false,
      });
      continue;
    }

    // 2. Consonant or conjunct cluster
    if (isDevanagariConsonant(ch)) {
      let text = '';
      let onsetCount = 0;
      let endsWithHalant = false;

      while (i < chars.length && isDevanagariConsonant(chars[i])) {
        text += chars[i];
        onsetCount++;
        i++;
        // Optional nukta
        if (i < chars.length && chars[i] === '\u093C') {
          text += chars[i];
          i++;
        }
        if (i < chars.length && chars[i] === VIRAMA) {
          text += VIRAMA;
          i++;
          // Check if another consonant immediately follows (same word conjunct)
          if (i < chars.length && isDevanagariConsonant(chars[i])) {
            endsWithHalant = false;
            continue;
          } else {
            // Trailing halant consonant at word boundary or end of line (e.g. तत्, जगत्, अहम्)
            endsWithHalant = true;
            break;
          }
        } else {
          endsWithHalant = false;
          break;
        }
      }

      if (endsWithHalant) {
        // Attach trailing halant consonant to previous syllable as coda (closing it -> Guru)
        if (units.length > 0) {
          const prev = units[units.length - 1];
          prev.text += text;
          prev.closedByTrailingHalant = true;
        } else {
          // Edge case: standalone halant at very start
          units.push({
            text,
            onsetCount,
            longVowel: false,
            hasYogavaha: false,
            closedByTrailingHalant: true,
          });
        }
        continue;
      }

      // Check vowel mātrā
      let longVowel = false;
      if (i < chars.length && isMatra(chars[i])) {
        longVowel = MATRA_LONG.has(chars[i]);
        text += chars[i];
        i++;
      }

      // Check anusvāra / visarga / candrabindu
      let hasYogavaha = false;
      while (i < chars.length && MODIFIERS_KEEP.has(chars[i])) {
        if (YOGAVAHA_GURU.has(chars[i])) hasYogavaha = true;
        text += chars[i];
        i++;
      }

      units.push({
        text,
        onsetCount,
        longVowel,
        hasYogavaha,
        closedByTrailingHalant: false,
      });
      continue;
    }

    // Any other non-Devanagari character: skip safely
    i++;
  }

  return units;
}

const GANA_WEIGHT_MAP: Record<string, string> = {
  य: 'LGG',
  म: 'GGG',
  त: 'GGL',
  र: 'GLG',
  ज: 'LGL',
  भ: 'GLL',
  न: 'LLL',
  स: 'LLG',
  ल: 'L',
  ग: 'G',
};

function expandGanas(ganas: string[]): string {
  return ganas.map((g) => GANA_WEIGHT_MAP[g] ?? '').join('');
}

interface SamavrttaSpec {
  pattern: string;
  name: string;
  sanskritName: string;
  yati: string;
  note: string;
}

const VERIFIED_SAMAVRTTA: SamavrttaSpec[] = [
  {
    pattern: expandGanas(['त', 'त', 'ज', 'ग', 'ग']),
    name: 'Indravajrā',
    sanskritName: 'इन्द्रवज्रा',
    yati: '11',
    note: 'त · त · ज · ग · ग (11 syllables)',
  },
  {
    pattern: expandGanas(['ज', 'त', 'ज', 'ग', 'ग']),
    name: 'Upendravajrā',
    sanskritName: 'उपेन्द्रवज्रा',
    yati: '11',
    note: 'ज · त · ज · ग · ग (11 syllables)',
  },
  {
    pattern: expandGanas(['भ', 'भ', 'भ', 'ग', 'ग']),
    name: 'Dodhaka',
    sanskritName: 'दोधकम्',
    yati: '11',
    note: 'भ · भ · भ · ग · ग (11 syllables)',
  },
  {
    pattern: expandGanas(['म', 'त', 'त', 'ग', 'ग']),
    name: 'Śālinī',
    sanskritName: 'शालिनी',
    yati: '4, 7',
    note: 'म · त · त · ग · ग (11 syllables)',
  },
  {
    pattern: expandGanas(['य', 'य', 'य', 'य']),
    name: 'Bhujaṅgaprayāta',
    sanskritName: 'भुजङ्गप्रयातम्',
    yati: '12',
    note: 'य · य · य · य (12 syllables)',
  },
  {
    pattern: expandGanas(['स', 'स', 'स', 'स']),
    name: 'Toṭaka',
    sanskritName: 'तोटकम्',
    yati: '12',
    note: 'स · स · स · स (12 syllables)',
  },
  {
    pattern: expandGanas(['ज', 'त', 'ज', 'र']),
    name: 'Vaṃśastha',
    sanskritName: 'वंशस्थम्',
    yati: '12',
    note: 'ज · त · ज · र (12 syllables)',
  },
  {
    pattern: expandGanas(['त', 'भ', 'ज', 'ज', 'ग', 'ग']),
    name: 'Vasantatilakā',
    sanskritName: 'वसन्ततिलका',
    yati: '8, 6',
    note: 'त · भ · ज · ज · ग · ग (14 syllables)',
  },
  {
    pattern: expandGanas(['न', 'न', 'म', 'य', 'य']),
    name: 'Mālinī',
    sanskritName: 'मालिनी',
    yati: '8, 7',
    note: 'न · न · म · य · य (15 syllables)',
  },
  {
    pattern: expandGanas(['म', 'भ', 'न', 'त', 'त', 'ग', 'ग']),
    name: 'Mandākrāntā',
    sanskritName: 'मन्दाक्रान्ता',
    yati: '4, 6, 7',
    note: 'म · भ · न · त · त · ग · ग (17 syllables)',
  },
  {
    pattern: expandGanas(['य', 'म', 'न', 'स', 'भ', 'ल', 'ग']),
    name: 'Śikhariṇī',
    sanskritName: 'शिखरिणी',
    yati: '6, 11',
    note: 'य · म · न · स · भ · ल · ग (17 syllables)',
  },
  {
    pattern: expandGanas(['म', 'स', 'ज', 'स', 'त', 'त', 'ग']),
    name: 'Śārdūlavikrīḍita',
    sanskritName: 'शार्दूलविक्रीडितम्',
    yati: '12, 7',
    note: 'म · स · ज · स · त · त · ग (19 syllables)',
  },
  {
    pattern: expandGanas(['म', 'र', 'भ', 'न', 'य', 'य', 'य']),
    name: 'Sragdharā',
    sanskritName: 'स्रग्धरा',
    yati: '7, 7, 7',
    note: 'म · र · भ · न · य · य · य (21 syllables)',
  },
];

function checkAnustubhPada(weights: SyllableWeight[]): boolean {
  if (weights.length !== 8) return false;
  // Standard pathyā: 5th is L, 6th is G (7th is G in odd pādas, L in even pādas)
  return weights[4] === 'L' && weights[5] === 'G';
}

function detectMatches(syllables: ChandasSyllable[]): MeterMatch[] {
  const matches: MeterMatch[] = [];
  const count = syllables.length;
  const rawPat = syllables.map((s) => s.weight).join('');
  const padPat = syllables
    .map((s, idx) => (idx === count - 1 && s.pādāntaGuru ? 'G' : s.weight))
    .join('');

  for (const spec of VERIFIED_SAMAVRTTA) {
    if (spec.pattern === rawPat || spec.pattern === padPat) {
      matches.push({
        name: spec.name,
        sanskritName: spec.sanskritName,
        category: 'Samavṛtta',
        syllablesPerPada: String(spec.pattern.length),
        patternSummary: spec.note,
        yati: spec.yati,
        note:
          spec.pattern !== rawPat
            ? 'Matched using optional pāda-end Guru (पदान्तगः).'
            : 'Exact Gaṇa match.',
      });
    }
  }

  if (count === 8) {
    const w = syllables.map((s) => s.weight);
    if (checkAnustubhPada(w)) {
      const seventh = w[6] === 'G' ? 'odd pāda (L-G-G)' : 'even pāda (L-G-L)';
      matches.push({
        name: 'Anuṣṭubh (Śloka)',
        sanskritName: 'अनुष्टुभ्',
        category: 'Samavṛtta',
        syllablesPerPada: '8',
        patternSummary: `5th Laghu, 6th Guru (${seventh})`,
        yati: '8',
        note: 'Classic 8-syllable epic śloka cadence (or 8-syllable Vedic Gāyatrī pāda).',
      });
    } else {
      matches.push({
        name: 'Gāyatrī / Anuṣṭubh Pāda (Vedic 8)',
        sanskritName: 'गायत्री / वैदिक-अनुष्टुभ्',
        category: 'Vedic',
        syllablesPerPada: '8',
        patternSummary: '8 syllables (akṣara-chandas)',
        yati: '8',
        note: 'Matches 8-syllable Vedic Gāyatrī (3×8) or Vedic Anuṣṭubh (4×8) syllable count.',
      });
    }
  } else if (count === 16) {
    const p1 = syllables.slice(0, 8).map((s) => s.weight);
    const p2 = syllables.slice(8, 16).map((s) => s.weight);
    if (checkAnustubhPada(p1) && checkAnustubhPada(p2)) {
      matches.push({
        name: 'Anuṣṭubh Ardha-Śloka (8 + 8)',
        sanskritName: 'अनुष्टुभ् अर्धश्लोकः',
        category: 'Ardha-Śloka',
        syllablesPerPada: '8 + 8 (16)',
        patternSummary: 'Two 8-syllable pādas with 5th Laghu, 6th Guru',
        yati: '8, 16',
        note: 'Two 8-syllable pādas forming one complete half-verse.',
      });
    }
  } else if (count === 11 && matches.length === 0) {
    matches.push({
      name: 'Triṣṭubh family (Vedic / Classical 11)',
      sanskritName: 'त्रिष्टुभ्',
      category: 'Vedic',
      syllablesPerPada: '11',
      patternSummary: '11 syllables per pāda',
      yati: '11',
      note: '11-syllable count matching the Vedic Triṣṭubh family.',
    });
  } else if (count === 12 && matches.length === 0) {
    matches.push({
      name: 'Jagatī family (Vedic / Classical 12)',
      sanskritName: 'जगती',
      category: 'Vedic',
      syllablesPerPada: '12',
      patternSummary: '12 syllables per pāda',
      yati: '12',
      note: '12-syllable count matching the Vedic Jagatī family.',
    });
  }

  return matches;
}

export function analyzePada(raw: string): PadaAnalysis {
  const units = segmentLineToUnits(raw);
  const syllables: ChandasSyllable[] = units.map((u, idx) => {
    const next = units[idx + 1];
    const followedByConjunct = Boolean(next && next.onsetCount >= 2);
    const reasons: string[] = [];

    if (u.longVowel) reasons.push('long vowel (dīrgha)');
    if (u.hasYogavaha) reasons.push('anusvāra / visarga');
    if (u.closedByTrailingHalant) reasons.push('closed by trailing halant consonant');
    if (followedByConjunct) reasons.push('precedes conjunct consonant (saṃyoge guru)');

    const naturallyGuru =
      u.longVowel || u.hasYogavaha || u.closedByTrailingHalant || followedByConjunct;
    const isLast = idx === units.length - 1;
    const weight: SyllableWeight = naturallyGuru ? 'G' : 'L';

    return {
      text: u.text,
      weight,
      pādāntaGuru: isLast && !naturallyGuru,
      reason: reasons.length > 0 ? `Guru: ${reasons.join(' + ')}` : 'Laghu: short open vowel',
    };
  });

  const pattern = syllables.map((s) => s.weight).join(' ');
  const patternWithPadanta = syllables
    .map((s, idx) => (idx === syllables.length - 1 && s.pādāntaGuru ? 'G' : s.weight))
    .join(' ');

  const ganas: GanaChunk[] = [];
  for (let i = 0; i + 2 < syllables.length; i += 3) {
    const slice = syllables.slice(i, i + 3);
    const key = slice
      .map((s, k) => (i + k === syllables.length - 1 && s.pādāntaGuru ? 'G' : s.weight))
      .join('');
    const def = GANA_BY_KEY[key];
    ganas.push({
      name: def ? def.name.split(' ')[0] : '?',
      iast: def ? def.name.match(/\(([^)]+)\)/)?.[1] ?? '' : '',
      pattern: slice.map((s) => s.weight).join(' '),
      syllablesText: slice.map((s) => s.text).join(' '),
    });
  }

  const remStart = ganas.length * 3;
  const remainder = syllables
    .slice(remStart)
    .map((s) => `${s.text}(${s.pādāntaGuru ? 'L/G' : s.weight})`)
    .join(' ');

  const matraCount = syllables.reduce((sum, s) => sum + (s.weight === 'G' ? 2 : 1), 0);

  return {
    raw,
    syllables,
    syllableCount: syllables.length,
    matraCount,
    pattern,
    patternWithPadanta,
    ganas,
    remainder,
    matches: detectMatches(syllables),
  };
}

export interface StanzaSummary {
  padas: PadaAnalysis[];
  totalSyllables: number;
  stanzaMeter: string | null;
  stanzaDetail: string | null;
}

export function analyzeChandasInput(input: string): PadaAnalysis[] {
  const lines = input
    .split(/\r?\n|[।॥]+/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);
  return lines.map(analyzePada);
}

export function analyzeChandasStanza(input: string): StanzaSummary {
  const padas = analyzeChandasInput(input);
  const totalSyllables = padas.reduce((sum, p) => sum + p.syllableCount, 0);

  let stanzaMeter: string | null = null;
  let stanzaDetail: string | null = null;

  if (padas.length === 3 && padas.every((p) => p.syllableCount === 8)) {
    stanzaMeter = 'Vedic Gāyatrī · गायत्री (3 × 8 = 24 syllables)';
    stanzaDetail = 'Three 8-syllable pādas totaling 24 syllables (akṣara-chandas).';
  } else if (
    padas.length > 1 &&
    padas.every((p) =>
      p.matches.some((m) => m.name === 'Indravajrā' || m.name === 'Upendravajrā'),
    )
  ) {
    const names = new Set(padas.flatMap((p) => p.matches.map((m) => m.name)));
    if (names.has('Indravajrā') && names.has('Upendravajrā')) {
      stanzaMeter = 'Upajāti · उपजातिः (11-syllable mixed Indravajrā + Upendravajrā)';
      stanzaDetail = 'Classic hybrid meter combining Indravajrā and Upendravajrā pādas.';
    } else if (names.has('Indravajrā')) {
      stanzaMeter = 'Indravajrā · इन्द्रवज्रा (11 syllables/pāda)';
    } else if (names.has('Upendravajrā')) {
      stanzaMeter = 'Upendravajrā · उपेन्द्रवज्रा (11 syllables/pāda)';
    }
  } else if (padas.length >= 1) {
    const firstNames = padas[0].matches.map((m) => `${m.name} · ${m.sanskritName}`);
    if (firstNames.length > 0) {
      const common = firstNames.find((fn) =>
        padas.every((p) => p.matches.some((m) => `${m.name} · ${m.sanskritName}` === fn)),
      );
      if (common) {
        stanzaMeter = common;
      }
    }
  }

  return {
    padas,
    totalSyllables,
    stanzaMeter,
    stanzaDetail,
  };
}

