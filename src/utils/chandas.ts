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
    id: 'gayatri',
    title: 'Gāyatrī (Ṛgveda 3.62.10 · Vedic 3×8)',
    meter: 'गायत्री · Vedic Gāyatrī (24 syllables)',
    source: 'Ṛgveda 3.62.10',
    text: 'तत्सवितुर्वरेणियं\nभर्गो देवस्य धीमहि\nधियो यो नः प्रचोदयात्',
    note: 'Vedic meters count syllables rather than rigid classical gaṇas: 3 pādas of 8 syllables = 24. (In traditional chanting, वरेण्यम् is pronounced वरेणियम् to preserve all 8 syllables.)',
  },
  {
    id: 'tristubh-vedic',
    title: 'Triṣṭubh (Ṛgveda 10.121.1 · Vedic 4×11)',
    meter: 'त्रिष्टुभ् · Vedic Triṣṭubh (44 syllables)',
    source: 'Ṛgveda 10.121.1 (Hiraṇyagarbha Sūktam)',
    text: 'हिरण्यगर्भः समवर्तताग्रे\nभूतस्य जातः पतिरेक आसीत्\nस दाधार पृथिवीं द्यामुतेमां\nकस्मै देवाय हविषा विधेम',
    note: 'The most frequent Vedic meter (4 pādas × 11 syllables = 44), with flexible opening and characteristic Triṣṭubh cadence; classical Indravajrā, Upendravajrā, and Upajāti evolved directly from it.',
  },
  {
    id: 'jagati-vedic',
    title: 'Jagatī (Ṛgveda 1.89.1 · Vedic 4×12)',
    meter: 'जगती · Vedic Jagatī (48 syllables)',
    source: 'Ṛgveda 1.89.1 (Śānti Mantra)',
    text: 'आ नो भद्राः क्रतवो यन्तु विश्वतो\nअदब्धासो अपरीतास उद्भिदः\nदेवा नो यथा सदमिद्वृधे असन्न्\nअप्रायुवो रक्षितारो दिवेदिवे',
    note: 'Major Vedic 48-syllable meter (4 pādas × 12 syllables) ending in an iambic cadence (L-G-L-G); classical Vaṃśastha grew out of Jagatī.',
  },
  {
    id: 'indravajra',
    title: 'Indravajrā (Śakuntalā 4.22 · 4×11)',
    meter: 'इन्द्रवज्रा · Indravajrā (11×4)',
    source: 'Abhijñānaśākuntalam 4.22',
    text: 'अर्थो हि कन्या परकीय एव\nतामद्य सम्प्रेष्य परिग्रहीतुः',
    note: '11 syllables per pāda starting with Guru: त-त-ज-ग-ग (G G L | G G L | L G L | G G).',
  },
  {
    id: 'upendravajra',
    title: 'Upendravajrā (Stotra · 4×11)',
    meter: 'उपेन्द्रवज्रा · Upendravajrā (11×4)',
    source: 'Traditional Stotra',
    text: 'त्वमेव माता च पिता त्वमेव\nत्वमेव बन्धुश्च सखा त्वमेव',
    note: '11 syllables per pāda starting with Laghu: ज-त-ज-ग-ग (L G L | G G L | L G L | G G).',
  },
  {
    id: 'upajati',
    title: 'Upajāti (Kumārasambhava 1.1 · 4×11)',
    meter: 'उपजातिः · Upajāti (11×4)',
    source: 'Kumārasambhavam 1.1 (Kālidāsa)',
    text: 'अस्त्युत्तरस्यां दिशि देवतात्मा\nहिमालयो नाम नगाधिराजः\nपूर्वापरौ तोयनिधी विगाह्य\nस्थितः पृथिव्या इव मानदण्डः',
    note: 'Classic 11-syllable hybrid meter blending Indravajrā (pādas 1, 3) and Upendravajrā (pādas 2, 4).',
  },
  {
    id: 'rathoddhata',
    title: 'Rathoddhatā (Kāvya · 4×11)',
    meter: 'रथोद्धता · Rathoddhatā (11×4)',
    source: 'Classical Kāvya',
    text: 'अङ्गुलिप्रणयि कङ्कणं करे\nभूषणं श्रवणयोश्च कुण्डलम्',
    note: '11 syllables per pāda: र-न-र-ल-ग (G L G | L L L | G L G | L G).',
  },
  {
    id: 'salini',
    title: 'Śālinī (Subhāṣita · 4×11)',
    meter: 'शालिनी · Śālinī (11×4)',
    source: 'Classical Subhāṣita',
    text: 'कुर्यात्सर्वं लोककल्याणहेतोः\nसत्यं ब्रूयात्सर्वभूतानुकम्पी',
    note: '11 syllables per pāda with three heavy opening syllables: म-त-त-ग-ग (G G G | G G L | G G L | G G), yati after 4.',
  },
  {
    id: 'vamsastha',
    title: 'Vaṃśastha (Kirātārjunīya 1.1 · 4×12)',
    meter: 'वंशस्थम् · Vaṃśastha (12×4)',
    source: 'Kirātārjunīyam 1.1 (Bhāravi)',
    text: 'श्रियः कुरूणामधिपस्य पालनीं\nप्रजासु वृत्तिं यमयुङ्क्त वेदितुम्',
    note: '12 syllables per pāda: ज-त-ज-र (L G L | G G L | L G L | G L G).',
  },
  {
    id: 'drutavilambita',
    title: 'Drutavilambita (Nītiśatakam · 4×12)',
    meter: 'द्रुतविलम्बितम् · Drutavilambita (12×4)',
    source: 'Nītiśatakam (Bhartṛhari)',
    text: 'विपदि धैर्यमथाभ्युदये क्षमा\nसदसि वाक्पटुता युधि विक्रमः',
    note: '12 syllables per pāda opening swiftly with three Laghus: न-भ-भ-र (L L L | G L L | G L L | G L G).',
  },
  {
    id: 'bhujangaprayata',
    title: 'Bhujaṅgaprayāta (Rudrāṣṭakam · 4×12)',
    meter: 'भुजङ्गप्रयातम् · Bhujaṅgaprayāta (12×4)',
    source: 'Śrī Rudrāṣṭakam',
    text: 'नमामीशमीशाननिर्वाणरूपं\nविभुं व्यापकं ब्रह्मवेदस्वरूपम्',
    note: '12 syllables per pāda made of four consecutive Ya-gaṇas (य-य-य-य = L G G repeated 4 times).',
  },
  {
    id: 'totaka',
    title: 'Toṭaka (Toṭakāṣṭakam · 4×12)',
    meter: 'तोटकम् · Toṭaka (12×4)',
    source: 'Toṭakāṣṭakam',
    text: 'विदिताखिलशास्त्रसुधाजलधे\nमहितोपनिषत्कथितार्थनिधे',
    note: '12 syllables per pāda made of four consecutive Sa-gaṇas (स-स-स-स = L L G repeated 4 times).',
  },
  {
    id: 'vasantatilaka',
    title: 'Vasantatilakā (Nītiśatakam · 4×14)',
    meter: 'वसन्ततिलका · Vasantatilakā (14×4)',
    source: 'Nītiśatakam (Bhartṛhari)',
    text: 'निन्दन्तु नीतिनिपुणा यदि वा स्तुवन्तु\nलक्ष्मीः समाविशतु गच्छतु वा यथेष्टम्',
    note: '14 syllables per pāda: त-भ-ज-ज-ग-ग (G G L | G L L | L G L | L G L | G G), yati after 8 syllables.',
  },
  {
    id: 'malini',
    title: 'Mālinī (Śakuntalā 1.20 · 4×15)',
    meter: 'मालिनी · Mālinī (15×4)',
    source: 'Abhijñānaśākuntalam 1.20',
    text: 'सरसिजमनुविद्धं शैवलेनापि रम्यं\nमलिनमपि हिमांशोर्लक्ष्म लक्ष्मीं तनोति',
    note: '15 syllables per pāda: न-न-म-य-य (L L L | L L L | G G G | L G G | L G G), yati after 8 syllables.',
  },
  {
    id: 'mandakranta',
    title: 'Mandākrāntā (Meghadūtam 1.1 · 4×17)',
    meter: 'मन्दाक्रान्ता · Mandākrāntā (17×4)',
    source: 'Meghadūtam 1.1 (Kālidāsa)',
    text: 'कश्चित्कान्ताविरहगुरुणा स्वाधिकारात्प्रमत्तः\nशापेनास्तङ्गमितमहिमा वर्षभोग्येण भर्तुः',
    note: '17 syllables per pāda: म-भ-न-त-त-ग-ग (G G G | G L L | L L L | G G L | G G L | G G), yati after 4 and 6.',
  },
  {
    id: 'sikharini',
    title: 'Śikhariṇī (Saundaryalaharī 1 · 4×17)',
    meter: 'शिखरिणी · Śikhariṇī (17×4)',
    source: 'Saundaryalaharī 1',
    text: 'शिवः शक्त्या युक्तो यदि भवति शक्तः प्रभवितुं\nन चेदेवं देवो न खलु कुशलः स्पन्दितुमपि',
    note: '17 syllables per pāda: य-म-न-स-भ-ल-ग (L G G | G G G | L L L | L L G | G L L | L G), yati after 6 syllables.',
  },
  {
    id: 'prthvi',
    title: 'Pṛthvī (Nītiśatakam · 4×17)',
    meter: 'पृथ्वी · Pṛthvī (17×4)',
    source: 'Nītiśatakam (Bhartṛhari)',
    text: 'लभेत सिकतासु तैलमपि यत्नतः पीडयन्\nपिबेच्च मृगतृष्णिकासु सलिलं पिपासार्दितः',
    note: '17 syllables per pāda: ज-स-ज-स-य-ल-ग (L G L | L L G | L G L | L L G | L G G | L G), yati after 8 syllables.',
  },
  {
    id: 'harini',
    title: 'Hariṇī (Śakuntalā 4.19 · 4×17)',
    meter: 'हरिणी · Hariṇī (17×4)',
    source: 'Abhijñānaśākuntalam 4.19',
    text: 'अभिजनवतो भर्तुः श्लाघ्ये स्थिता गृहिणीपदे\nविभवगुरुभिः कृत्यैस्तस्य प्रतिक्षणमाकुला',
    note: '17 syllables per pāda: न-स-म-र-स-ल-ग (L L L | L L G | G G G | G L G | L L G | L G), yati after 6 and 4.',
  },
  {
    id: 'shardula',
    title: 'Śārdūlavikrīḍita (Sarasvatī Vandanā · 4×19)',
    meter: 'शार्दूलविक्रीडितम् · Śārdūlavikrīḍita (19×4)',
    source: 'Traditional Invocation',
    text: 'या कुन्देन्दुतुषारहारधवला या शुभ्रवस्त्रावृता\nया वीणावरदण्डमण्डितकरा या श्वेतपद्मासना',
    note: '19 syllables per pāda: म-स-ज-स-त-त-ग with yati (caesura) after 12 syllables.',
  },
  {
    id: 'sragdhara',
    title: 'Sragdharā (Śakuntalā 1.1 · 4×21)',
    meter: 'स्रग्धरा · Sragdharā (21×4)',
    source: 'Abhijñānaśākuntalam 1.1',
    text: 'या सृष्टिः स्रष्टुराद्या वहति विधिहुतं या हविर्या च होत्री\nये द्वे कालं विधत्तः श्रुतिविषयगुणा या स्थिता व्याप्य विश्वम्',
    note: 'Grand 21-syllable meter: म-र-भ-न-य-य-य with three crisp pauses (yati) at 7, 7, 7.',
  },
  {
    id: 'arya',
    title: 'Āryā (Sāṃkhyakārikā 1 · 30+27 mātrās)',
    meter: 'आर्या · Āryā (Mātrā-vṛtta)',
    source: 'Sāṃkhyakārikā 1 (Īśvarakṛṣṇa)',
    text: 'दुःखत्रयाभिघाताज्जिज्ञासा तदपघातके हेतौ\nदृष्टे सापार्था चेन्नैकान्तात्यन्ततोऽभावात्',
    note: 'Mātrā-vṛtta (mora-counted meter): first half has 30 mātrās (12 + 18) and second half has 27 mātrās (12 + 15).',
  },
];

export const COMMON_METERS: CommonMeterSpec[] = [
  {
    id: 'gayatri',
    name: 'Gāyatrī (Vedic)',
    sanskritName: 'गायत्री (वैदिकम्)',
    syllables: '8 × 3 (24)',
    ganaFormula: 'Akṣara-based (24 syllables total)',
    pattern: '8 + 8 + 8 (iambic cadence)',
    yati: '8',
    sampleId: 'gayatri',
    description: 'Foundational Vedic meter of three 8-syllable pādas; Vedic Chandas counts syllables rather than rigid classical gaṇas.',
  },
  {
    id: 'anustubh',
    name: 'Anuṣṭubh (Śloka)',
    sanskritName: 'अनुष्टुभ्',
    syllables: '8 × 4 (32)',
    ganaFormula: 'Flexible; 5th L, 6th G, 7th G (odd) / L (even)',
    pattern: 'x x x x L G G x / x x x x L G L x',
    yati: '8',
    sampleId: 'anustubh-gita',
    description: 'Signature epic meter of the Rāmāyaṇa, Mahābhārata, Bhagavad Gītā, and Purāṇas.',
  },
  {
    id: 'tristubh',
    name: 'Triṣṭubh (Vedic)',
    sanskritName: 'त्रिष्टुभ् (वैदिकम्)',
    syllables: '11 × 4 (44)',
    ganaFormula: 'Akṣara-based (44 syllables total)',
    pattern: '11 + 11 + 11 + 11 (trochaic/mixed break)',
    yati: 'After 4 or 5; 11',
    sampleId: 'tristubh-vedic',
    description: 'Most prominent Ṛgvedic hymn meter (Puruṣa & Hiraṇyagarbha Sūktas); ancestor of Indravajrā, Upendravajrā, and Upajāti.',
  },
  {
    id: 'jagati',
    name: 'Jagatī (Vedic)',
    sanskritName: 'जगती (वैदिकम्)',
    syllables: '12 × 4 (48)',
    ganaFormula: 'Akṣara-based (48 syllables total)',
    pattern: '12 × 4 (ending in L G L G)',
    yati: 'After 4 or 5; 12',
    sampleId: 'jagati-vedic',
    description: 'Grand 48-syllable Vedic meter with a lively 12-syllable stride ending L-G-L-G; ancestor of classical Vaṃśastha.',
  },
  {
    id: 'indravajra',
    name: 'Indravajrā',
    sanskritName: 'इन्द्रवज्रा',
    syllables: '11 × 4 (44)',
    ganaFormula: 'त · त · ज · ग · ग',
    pattern: 'G G L | G G L | L G L | G G',
    yati: '11',
    sampleId: 'indravajra',
    description: 'Stately 11-syllable Triṣṭubh-family classical meter opening with two heavy syllables.',
  },
  {
    id: 'upendravajra',
    name: 'Upendravajrā',
    sanskritName: 'उपेन्द्रवज्रा',
    syllables: '11 × 4 (44)',
    ganaFormula: 'ज · त · ज · ग · ग',
    pattern: 'L G L | G G L | L G L | G G',
    yati: '11',
    sampleId: 'upendravajra',
    description: 'Identical to Indravajrā except the opening syllable is light (Laghu).',
  },
  {
    id: 'upajati',
    name: 'Upajāti',
    sanskritName: 'उपजातिः',
    syllables: '11 × 4 (44)',
    ganaFormula: 'Mixed त·त·ज·ग·ग & ज·त·ज·ग·ग',
    pattern: '(G/L) G L | G G L | L G L | G G',
    yati: '11',
    sampleId: 'upajati',
    description: 'Beloved classical hybrid mixing Indravajrā and Upendravajrā pādas in Kālidāsa’s Kumārasambhava and Raghuvaṃśa.',
  },
  {
    id: 'rathoddhata',
    name: 'Rathoddhatā',
    sanskritName: 'रथोद्धता',
    syllables: '11 × 4 (44)',
    ganaFormula: 'र · न · र · ल · ग',
    pattern: 'G L G | L L L | G L G | L G',
    yati: '11',
    sampleId: 'rathoddhata',
    description: 'Crisp galloping 11-syllable meter used in Mahākāvya lyrical descriptions.',
  },
  {
    id: 'salini',
    name: 'Śālinī',
    sanskritName: 'शालिनी',
    syllables: '11 × 4 (44)',
    ganaFormula: 'म · त · त · ग · ग',
    pattern: 'G G G | G G L | G G L | G G',
    yati: '4, 7',
    sampleId: 'salini',
    description: 'Dignified 11-syllable meter with a heavy three-Guru opening and crisp pause after syllable 4.',
  },
  {
    id: 'vamsastha',
    name: 'Vaṃśastha',
    sanskritName: 'वंशस्थम्',
    syllables: '12 × 4 (48)',
    ganaFormula: 'ज · त · ज · र',
    pattern: 'L G L | G G L | L G L | G L G',
    yati: '12',
    sampleId: 'vamsastha',
    description: 'Balanced 12-syllable narrative meter opening Bhāravi’s Kirātārjunīyam and Raghuvaṃśa cantos.',
  },
  {
    id: 'drutavilambita',
    name: 'Drutavilambita',
    sanskritName: 'द्रुतविलम्बितम्',
    syllables: '12 × 4 (48)',
    ganaFormula: 'न · भ · भ · र',
    pattern: 'L L L | G L L | G L L | G L G',
    yati: '12',
    sampleId: 'drutavilambita',
    description: '“Swift then measured” — opens with three quick light syllables followed by rolling dactyls.',
  },
  {
    id: 'bhujangaprayata',
    name: 'Bhujaṅgaprayāta',
    sanskritName: 'भुजङ्गप्रयातम्',
    syllables: '12 × 4 (48)',
    ganaFormula: 'य · य · य · य',
    pattern: 'L G G | L G G | L G G | L G G',
    yati: '12',
    sampleId: 'bhujangaprayata',
    description: 'Serpent-gliding cadence (L G G × 4), celebrated in devotional stotras such as Rudrāṣṭakam.',
  },
  {
    id: 'totaka',
    name: 'Toṭaka',
    sanskritName: 'तोटकम्',
    syllables: '12 × 4 (48)',
    ganaFormula: 'स · स · स · स',
    pattern: 'L L G | L L G | L L G | L L G',
    yati: '12',
    sampleId: 'totaka',
    description: 'Energetic triple-beat anapaestic meter (L L G × 4), immortalized in Toṭakāṣṭakam.',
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
    id: 'malini',
    name: 'Mālinī',
    sanskritName: 'मालिनी',
    syllables: '15 × 4 (60)',
    ganaFormula: 'न · न · म · य · य',
    pattern: 'L L L | L L L | G G G | L G G | L G G',
    yati: '8, 7',
    sampleId: 'malini',
    description: 'Flowery 15-syllable meter with six light syllables accelerating into heavy closing cadences.',
  },
  {
    id: 'mandakranta',
    name: 'Mandākrāntā',
    sanskritName: 'मन्दाक्रान्ता',
    syllables: '17 × 4 (68)',
    ganaFormula: 'म · भ · न · त · त · ग · ग',
    pattern: 'G G G | G L L | L L L | G G L | G G L | G G',
    yati: '4, 6, 7',
    sampleId: 'mandakranta',
    description: '“Slow-stepping” 17-syllable meter of Kālidāsa’s Meghadūtam, expressing longing and solemn grandeur.',
  },
  {
    id: 'sikharini',
    name: 'Śikhariṇī',
    sanskritName: 'शिखरिणी',
    syllables: '17 × 4 (68)',
    ganaFormula: 'य · म · न · स · भ · ल · ग',
    pattern: 'L G G | G G G | L L L | L L G | G L L | L G',
    yati: '6, 11',
    sampleId: 'sikharini',
    description: 'Rising mountain-crest rhythm of Saundaryalaharī, Śivamahimnaḥ Stotram, and Bhavabhūti’s dramas.',
  },
  {
    id: 'prthvi',
    name: 'Pṛthvī',
    sanskritName: 'पृथ्वी',
    syllables: '17 × 4 (68)',
    ganaFormula: 'ज · स · ज · स · य · ल · ग',
    pattern: 'L G L | L L G | L G L | L L G | L G G | L G',
    yati: '8, 9',
    sampleId: 'prthvi',
    description: 'Firm, earth-grounded 17-syllable meter alternating light-heavy steps in Bhartṛhari and Paṇḍitarāja Jagannātha.',
  },
  {
    id: 'harini',
    name: 'Hariṇī',
    sanskritName: 'हरिणी',
    syllables: '17 × 4 (68)',
    ganaFormula: 'न · स · म · र · स · ल · ग',
    pattern: 'L L L | L L G | G G G | G L G | L L G | L G',
    yati: '6, 4, 7',
    sampleId: 'harini',
    description: 'Gazelle-like 17-syllable meter with three graceful caesuras (6, 4, 7), prized in Sanskrit drama.',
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
    id: 'sragdhara',
    name: 'Sragdharā',
    sanskritName: 'स्रग्धरा',
    syllables: '21 × 4 (84)',
    ganaFormula: 'म · र · भ · न · य · य · य',
    pattern: 'G G G | G L G | G L L | L L L | L G G | L G G | L G G',
    yati: '7, 7, 7',
    sampleId: 'sragdhara',
    description: '“Garland-bearer” — stately 21-syllable meter with three balanced seven-syllable phrases, used in benedictory nāndī verses.',
  },
  {
    id: 'arya',
    name: 'Āryā (Mātrā-vṛtta)',
    sanskritName: 'आर्या (मात्रिकम्)',
    syllables: '30 + 27 mātrās',
    ganaFormula: '12 + 18 | 12 + 15 mātrās (4-mātrā gaṇas)',
    pattern: 'Mātrā-counted (57 morae total)',
    yati: '12, 18 / 12, 15 mātrās',
    sampleId: 'arya',
    description: 'Principal mora-based (mātrā) meter used across Sāṃkhyakārikā, Āryabhaṭīya, and Prākṛt/Sanskrit gnomic verse.',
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
  // Strip Vedic svara marks, ZWJ/ZWNJ, punctuation, avagraha, digits
  const cleaned = line
    .replace(/[\u0951-\u0954\u1CD0-\u1CFF\u093D\u200C\u200D]/g, '')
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
    pattern: expandGanas(['र', 'न', 'र', 'ल', 'ग']),
    name: 'Rathoddhatā',
    sanskritName: 'रथोद्धता',
    yati: '11',
    note: 'र · न · र · ल · ग (11 syllables)',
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
    pattern: expandGanas(['ज', 'त', 'ज', 'र']),
    name: 'Vaṃśastha',
    sanskritName: 'वंशस्थम्',
    yati: '12',
    note: 'ज · त · ज · र (12 syllables)',
  },
  {
    pattern: expandGanas(['न', 'भ', 'भ', 'र']),
    name: 'Drutavilambita',
    sanskritName: 'द्रुतविलम्बितम्',
    yati: '12',
    note: 'न · भ · भ · र (12 syllables)',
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
    pattern: expandGanas(['ज', 'स', 'ज', 'स', 'य', 'ल', 'ग']),
    name: 'Pṛthvī',
    sanskritName: 'पृथ्वी',
    yati: '8, 9',
    note: 'ज · स · ज · स · य · ल · ग (17 syllables)',
  },
  {
    pattern: expandGanas(['न', 'स', 'म', 'र', 'स', 'ल', 'ग']),
    name: 'Hariṇī',
    sanskritName: 'हरिणी',
    yati: '6, 4, 7',
    note: 'न · स · म · र · स · ल · ग (17 syllables)',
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
      name: 'Triṣṭubh (Vedic 11)',
      sanskritName: 'त्रिष्टुभ्',
      category: 'Vedic',
      syllablesPerPada: '11',
      patternSummary: '11 syllables per pāda (akṣara-chandas)',
      yati: '11',
      note: '11-syllable count matching the Vedic Triṣṭubh meter.',
    });
  } else if (count === 12 && matches.length === 0) {
    matches.push({
      name: 'Jagatī (Vedic 12)',
      sanskritName: 'जगती',
      category: 'Vedic',
      syllablesPerPada: '12',
      patternSummary: '12 syllables per pāda (akṣara-chandas)',
      yati: '12',
      note: '12-syllable count matching the Vedic Jagatī meter.',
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
    padas.length === 3 &&
    padas[0].syllableCount === 8 &&
    padas[1].syllableCount === 8 &&
    padas[2].syllableCount === 12
  ) {
    stanzaMeter = 'Vedic Uṣṇik · उष्णिक् (8 + 8 + 12 = 28 syllables)';
    stanzaDetail = 'Three-pāda Vedic meter totaling 28 syllables.';
  } else if (
    padas.length === 4 &&
    totalSyllables === 36 &&
    (padas[2].syllableCount === 12 || padas.every((p) => p.syllableCount === 9))
  ) {
    stanzaMeter = 'Vedic Bṛhatī · बृहती (36 syllables)';
    stanzaDetail = 'Four-pāda Vedic meter totaling 36 syllables (typically 8 + 8 + 12 + 8).';
  } else if (
    (padas.length === 5 && padas.every((p) => p.syllableCount === 8)) ||
    (padas.length === 4 && padas.every((p) => p.syllableCount === 10))
  ) {
    stanzaMeter = 'Vedic Paṅkti · पङ्क्तिः (40 syllables)';
    stanzaDetail = 'Five 8-syllable pādas (or four 10-syllable Virāṭ-pādas) totaling 40 syllables.';
  } else if (
    padas.length > 1 &&
    padas.every((p) =>
      p.matches.some((m) => m.name === 'Indravajrā' || m.name === 'Upendravajrā'),
    )
  ) {
    const names = new Set(padas.flatMap((p) => p.matches.map((m) => m.name)));
    if (names.has('Indravajrā') && names.has('Upendravajrā')) {
      stanzaMeter = 'Upajāti · उपजातिः (11-syllable mixed Indravajrā + Upendravajrā)';
      stanzaDetail = 'Classical Triṣṭubh-family hybrid meter combining Indravajrā and Upendravajrā pādas.';
    } else if (names.has('Indravajrā')) {
      stanzaMeter = 'Indravajrā · इन्द्रवज्रा (11 syllables/pāda)';
      stanzaDetail = 'Classical Triṣṭubh-family meter opening with two heavy syllables (त·त·ज·ग·ग).';
    } else if (names.has('Upendravajrā')) {
      stanzaMeter = 'Upendravajrā · उपेन्द्रवज्रा (11 syllables/pāda)';
      stanzaDetail = 'Classical Triṣṭubh-family meter opening with a light syllable (ज·त·ज·ग·ग).';
    }
  } else if (
    padas.length === 2 &&
    padas[0].matraCount === 30 &&
    padas[1].matraCount === 27
  ) {
    stanzaMeter = 'Āryā (Mātrā-vṛtta) · आर्या (30 + 27 = 57 mātrās)';
    stanzaDetail = 'Mora-based meter with 30 mātrās in the first half (12 + 18) and 27 in the second (12 + 15).';
  } else if (
    padas.length === 4 &&
    padas[0].matraCount === 12 &&
    padas[1].matraCount === 18 &&
    padas[2].matraCount === 12 &&
    padas[3].matraCount === 15
  ) {
    stanzaMeter = 'Āryā (Mātrā-vṛtta) · आर्या (12 + 18 + 12 + 15 = 57 mātrās)';
    stanzaDetail = 'Four-pāda mora-based Āryā meter totaling 57 mātrās.';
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
    if (!stanzaMeter && padas.length >= 2 && padas.every((p) => p.syllableCount === 11)) {
      stanzaMeter = 'Vedic Triṣṭubh · त्रिष्टुभ् (11 syllables/pāda)';
      stanzaDetail = '11-syllable akṣara-chandas across every pāda (Vedic Triṣṭubh family).';
    } else if (!stanzaMeter && padas.length >= 2 && padas.every((p) => p.syllableCount === 12)) {
      stanzaMeter = 'Vedic Jagatī · जगती (12 syllables/pāda)';
      stanzaDetail = '12-syllable akṣara-chandas across every pāda (Vedic Jagatī family).';
    } else if (!stanzaMeter && padas.length === 4 && padas.every((p) => p.syllableCount === 8)) {
      stanzaMeter = 'Vedic / Classical Anuṣṭubh · अनुष्टुभ् (4 × 8 = 32 syllables)';
      stanzaDetail = 'Four 8-syllable pādas totaling 32 syllables.';
    }
  }

  return {
    padas,
    totalSyllables,
    stanzaMeter,
    stanzaDetail,
  };
}

