import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const CSV_PATH = path.join(ROOT, 'public/data/learning/grammar.csv');
const CORPUS_DIR = path.join(ROOT, 'public/data/corpus');
const OLD_BANK_PATH = path.join(ROOT, 'public/data/learning/vocabulary-bank.json');
const OUT_BANK_PATH = path.join(ROOT, 'public/data/learning/vocabulary-bank.json');

function parseCSVLine(line) {
  const res = [];
  let cur = '';
  let inQ = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQ && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        inQ = !inQ;
      }
    } else if (ch === ',' && !inQ) {
      res.push(cur);
      cur = '';
    } else {
      cur += ch;
    }
  }
  res.push(cur);
  return res;
}

function stripSvara(s) {
  return (s || '').replace(/[\u0951-\u0954\u1CD0-\u1CFF]/g, '').trim();
}

// Clean Devanagari -> IAST transliterator fallback for standard Sanskrit words
const VOWELS = {
  'अ': 'a', 'आ': 'ā', 'इ': 'i', 'ई': 'ī', 'उ': 'u', 'ऊ': 'ū',
  'ऋ': 'ṛ', 'ॠ': 'ṝ', 'ऌ': 'ḷ', 'ए': 'e', 'ऐ': 'ai', 'ओ': 'o', 'औ': 'au',
};
const MATRAS = {
  'ा': 'ā', 'ि': 'i', 'ी': 'ī', 'ु': 'u', 'ू': 'ū',
  'ृ': 'ṛ', 'ॄ': 'ṝ', 'ॢ': 'ḷ', 'े': 'e', 'ै': 'ai', 'ो': 'o', 'ौ': 'au',
};
const CONSONANTS = {
  'क': 'k', 'ख': 'kh', 'ग': 'g', 'घ': 'gh', 'ङ': 'ṅ',
  'च': 'c', 'छ': 'ch', 'ज': 'j', 'झ': 'jh', 'ञ': 'ñ',
  'ट': 'ṭ', 'ठ': 'ṭh', 'ड': 'ḍ', 'ढ': 'ḍh', 'ण': 'ṇ',
  'त': 't', 'थ': 'th', 'द': 'd', 'ध': 'dh', 'न': 'n',
  'प': 'p', 'फ': 'ph', 'ब': 'b', 'भ': 'bh', 'म': 'm',
  'य': 'y', 'र': 'r', 'ल': 'l', 'ळ': 'ḷ', 'व': 'v',
  'श': 'ś', 'ष': 'ṣ', 'स': 's', 'ह': 'h',
};
const SIGNS = {
  'ं': 'ṃ', 'ः': 'ḥ', 'ँ': 'm̐', 'ऽ': "'", '।': '|', '॥': '||',
};

function devToIast(input) {
  const s = stripSvara(input);
  let out = '';
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (VOWELS[ch]) {
      out += VOWELS[ch];
    } else if (CONSONANTS[ch]) {
      const next = s[i + 1];
      if (next === '्') {
        out += CONSONANTS[ch];
        i++;
      } else if (next && MATRAS[next]) {
        out += CONSONANTS[ch] + MATRAS[next];
        i++;
      } else {
        out += CONSONANTS[ch] + 'a';
      }
    } else if (MATRAS[ch]) {
      out += MATRAS[ch];
    } else if (SIGNS[ch]) {
      out += SIGNS[ch];
    } else if (ch === '्') {
      // handled above
    } else {
      out += ch;
    }
  }
  return out;
}

// 1. Index existing bank words (mainly to preserve rich curated examples/entries)
const oldBank = JSON.parse(fs.readFileSync(OLD_BANK_PATH, 'utf8'));
const oldByWord = new Map();
for (const p of oldBank.packs || []) {
  for (const w of p.words || []) {
    if (!oldByWord.has(w.word)) {
      oldByWord.set(w.word, w);
    }
  }
}

// 2. Index corpus JSON meanings & IAST
const corpusMeanings = new Map();
for (const f of fs.readdirSync(CORPUS_DIR)) {
  if (!f.endsWith('.json') || f === 'catalog.json') continue;
  const textId = f.replace('.json', '');
  const d = JSON.parse(fs.readFileSync(path.join(CORPUS_DIR, f), 'utf8'));
  for (const v of d.verses || []) {
    for (const w of v.words || []) {
      const key = stripSvara(w.word);
      if (!key || !w.meaning) continue;
      if (
        w.meaning.includes('Sanskrit compound') ||
        w.meaning.includes('Padapāṭha') ||
        w.meaning.includes('Classical Sanskrit inflected')
      ) {
        continue;
      }
      if (!corpusMeanings.has(key)) {
        corpusMeanings.set(key, {
          meaning: w.meaning,
          iast: w.iast || '',
          textId,
          ref: v.ref || '',
        });
      }
    }
  }
}

// 3. Parse grammar.csv
const csvRaw = fs.readFileSync(CSV_PATH, 'utf8').replace(/^\uFEFF/, '');
const csvLines = csvRaw.split('\n');
const csvByForm = new Map();
const csvByStem = new Map();

function scoreCsvRow(r) {
  let score = 0;
  if (r.category && !r.category.includes('अपेक्षितम्') && r.category !== 'undefined') score += 50;
  if (r.example && r.example.includes('~')) score += 30;
  if (r.derivation) score += 15;
  if (r.sutras) score += 10;
  if (r.root_en) score += 10;
  if (r.analysis && r.analysis.includes('प्रथमा') && r.analysis.includes('एकवचन')) score += 20;
  if (r.analysis && r.analysis.includes('लट्') && r.analysis.includes('प्रथम') && r.analysis.includes('एकवचन')) score += 20;
  score += Math.min(20, (r.source_refs ? r.source_refs.split(';').length : 0));
  return score;
}

for (let i = 1; i < csvLines.length; i++) {
  const line = csvLines[i];
  if (!line || !line.trim()) continue;
  const cols = parseCSVLine(line);
  const [
    form = '',
    stem = '',
    category = '',
    analysis = '',
    derivation = '',
    sutras = '',
    example = '',
    reading_en = '',
    function_en = '',
    person_en = '',
    root = '',
    root_gana = '',
    root_gloss = '',
    root_en = '',
    prefixes_en = '',
    source_texts = '',
    source_refs = '',
  ] = cols;

  const row = {
    form: stripSvara(form),
    stem: stripSvara(stem),
    category: category.trim(),
    analysis: analysis.trim(),
    derivation: derivation.trim(),
    sutras: sutras.trim(),
    example: example.trim(),
    reading_en: reading_en.trim(),
    function_en: function_en.trim(),
    person_en: person_en.trim(),
    root: root.trim(),
    root_gana: root_gana.trim(),
    root_gloss: root_gloss.trim(),
    root_en: root_en.trim(),
    prefixes_en: prefixes_en.trim(),
    source_texts: source_texts.trim(),
    source_refs: source_refs.trim(),
  };

  if (row.form) {
    const prev = csvByForm.get(row.form);
    if (!prev || scoreCsvRow(row) > scoreCsvRow(prev)) {
      csvByForm.set(row.form, row);
    }
  }
  if (row.stem) {
    const prev = csvByStem.get(row.stem);
    if (!prev || scoreCsvRow(row) > scoreCsvRow(prev)) {
      csvByStem.set(row.stem, row);
    }
  }
}

const TEXT_DISPLAY_NAMES = {
  bhagavad_gita: 'Bhagavad Gītā',
  isha: 'Īśāvāsya Upaniṣad',
  kena: 'Kena Upaniṣad',
  katha: 'Kaṭha Upaniṣad',
  prashna: 'Praśna Upaniṣad',
  mundaka: 'Muṇḍaka Upaniṣad',
  mandukya: 'Māṇḍūkya Upaniṣad',
  mandukya_karika: 'Māṇḍūkya Kārikā',
  taittiriya: 'Taittirīya Upaniṣad',
  aitareya: 'Aitareya Upaniṣad',
  chandogya: 'Chāndogya Upaniṣad',
  brihadaranyaka: 'Bṛhadāraṇyaka Upaniṣad',
  shvetashvatara: 'Śvetāśvatara Upaniṣad',
  kaushitaki: 'Kauṣītaki Upaniṣad',
  maitrayani: 'Maitrāyaṇī Upaniṣad',
  ashtavakra: 'Aṣṭāvakra Gītā',
  rudram_namakam: 'Śrī Rudram (Namakam)',
  rudram_chamakam: 'Śrī Rudram (Chamakam)',
  vishnu_sahasranama: 'Viṣṇu Sahasranāma',
};

function formatCsvExample(exampleStr) {
  if (!exampleStr || !exampleStr.includes('~')) return null;
  const idx = exampleStr.indexOf('~');
  const sa = exampleStr.slice(0, idx).trim();
  const en = exampleStr.slice(idx + 1).trim();
  if (!sa || !en) return null;
  return {
    sa,
    iast: devToIast(sa),
    en,
  };
}

function formatSourceTexts(sourceTextsStr, fallbackSource) {
  if (!sourceTextsStr) return fallbackSource;
  const list = sourceTextsStr
    .split(';')
    .map((s) => TEXT_DISPLAY_NAMES[s.trim()] || s.trim())
    .filter(Boolean);
  if (list.length === 0) return fallbackSource;
  const shown = list.slice(0, 3).join(', ');
  return list.length > 3 ? `Classical Corpus · ${shown} (+${list.length - 3} more)` : `Classical Corpus · ${shown}`;
}

function buildEntry(packId, idx, spec, defaultPackTitle, isClassical) {
  const [word, stemHint, genderOrClass, meaning, exSa, exEn] = spec;
  const old = oldByWord.get(word);
  const csv = csvByForm.get(word) || csvByStem.get(stemHint) || csvByStem.get(word);
  const cm = corpusMeanings.get(word) || corpusMeanings.get(stemHint);

  const iast = (old?.iast || cm?.iast || devToIast(word)).trim();
  const rootOrStem =
    (csv?.root && csv.root !== '' ? csv.root : null) ||
    stemHint ||
    old?.rootOrStem ||
    word;

  const isVerb = genderOrClass.includes('तिङन्त') || genderOrClass.includes('धातु') || genderOrClass.includes('परस्मै') || genderOrClass.includes('आत्मने');
  const isAvyaya = genderOrClass.includes('अव्यय');
  const isParticiple = genderOrClass.includes('कृदन्त');

  const padavibhaga =
    (csv?.category && !csv.category.includes('अपेक्षितम्') && csv.category !== 'undefined' ? csv.category : null) ||
    old?.padavibhaga ||
    (isVerb ? 'तिङन्त (Verb)' : isAvyaya ? 'अव्यय (Indeclinable)' : isParticiple ? 'कृदन्त (Participle)' : 'सुबन्त (Nominal)');

  const analysisParts = [];
  if (csv?.analysis && !csv.analysis.includes('undefined')) analysisParts.push(csv.analysis);
  else analysisParts.push(genderOrClass);
  if (csv?.reading_en) analysisParts.push(csv.reading_en);
  if (csv?.sutras) analysisParts.push(`Sūtra: ${csv.sutras}`);
  const analysis = analysisParts.join(' · ') || old?.analysis || genderOrClass;

  const morphologyParts = [];
  if (csv?.derivation) morphologyParts.push(csv.derivation);
  else if (old?.morphology) morphologyParts.push(old.morphology);
  else morphologyParts.push(`${stemHint} → ${word}`);
  if (csv?.root_en) morphologyParts.push(`Root meaning: "${csv.root_en}"`);
  const morphology = morphologyParts.join(' · ');

  let example = null;
  if (exSa && exEn) {
    example = {sa: exSa, iast: devToIast(exSa), en: exEn};
  } else if (csv?.example && csv.example.includes('~')) {
    example = formatCsvExample(csv.example);
  } else if (old?.example && old.example.sa && old.example.sa.length < 180) {
    example = old.example;
  }

  const relatedForms = Array.isArray(old?.relatedForms) && old.relatedForms.length > 0
    ? old.relatedForms
    : csv?.form && csv.form !== word
      ? [word, csv.form]
      : [];

  const source =
    csv?.source_texts && (isClassical || csv.source_texts)
      ? formatSourceTexts(csv.source_texts, defaultPackTitle)
      : defaultPackTitle;

  return {
    id: `wb-${packId}-${idx + 1}`,
    word,
    iast,
    rootOrStem,
    padavibhaga,
    genderOrClass,
    analysis,
    meaning,
    morphology,
    relatedForms,
    example,
    source,
  };
}

// ============================================================================
// CURATED THEMED PACKS
// Format of each word tuple: [word, rootOrStem, genderOrClass, meaning, exSa?, exEn?]
// ============================================================================
const PACKS_SPEC = [
  // -------------------- EVERYDAY THEMES --------------------
  {
    id: 'fruits',
    title: 'Fruits',
    sanskritTitle: 'फलानि',
    group: 'everyday',
    description: 'Common Indian and everyday fruits in Sanskrit with gender, stem, and usage.',
    words: [
      ['आम्रम्', 'आम्र', 'नपुंसकलिङ्गम्', 'mango', 'पक्वम् आम्रं मधुरम् अस्ति।', 'The ripe mango is sweet.'],
      ['कदलीफलम्', 'कदलीफल', 'नपुंसकलिङ्गम्', 'banana', 'बालकः प्रतिदिनं कदलीफलं खादति।', 'The boy eats a banana every day.'],
      ['दाडिमम्', 'दाडिम', 'नपुंसकलिङ्गम्', 'pomegranate', 'दाडिमस्य बीजानि रक्तानि सन्ति।', 'The seeds of the pomegranate are red.'],
      ['द्राक्षा', 'द्राक्षा', 'स्त्रीलिङ्गम्', 'grape; grapes', 'लतायां मधुरा द्राक्षा जायते।', 'Sweet grapes grow on the vine.'],
      ['नारिकेलम्', 'नारिकेल', 'नपुंसकलिङ्गम्', 'coconut', 'नारिकेलस्य जलं शीतलं भवति।', 'Coconut water is cool.'],
      ['नारङ्गम्', 'नारङ्ग', 'नपुंसकलिङ्गम्', 'orange (fruit)', 'नारङ्गफलं रसपूर्णम् अस्ति।', 'The orange is full of juice.'],
      ['सेवफलम्', 'सेवफल', 'नपुंसकलिङ्गम्', 'apple', 'सेवफलं स्वास्थ्याय हितकरम्।', 'An apple is beneficial for health.'],
      ['जम्बूफलम्', 'जम्बूफल', 'नपुंसकलिङ्गम्', 'jamun; rose-apple', 'वानरः जम्बूफलानि अखादत्।', 'The monkey ate jamun fruits.'],
      ['पनसम्', 'पनस', 'नपुंसकलिङ्गम्', 'jackfruit', 'पनसफलं बृहत् मधुरं च भवति।', 'The jackfruit is large and sweet.'],
      ['आमलकम्', 'आमलक', 'नपुंसकलिङ्गम्', 'Indian gooseberry (āmla)', 'आमलकम् आयुर्वेदे श्रेष्ठं फलम्।', 'Āmla is a foremost fruit in Āyurveda.'],
      ['खर्जूरम्', 'खर्जूर', 'नपुंसकलिङ्गम्', 'date (fruit)', 'खर्जूरं मधुरं बलकरं च।', 'Dates are sweet and strength-giving.'],
      ['निम्बूकम्', 'निम्बूक', 'नपुंसकलिङ्गम्', 'lemon; lime', 'निम्बूकस्य रसः अम्लः भवति।', 'Lime juice is sour.'],
      ['कपित्थम्', 'कपित्थ', 'नपुंसकलिङ्गम्', 'wood-apple', 'कपित्थफलं सुगन्धयुक्तं भवति।', 'The wood-apple fruit is fragrant.'],
      ['उदुम्बरम्', 'उदुम्बर', 'नपुंसकलिङ्गम्', 'fig; cluster fig', 'उदुम्बरवृक्षे बहूनि फलानि सन्ति।', 'There are many fruits on the fig tree.'],
      ['बदरम्', 'बदर', 'नपुंसकलिङ्गम्', 'jujube; ber fruit', 'बदरफलं वने सुलभं वर्तते।', 'Jujube fruit is easily found in the forest.'],
    ],
  },
  {
    id: 'vegetables',
    title: 'Vegetables, Grains & Groceries',
    sanskritTitle: 'शाकानि धान्यानि च',
    group: 'everyday',
    description: 'Everyday vegetables, pulses, spices, dairy, and classical grains attested in Vedic & Upaniṣadic texts.',
    words: [
      ['शाकम्', 'शाक', 'नपुंसकलिङ्गम्', 'vegetable; leafy greens', 'माता आपणतः ताजानि शाकानि आनयति।', 'Mother brings fresh vegetables from the market.'],
      ['आलुकम्', 'आलुक', 'नपुंसकलिङ्गम्', 'potato', 'आलुकं पाकशालायां सर्वत्र प्रयुज्यते।', 'Potato is used everywhere in the kitchen.'],
      ['पलाण्डुः', 'पलाण्डु', 'पुंलिङ्गम्', 'onion', 'पलाण्डुः भोजनाय गन्धं ददाति।', 'Onion gives aroma to the meal.'],
      ['वार्ताकम्', 'वार्ताक', 'नपुंसकलिङ्गम्', 'eggplant; brinjal', 'उद्याने नीलानि वार्ताकानि वर्तन्ते।', 'There are purple eggplants in the garden.'],
      ['रक्ताङ्गम्', 'रक्ताङ्ग', 'नपुंसकलिङ्गम्', 'tomato', 'रक्ताङ्गं वर्णतः रक्तं रसतः अम्लम्।', 'The tomato is red in colour and sour in taste.'],
      ['गृञ्जनम्', 'गृञ्जन', 'नपुंसकलिङ्गम्', 'carrot', 'गृञ्जनं नेत्रस्वास्थ्याय उत्तमम्।', 'Carrot is excellent for eye health.'],
      ['कारवेल्लम्', 'कारवेल्ल', 'नपुंसकलिङ्गम्', 'bitter gourd', 'कारवेल्लं तिक्तं परं पथ्यम्।', 'Bitter gourd is bitter yet wholesome.'],
      ['कूष्माण्डम्', 'कूष्माण्ड', 'नपुंसकलिङ्गम्', 'pumpkin; winter melon', 'कूष्माण्डस्य शाकं स्वादु भवति।', 'Pumpkin curry is delicious.'],
      ['मूलकम्', 'मूलक', 'नपुंसकलिङ्गम्', 'radish', 'शीतकाले मूलकानि सुलभानि।', 'Radishes are plentiful in winter.'],
      ['लशुनम्', 'लशुन', 'नपुंसकलिङ्गम्', 'garlic', 'लशुनम् औषधगुणयुक्तम् अस्ति।', 'Garlic possesses medicinal qualities.'],
      ['तण्डुलः', 'तण्डुल', 'पुंलिङ्गम्', 'uncooked rice grain', 'तण्डुलैः शुद्धम् अन्नं पच्यते।', 'Cooked rice is prepared from rice grains.'],
      ['गोधूमः', 'गोधूम', 'पुंलिङ्गम्', 'wheat (also in Bṛh. & Rudram)', 'गोधूमचूर्णेन रोटिका क्रियते।', 'Flatbread is made with wheat flour.'],
      ['यवः', 'यव', 'पुंलिङ्गम्', 'barley (attested in Rudram Chamakam)', 'यवः प्राचीनं पवित्रं च धान्यम्।', 'Barley is an ancient and sacred grain.'],
      ['तिलः', 'तिल', 'पुंलिङ्गम्', 'sesame seed (attested in Śvetāśvatara)', 'तिलेषु तैलं विद्यते।', 'Oil exists within sesame seeds.'],
      ['मुद्गः', 'मुद्ग', 'पुंलिङ्गम्', 'green gram / mung bean', 'मुद्गसूपः लघुः बलदश्च।', 'Mung soup is light and nourishing.'],
      ['माषः', 'माष', 'पुंलिङ्गम्', 'black gram / urad bean', 'माषाः चणकाश्च धान्येषु गणिताः।', 'Black gram and chickpeas are counted among grains.'],
      ['मरीचम्', 'मरीच', 'नपुंसकलिङ्गम्', 'black pepper; chili', 'मरीचं भोजनं तीक्ष्णं करोति।', 'Pepper makes food spicy.'],
      ['हरिद्रा', 'हरिद्रा', 'स्त्रीलिङ्गम्', 'turmeric', 'हरिद्रा वर्णेन पीता रोगनाशिनी च।', 'Turmeric is yellow in colour and healing.'],
      ['आर्द्रकम्', 'आर्द्रक', 'नपुंसकलिङ्गम्', 'fresh ginger', 'आर्द्रकं पाचनाय हितकरम्।', 'Ginger is good for digestion.'],
      ['लवणम्', 'लवण', 'नपुंसकलिङ्गम्', 'salt', 'लवणं विना भोजनं न रोचते।', 'Without salt food is not appetizing.'],
      ['अन्नम्', 'अन्न', 'नपुंसकलिङ्गम्', 'food; nourishment (Upaniṣadic key term)', 'अन्नाद्भवन्ति भूतानि।', 'From food all beings come into existence. (Gītā 3.14)'],
      ['क्षीरम्', 'क्षीर', 'नपुंसकलिङ्गम्', 'milk (attested in Śvetāśvatara)', 'क्षीरात् दधि नवनीतं च जायते।', 'Curd and butter arise from milk.'],
      ['घृतम्', 'घृत', 'नपुंसकलिङ्गम्', 'clarified butter; ghee', 'घृतम् आयुषे बलवर्धनाय च।', 'Ghee is for longevity and strength.'],
      ['मधु', 'मधु', 'नपुंसकलिङ्गम्', 'honey; sweet nectar', 'पुष्पेभ्यः भ्रमराः मधु सङ्ग्रहन्ति।', 'Bees gather honey from flowers.'],
    ],
  },
  {
    id: 'colors',
    title: 'Colors & Shades',
    sanskritTitle: 'वर्णाः',
    group: 'everyday',
    description: 'Everyday and classical color adjectives—including shades attested in the Gītā, Upaniṣads, and Rudram.',
    words: [
      ['श्वेतः', 'श्वेत', 'पुंलिङ्गम् (विशेषणम्)', 'white; pure white', 'हंसः श्वेतः भवति।', 'The swan is white.'],
      ['शुक्लः', 'शुक्ल', 'पुंलिङ्गम् (विशेषणम्)', 'bright white; light (Gītā 8.26, Chāndogya)', 'शुक्लं वस्त्रं स्वच्छं दृश्यते।', 'The white garment looks clean.'],
      ['कृष्णः', 'कृष्ण', 'पुंलिङ्गम् (विशेषणम्)', 'black; dark blue', 'काकः कृष्णः भवति।', 'The crow is black.'],
      ['श्यामः', 'श्याम', 'पुंलिङ्गम् (विशेषणम्)', 'dark; deep blue-black (Chāndogya, Chamakam)', 'वर्षाकाले मेघः श्यामः दृश्यते।', 'In the rainy season the cloud appears dark.'],
      ['रक्तः', 'रक्त', 'पुंलिङ्गम् (विशेषणम्)', 'red; crimson', 'कमलं रक्तं श्वेतं वा भवति।', 'A lotus is red or white.'],
      ['लोहितः', 'लोहित', 'पुंलिङ्गम् (विशेषणम्)', 'red; copper-red (Bṛhadāraṇyaka, Chāndogya)', 'प्रभाते सूर्यः लोहितः भाति।', 'At dawn the sun shines copper-red.'],
      ['अरुणः', 'अरुण', 'पुंलिङ्गम् (विशेषणम्)', 'rosy dawn-red; ruddy (Rudram Namakam)', 'उषःकाले गगनम् अरुणं भवति।', 'At dawn the sky turns rosy-red.'],
      ['नीलः', 'नील', 'पुंलिङ्गम् (विशेषणम्)', 'blue; deep indigo', 'आकाशः नीलः दृश्यते।', 'The sky looks blue.'],
      ['पीतः', 'पीत', 'पुंलिङ्गम् (विशेषणम्)', 'yellow; golden', 'कनकं पीतं भवति।', 'Gold is yellow.'],
      ['हरितः', 'हरित', 'पुंलिङ्गम् (विशेषणम्)', 'green (Śvetāśvatara)', 'वृक्षस्य पत्राणि हरितानि सन्ति।', 'The leaves of the tree are green.'],
      ['पाटलः', 'पाटल', 'पुंलिङ्गम् (विशेषणम्)', 'pink; pale rose', 'पाटलपुष्पम् अतीव सुन्दरम्।', 'The pink flower is very beautiful.'],
      ['कपिशः', 'कपिश', 'पुंलिङ्गम् (विशेषणम्)', 'brown; tawny', 'मृगस्य वर्णः कपिशः अस्ति।', 'The deer is tawny brown.'],
      ['बभ्रुः', 'बभ्रु', 'पुंलिङ्गम् (विशेषणम्)', 'reddish-brown; tawny (Rudram)', 'बभ्रुवर्णः गौः गोष्ठे चरति।', 'The reddish-brown cow grazes in the pasture.'],
      ['धूम्रः', 'धूम्र', 'पुंलिङ्गम् (विशेषणम्)', 'grey; smoke-colored', 'धूम्रः मेघः आकाशे चरति।', 'A grey cloud moves in the sky.'],
      ['काषायः', 'काषाय', 'पुंलिङ्गम् (विशेषणम्)', 'ochre; saffron-brown', 'संन्यासिनः काषायं वस्त्रं धरन्ति।', 'Renunciates wear ochre robes.'],
    ],
  },
  {
    id: 'daily_items',
    title: 'Daily Use Items & Home',
    sanskritTitle: 'दैनन्दिनवस्तूनि गृहं च',
    group: 'everyday',
    description: 'Essential daily-use objects, study tools, garments, vessels, and parts of the home.',
    words: [
      ['गृहम्', 'गृह', 'नपुंसकलिङ्गम्', 'house; home', 'मम गृहं स्वच्छं शान्तं च अस्ति।', 'My home is clean and peaceful.'],
      ['पाकशाला', 'पाकशाला', 'स्त्रीलिङ्गम्', 'kitchen', 'पाकशालायां भोजनं पच्यते।', 'Food is cooked in the kitchen.'],
      ['द्वारम्', 'द्वार', 'नपुंसकलिङ्गम्', 'door; gate; entrance', 'अतिथेः आगमने द्वारम् उद्घाटय।', 'Open the door when the guest arrives.'],
      ['वातायनम्', 'वातायन', 'नपुंसकलिङ्गम्', 'window', 'वातायनात् शीतलः वायुः आगच्छति।', 'Cool air comes in through the window.'],
      ['आसन्दः', 'आसन्द', 'पुंलिङ्गम्', 'chair; seat', 'अध्यापकः आसन्दे उपविशति।', 'The teacher sits on the chair.'],
      ['आसनम्', 'आसन', 'नपुंसकलिङ्गम्', 'seat; mat; posture (Taittirīya, Gītā)', 'शुचौ देशे स्थिरम् आसनं प्रतिष्ठाप्य।', 'Establishing a steady seat in a clean place.'],
      ['उत्पीठिका', 'उत्पीठिका', 'स्त्रीलिङ्गम्', 'table; desk', 'उत्पीठिकायां पुस्तकानि स्थितानि।', 'The books are placed on the table.'],
      ['मञ्चः', 'मञ्च', 'पुंलिङ्गम्', 'bed; cot; platform', 'रात्रौ जनः मञ्चे शेते।', 'At night a person sleeps on the bed.'],
      ['पुस्तकम्', 'पुस्तक', 'नपुंसकलिङ्गम्', 'book', 'छात्रः प्रतिदिनं पुस्तकं पठति।', 'The student reads a book every day.'],
      ['लेखनी', 'लेखनी', 'स्त्रीलिङ्गम्', 'pen; writing instrument', 'छात्रः लेखन्या पत्रं लिखति।', 'The student writes a letter with a pen.'],
      ['आवरणम्', 'आवरण', 'नपुंसकलिङ्गम्', 'envelope; cover', 'पत्रम् आवरणे स्थापयतु।', 'Please place the letter in the envelope.'],
      ['स्यूतः', 'स्यूत', 'पुंलिङ्गम्', 'bag; satchel', 'स्यूते पुस्तकानि लेखनी च सन्ति।', 'Books and a pen are in the bag.'],
      ['छत्रम्', 'छत्र', 'नपुंसकलिङ्गम्', 'umbrella; parasol', 'वृष्टिकाले छत्रम् आवश्यकम्।', 'In the rainy season an umbrella is necessary.'],
      ['उपनेत्रम्', 'उपनेत्र', 'नपुंसकलिङ्गम्', 'eyeglasses; spectacles', 'उपनेत्रेण अक्षराणि स्पष्टानि दृश्यन्ते।', 'With eyeglasses the letters look clear.'],
      ['पादत्राणम्', 'पादत्राण', 'नपुंसकलिङ्गम्', 'footwear; shoes', 'बहिः गमनात् पूर्वं पादत्राणं धारय।', 'Put on footwear before going outside.'],
      ['कङ्कतम्', 'कङ्कत', 'नपुंसकलिङ्गम्', 'comb', 'कङ्कतेन केशाः प्रसाध्यन्ते।', 'Hair is neatly arranged with a comb.'],
      ['दर्पणः', 'दर्पण', 'पुंलिङ्गम्', 'mirror', 'दर्पणे मुखं स्पष्टं दृश्यते।', 'The face is seen clearly in the mirror.'],
      ['दीपः', 'दीप', 'पुंलिङ्गम्', 'lamp; light', 'सन्ध्याकाले गृहे दीपः प्रज्वाल्यते।', 'In the evening a lamp is lit in the home.'],
      ['व्यजनम्', 'व्यजन', 'नपुंसकलिङ्गम्', 'fan', 'ग्रीष्मे व्यजनं सुखकरं भवति।', 'In summer a fan is comforting.'],
      ['ताला', 'ताला', 'स्त्रीलिङ्गम्', 'lock', 'गृहात् गमने द्वारे तालां देहि।', 'Put a lock on the door when leaving home.'],
      ['कुञ्चिका', 'कुञ्चिका', 'स्त्रीलिङ्गम्', 'key', 'कुञ्चिकया ताला उद्घाट्यते।', 'The lock is opened with a key.'],
      ['स्थालिका', 'स्थालिका', 'स्त्रीलिङ्गम्', 'plate; dining dish', 'स्थालिकायाम् अन्नं परिवेषयतु।', 'Please serve food on the plate.'],
      ['चमसः', 'चमस', 'पुंलिङ्गम्', 'spoon; ladle', 'चमसेन सूपः पीयते।', 'Soup is drunk with a spoon.'],
      ['पात्रम्', 'पात्र', 'नपुंसकलिङ्गम्', 'vessel; bowl; container', 'पात्रे शुद्धं जलं रक्ष।', 'Keep clean water in the vessel.'],
      ['घटः', 'घट', 'पुंलिङ्गम्', 'water pot; pitcher', 'मृण्मये घटे जलं शीतलं तिष्ठति।', 'Water stays cool in an earthen pot.'],
      ['वस्त्रम्', 'वस्त्र', 'नपुंसकलिङ्गम्', 'cloth; garment', 'स्वच्छं वस्त्रं धारयितव्यम्।', 'One should wear clean clothes.'],
      ['वासस्', 'वासस्', 'नपुंसकलिङ्गम्', 'garment; attire (Gītā 2.22)', 'वासांसि जीर्णानि यथा विहाय।', 'Just as one casts off worn-out garments. (Gītā 2.22)'],
      ['जलम्', 'जल', 'नपुंसकलिङ्गम्', 'water', 'तृषितः जनः शीतलं जलं पिबति।', 'A thirsty person drinks cool water.'],
    ],
  },
  {
    id: 'trees_plants',
    title: 'Trees, Flowers & Flora',
    sanskritTitle: 'वृक्षाः पुष्पाणि च',
    group: 'everyday',
    description: 'Trees, sacred plants, blossoms, and botanical terms from everyday Sanskrit and the Upaniṣads.',
    words: [
      ['वृक्षः', 'वृक्ष', 'पुंलिङ्गम्', 'tree', 'वृक्षः पथिकाय छायां ददाति।', 'The tree gives shade to the traveler.'],
      ['अश्वत्थः', 'अश्वत्थ', 'पुंलिङ्गम्', 'peepal / sacred fig tree (Gītā 10.26, Kaṭha)', 'अश्वत्थः सर्ववृक्षाणाम्।', 'Of all trees I am the Aśvattha. (Gītā 10.26)'],
      ['वटः', 'वट', 'पुंलिङ्गम्', 'banyan tree', 'वटवृक्षस्य छाया विशाला भवति।', 'The shade of the banyan tree is vast.'],
      ['वनस्पतिः', 'वनस्पति', 'पुंलिङ्गम्', 'large forest tree; lord of the woods', 'वनस्पतयः प्राणवायुं ददति।', 'Forest trees give life-giving air.'],
      ['तुलसी', 'तुलसी', 'स्त्रीलिङ्गम्', 'holy basil plant', 'तुलसीदलं पूजने प्रयुज्यते।', 'Tulasī leaves are used in worship.'],
      ['लता', 'लता', 'स्त्रीलिङ्गम्', 'creeper; vine', 'लता वृक्षम् आश्रित्य वर्धते।', 'The creeper grows leaning on the tree.'],
      ['औषधिः', 'औषधि', 'स्त्रीलिङ्गम्', 'medicinal herb; medicine', 'वने बहुविधाः औषधयः रोहन्ति।', 'Many kinds of medicinal herbs grow in the forest.'],
      ['पत्रम्', 'पत्र', 'नपुंसकलिङ्गम्', 'leaf; letter', 'पत्रं पुष्पं फलं तोयम्।', 'A leaf, a flower, a fruit, or water. (Gītā 9.26)'],
      ['पुष्पम्', 'पुष्प', 'नपुंसकलिङ्गम्', 'flower; blossom', 'प्रातःकाले पुष्पाणि विकसन्ति।', 'In the morning the flowers bloom.'],
      ['मूलम्', 'मूल', 'नपुंसकलिङ्गम्', 'root; origin; foundation', 'वृक्षस्य मूलं भूमौ गभीरं तिष्ठति।', 'The root of the tree stays deep in the earth.'],
      ['शाखा', 'शाखा', 'स्त्रीलिङ्गम्', 'branch (of a tree or Vedic recension)', 'शाखासु खगाः नीदानि रचयन्ति।', 'Birds build nests on the branches.'],
      ['बीजम्', 'बीज', 'नपुंसकलिङ्गम्', 'seed (Gītā 7.10, Chāndogya)', 'बीजं मां सर्वभूतानाम्।', 'Know Me as the eternal seed of all beings. (Gītā 7.10)'],
      ['कमलम्', 'कमल', 'नपुंसकलिङ्गम्', 'lotus', 'सरोवरे श्वेतं कमलं शोभते।', 'A white lotus shines in the pond.'],
      ['पद्मम्', 'पद्म', 'नपुंसकलिङ्गम्', 'lotus (classical symbol of purity)', 'पद्मपत्रम् इव अम्भसा न लिप्यते।', 'Untouched like a lotus leaf by water. (Gītā 5.10)'],
      ['मल्लिका', 'मल्लिका', 'स्त्रीलिङ्गम्', 'jasmine flower', 'मल्लिकायाः गन्धः मनं हरति।', 'The fragrance of jasmine delights the mind.'],
      ['वनम्', 'वन', 'नपुंसकलिङ्गम्', 'forest; grove', 'वने शान्तिः सुखं च लभ्यते।', 'Peace and tranquility are found in the forest.'],
      ['उद्यानम्', 'उद्यान', 'नपुंसकलिङ्गम्', 'garden; park', 'उद्याने बालकाः क्रीडन्ति।', 'Children play in the garden.'],
      ['क्षेत्रम्', 'क्षेत्र', 'नपुंसकलिङ्गम्', 'cultivated field; sacred domain (Gītā 13.1)', 'कृषकः क्षेत्रे बीजानि वपति।', 'The farmer sows seeds in the field.'],
    ],
  },
  {
    id: 'animals_birds',
    title: 'Animals & Birds',
    sanskritTitle: 'पशवः पक्षिणश्च',
    group: 'everyday',
    description: 'Animals and birds featured in Pañcatantra fables, Hitopadeśa, and Upaniṣadic metaphors.',
    words: [
      ['सिंहः', 'सिंह', 'पुंलिङ्गम्', 'lion', 'सिंहः वनस्य राजा उच्यते।', 'The lion is called the king of the forest.'],
      ['व्याघ्रः', 'व्याघ्र', 'पुंलिङ्गम्', 'tiger', 'व्याघ्रः अरण्ये निवसति।', 'The tiger dwells in the deep forest.'],
      ['शृगालः', 'शृगाल', 'पुंलिङ्गम्', 'jackal', 'पञ्चतन्त्रे चतुरः शृगालः प्रसिद्धः।', 'In the Pañcatantra the clever jackal is famous.'],
      ['गजः', 'गज', 'पुंलिङ्गम्', 'elephant', 'गजः मन्दं मन्दं चलति।', 'The elephant walks slowly.'],
      ['अश्वः', 'अश्व', 'पुंलिङ्गम्', 'horse', 'अश्वः वेगेन धावति।', 'The horse runs swiftly.'],
      ['धेनुः', 'धेनु', 'स्त्रीलिङ्गम्', 'cow (milk-yielding cow)', 'धेनुः मधुरं दुग्धं ददाति।', 'The cow gives sweet milk.'],
      ['वृषभः', 'वृषभ', 'पुंलिङ्गम्', 'bull; ox', 'वृषभः कृषिकर्मणि साहाय्यं करोति।', 'The bull helps in farm work.'],
      ['मृगः', 'मृग', 'पुंलिङ्गम्', 'deer; forest animal', 'आश्रमे मृगाः निर्भयाः चरन्ति।', 'In the hermitage the deer roam without fear.'],
      ['वानरः', 'वानर', 'पुंलिङ्गम्', 'monkey', 'वानरः वृक्षशाखासु कूर्दति।', 'The monkey leaps among tree branches.'],
      ['मूषकः', 'मूषक', 'पुंलिङ्गम्', 'mouse; rat', 'मूषकः स्वदन्तैः जालम् अकृन्तत्।', 'The mouse cut the net with its teeth.'],
      ['शशः', 'शश', 'पुंलिङ्गम्', 'hare; rabbit', 'शशः लघुः शीघ्रगामी च भवति।', 'The hare is small and swift.'],
      ['कूर्मः', 'कूर्म', 'पुंलिङ्गम्', 'tortoise; turtle', 'कूर्मः स्वशिरः पादान् च संहरति।', 'The tortoise withdraws its head and limbs. (Gītā 2.58)'],
      ['मत्स्यः', 'मत्स्य', 'पुंलिङ्गम्', 'fish', 'मत्स्यः स्वच्छजले तरति।', 'The fish swims in clear water.'],
      ['सर्पः', 'सर्प', 'पुंलिङ्गम्', 'serpent; snake', 'अन्धकारे रज्जुः सर्पवत् भासते।', 'In darkness a rope appears like a snake.'],
      ['हंसः', 'हंस', 'पुंलिङ्गम्', 'swan; gander (symbol of discrimination)', 'हंसः क्षीरं नीरात् पृथक् करोति।', 'The swan separates milk from water.'],
      ['गरुडः', 'गरुड', 'पुंलिङ्गम्', 'eagle; Garuḍa', 'गरुडः आकाशे उच्चैः उड्डयते।', 'The eagle flies high in the sky.'],
      ['कपोतः', 'कपोत', 'पुंलिङ्गम्', 'pigeon; dove', 'कपोताः सहैव जालम् उत्पतन्ति।', 'The pigeons fly up together with the net.'],
      ['काकः', 'काक', 'पुंलिङ्गम्', 'crow', 'काकः चतुरः पक्षी अस्ति।', 'The crow is a clever bird.'],
      ['शुकः', 'शुक', 'पुंलिङ्गम्', 'parrot', 'शुकः मधुरं वाचं वदति।', 'The parrot speaks sweet words.'],
      ['मयूरः', 'मयूर', 'पुंलिङ्गम्', 'peacock', 'मेघं दृष्ट्वा मयूरः नृत्यति।', 'Seeing the cloud, the peacock dances.'],
      ['कोकिलः', 'कोकिल', 'पुंलिङ्गम्', 'cuckoo (koel)', 'वसन्ते कोकिलः मधुरं कूजति।', 'In spring the cuckoo sings sweetly.'],
    ],
  },
  {
    id: 'family_people',
    title: 'Family, People & Roles',
    sanskritTitle: 'कुटुम्बं जनाश्च',
    group: 'everyday',
    description: 'Kinship nouns, teachers, students, and everyday roles from lessons and classical stories.',
    words: [
      ['माता', 'मातृ', 'स्त्रीलिङ्गम्', 'mother', 'माता सर्वदा पुत्रं रक्षति।', 'A mother always protects her child.'],
      ['पिता', 'पितृ', 'पुंलिङ्गम्', 'father', 'पिता कुटुम्बस्य मार्गदर्शकः अस्ति।', 'Father is the guide of the family.'],
      ['भ्राता', 'भ्रातृ', 'पुंलिङ्गम्', 'brother', 'मम भ्राता विश्वविद्यालये पठति।', 'My brother studies at the university.'],
      ['भगिनी', 'भगिनी', 'स्त्रीलिङ्गम्', 'sister', 'भगिनी प्रातः संस्कृतं पठति।', 'Sister studies Sanskrit in the morning.'],
      ['पुत्रः', 'पुत्र', 'पुंलिङ्गम्', 'son', 'पुत्रः गुरोः आज्ञां पालयति।', 'The son obeys the teacher’s instruction.'],
      ['पुत्री', 'पुत्री', 'स्त्रीलिङ्गम्', 'daughter', 'पुत्री मधुरं गीतं गायति।', 'The daughter sings a sweet song.'],
      ['मित्रम्', 'मित्र', 'नपुंसकलिङ्गम्', 'friend (always neuter in Sanskrit)', 'सन्मित्रं विपदि साहाय्यं करोति।', 'A true friend helps in times of trouble.'],
      ['सखा', 'सखि', 'पुंलिङ्गम्', 'companion; close friend', 'द्वौ सखायौ उद्याने क्रीडतः।', 'Two friends play in the garden.'],
      ['अतिथिः', 'अतिथि', 'पुंलिङ्गम्', 'guest', 'अतिथिः देवो भव।', 'Regard the guest as divine. (Taitt. 1.11)'],
      ['गुरुः', 'गुरु', 'पुंलिङ्गम्', 'teacher; revered preceptor', 'शिष्यः विनयेन गुरुं नमति।', 'The student bows respectfully to the teacher.'],
      ['आचार्यः', 'आचार्य', 'पुंलिङ्गम्', 'master teacher; preceptor', 'आचार्यः वेदान्तं बोधयति।', 'The teacher expounds Vedānta.'],
      ['शिष्यः', 'शिष्य', 'पुंलिङ्गम्', 'disciple; pupil', 'शिष्यः श्रद्धया विद्यां गृह्णाति।', 'The disciple receives knowledge with faith.'],
      ['छात्रः', 'छात्र', 'पुंलिङ्गम्', 'student', 'छात्रः समयेन विद्यालयं गच्छति।', 'The student goes to school on time.'],
      ['बालकः', 'बालक', 'पुंलिङ्गम्', 'boy; child', 'बालकः पक्वं फलं खादति।', 'The boy eats a ripe fruit.'],
      ['बालिका', 'बालिका', 'स्त्रीलिङ्गम्', 'girl', 'बालिका शुद्धं श्लोकं पठति।', 'The girl recites a clear verse.'],
      ['ऋषिः', 'ऋषि', 'पुंलिङ्गम्', 'seer; Vedic sage', 'ऋषयः मन्त्रद्रष्टारः आसन्।', 'The sages were seers of the mantras.'],
      ['मुनिः', 'मुनि', 'पुंलिङ्गम्', 'contemplative sage; ascetic', 'वृद्धः मुनिः आश्रमे न्यवसत्।', 'The elder sage dwelt in the hermitage.'],
      ['कविः', 'कवि', 'पुंलिङ्गम्', 'poet; visionary seer', 'कविः नवीनं काव्यं रचयति।', 'The poet composes a new poem.'],
      ['राजा', 'राजन्', 'पुंलिङ्गम्', 'king; ruler', 'राजा धर्मेण प्रजां पालयति।', 'The king protects the citizens with righteousness.'],
      ['नृपः', 'नृप', 'पुंलिङ्गम्', 'king; protector of people', 'नृपः विदुषः सत्कारं करोति।', 'The king honours the scholars.'],
      ['कृषकः', 'कृषक', 'पुंलिङ्गम्', 'farmer; cultivator', 'वृष्टिं दृष्ट्वा कृषकः प्रसन्नः अभवत्।', 'Seeing the rain, the farmer became glad.'],
      ['वणिक्', 'वणिज्', 'पुंलिङ्गम्', 'merchant; trader', 'वणिक् नगरं प्रति प्रस्थितवान्।', 'The merchant set out toward the city.'],
      ['पथिकः', 'पथिक', 'पुंलिङ्गम्', 'traveler; wayfarer', 'पथिकः पर्वतमार्गेण गच्छति।', 'The traveler goes by the mountain path.'],
      ['जनः', 'जन', 'पुंलिङ्गम्', 'person; people; folk', 'सज्जनाः सत्यं वदन्ति।', 'Good people speak the truth.'],
    ],
  },
  {
    id: 'nature_time',
    title: 'Nature, Sky & Time',
    sanskritTitle: 'प्रकृतिः कालश्च',
    group: 'everyday',
    description: 'Celestial bodies, natural elements, rivers, mountains, and everyday time expressions.',
    words: [
      ['सूर्यः', 'सूर्य', 'पुंलिङ्गम्', 'the Sun', 'प्रातः सूर्योदये कमलानि विकसन्ति।', 'In the morning at sunrise, lotuses bloom.'],
      ['आदित्यः', 'आदित्य', 'पुंलिङ्गम्', 'the Sun (Vedic & Upaniṣadic)', 'आदित्यानां अहं विष्णुः।', 'Among the Ādityas I am Viṣṇu. (Gītā 10.21)'],
      ['चन्द्रः', 'चन्द्र', 'पुंलिङ्गम्', 'the Moon', 'रात्रौ चन्द्रः शीतलं प्रकाशं ददाति।', 'At night the moon gives cool light.'],
      ['अग्निः', 'अग्नि', 'पुंलिङ्गम्', 'fire (Agni)', 'अग्निः अन्धकारं नाशयति।', 'Fire dispels darkness.'],
      ['वायुः', 'वायु', 'पुंलिङ्गम्', 'wind; air (Vāyu)', 'प्रातः शीतलः वायुः वहति।', 'In the morning a cool breeze blows.'],
      ['आकाशः', 'आकाश', 'पुंलिङ्गम्', 'sky; space; ether', 'आकाशे मेघाः संचरन्ति।', 'Clouds move across the sky.'],
      ['पृथिवी', 'पृथिवी', 'स्त्रीलिङ्गम्', 'the Earth', 'पृथिवी सर्वभूतानि धारयति।', 'The earth supports all beings.'],
      ['नदी', 'नदी', 'स्त्रीलिङ्गम्', 'river', 'गङ्गा पवित्रा नदी अस्ति।', 'Gaṅgā is a sacred river.'],
      ['सागरः', 'सागर', 'पुंलिङ्गम्', 'ocean; sea', 'नद्यः सागरं प्रति प्रवहन्ति।', 'Rivers flow toward the ocean.'],
      ['समुद्रः', 'समुद्र', 'पुंलिङ्गम्', 'ocean (Muṇḍaka, Gītā)', 'नद्यः स्यन्दमानाः समुद्रे अस्तं गच्छन्ति।', 'Flowing rivers merge into the ocean. (Muṇḍaka 3.2.8)'],
      ['पर्वतः', 'पर्वत', 'पुंलिङ्गम्', 'mountain', 'हिमालयः भारतस्य उत्तरे स्थितः पर्वतः।', 'The Himālaya is a mountain situated in the north of India.'],
      ['गिरिः', 'गिरि', 'पुंलिङ्गम्', 'mountain; hill (Muṇḍaka, Rudram)', 'गिरयः प्रकृतौ स्थिराः तिष्ठन्ति।', 'Mountains stand firm in nature.'],
      ['मेघः', 'मेघ', 'पुंलिङ्गम्', 'cloud (Meghadūtam)', 'मेघः जलं वहन् गगने गच्छति।', 'The cloud travels in the sky carrying water.'],
      ['वृष्टिः', 'वृष्टि', 'स्त्रीलिङ्गम्', 'rain; rainfall', 'वर्षाकाले सम्यक् वृष्टिः भवति।', 'In the monsoon season there is good rainfall.'],
      ['विद्युत्', 'विद्युत्', 'स्त्रीलिङ्गम्', 'lightning (Kena, Kaṭha)', 'मेघेषु विद्युत् सहसा स्फुरति।', 'Lightning flashes suddenly in the clouds.'],
      ['ज्योतिः', 'ज्योतिस्', 'नपुंसकलिङ्गम्', 'light; radiance; inner illumination', 'ज्योतिषामपि तज्ज्योतिः।', 'That is the light even of lights. (Gītā 13.17)'],
      ['दिनम्', 'दिन', 'नपुंसकलिङ्गम्', 'day', 'प्रतिदिनं नूतनम् उत्साहम् आनयति।', 'Each day brings fresh enthusiasm.'],
      ['रात्रिः', 'रात्रि', 'स्त्रीलिङ्गम्', 'night', 'रात्रौ आकाशे ताराः राजन्ते।', 'At night stars shine in the sky.'],
      ['प्रातः', 'प्रातः', 'अव्ययम्', 'in the morning; at dawn', 'प्रातः उत्थाय स्नानं कर्तव्यम्।', 'Rising in the morning, one should bathe.'],
      ['सायम्', 'सायम्', 'अव्ययम्', 'in the evening', 'सायं सर्वे गृहे मिलन्ति।', 'In the evening everyone meets at home.'],
      ['अद्य', 'अद्य', 'अव्ययम्', 'today', 'अद्य वयं नूतनं पाठं पठामः।', 'Today we study a new lesson.'],
      ['ह्यः', 'ह्यः', 'अव्ययम्', 'yesterday', 'ह्यः अहं ग्रामम् अगच्छम्।', 'Yesterday I went to the village.'],
      ['श्वः', 'श्वः', 'अव्ययम्', 'tomorrow', 'श्वः ते परीक्षा भविष्यति।', 'Tomorrow your examination will take place.'],
      ['कालः', 'काल', 'पुंलिङ्गम्', 'time; season', 'कालस्य कुटिला गतिः।', 'Subtle is the course of time.'],
      ['ऋतुः', 'ऋतु', 'पुंलिङ्गम्', 'season (six classical ṛtus)', 'वसन्तः ऋतूनां राजा मन्यते।', 'Spring is regarded as the king of seasons.'],
      ['संवत्सरः', 'संवत्सर', 'पुंलिङ्गम्', 'year', 'संवत्सरे षड् ऋतवः भवन्ति।', 'There are six seasons in a year.'],
    ],
  },
  {
    id: 'body_senses',
    title: 'Body, Breath & Senses',
    sanskritTitle: 'शरीरम् इन्द्रियाणि च',
    group: 'everyday',
    description: 'Parts of the body, vital breath, sense organs, and inner faculties—attested across Upaniṣads & Gītā.',
    words: [
      ['शरीरम्', 'शरीर', 'नपुंसकलिङ्गम्', 'body', 'शरीरमाद्यं खलु धर्मसाधनम्।', 'The body is indeed the primary instrument of dharma.'],
      ['शिरः', 'शिरस्', 'नपुंसकलिङ्गम्', 'head', 'नमस्कारे शिरः विनयेन नम्यते।', 'In salutation the head is bowed with humility.'],
      ['मुखम्', 'मुख', 'नपुंसकलिङ्गम्', 'face; mouth', 'प्रसन्नं मुखं शान्तं मनः सूचयति।', 'A serene face indicates a peaceful mind.'],
      ['चक्षुः', 'चक्षुस्', 'नपुंसकलिङ्गम्', 'eye; faculty of sight', 'दिव्यं ददामि ते चक्षुः।', 'I grant you a divine eye. (Gītā 11.8)'],
      ['नेत्रम्', 'नेत्र', 'नपुंसकलिङ्गम्', 'eye', 'चन्द्रसूर्यौ नेत्रे इव भासते।', 'The moon and sun shine like two eyes.'],
      ['श्रोत्रम्', 'श्रोत्र', 'नपुंसकलिङ्गम्', 'ear; faculty of hearing', 'श्रोत्रेण शुभं वचनं शृणु।', 'Listen to auspicious words with the ear.'],
      ['जिह्वा', 'जिह्वा', 'स्त्रीलिङ्गम्', 'tongue', 'जिह्वा रसं जानाति वाचं च वदति।', 'The tongue perceives taste and speaks words.'],
      ['दन्तः', 'दन्त', 'पुंलिङ्गम्', 'tooth', 'मूषकः स्वदन्तैः जालम् अकृन्तत्।', 'The mouse cut the net with its teeth.'],
      ['हस्तः', 'हस्त', 'पुंलिङ्गम्', 'hand', 'हस्ताभ्यां कर्म क्रियते।', 'Work is performed with both hands.'],
      ['पाणिः', 'पाणि', 'पुंलिङ्गम्', 'hand; palm', 'समित्पाणिः शिष्यः गुरुम् उपसन्नाः।', 'With fuel-sticks in hand the pupil approached the teacher.'],
      ['पादः', 'पाद', 'पुंलिङ्गम्', 'foot; step; quarter', 'पादाभ्यां जनः मार्गे चलति।', 'A person walks on the road with feet.'],
      ['त्वक्', 'त्वच्', 'स्त्रीलिङ्गम्', 'skin; sense of touch', 'त्वक् शीतम् उष्णं च अनुभवति।', 'The skin feels cold and heat.'],
      ['हृदयम्', 'हृदय', 'नपुंसकलिङ्गम्', 'heart; inner core', 'ईश्वरः सर्वभूतानां हृद्देशे तिष्ठति।', 'The Lord dwells in the heart of all beings. (Gītā 18.61)'],
      ['प्राणः', 'प्राण', 'पुंलिङ्गम्', 'vital breath; life-force', 'प्राणापानौ समौ कृत्वा।', 'Making the inward and outward breaths balanced. (Gītā 5.27)'],
      ['मनः', 'मनस्', 'नपुंसकलिङ्गम्', 'mind; faculty of thought', 'मन एव मनुष्याणां कारणं बन्धमोक्षयोः।', 'Mind alone is the cause of bondage and liberation.'],
      ['बुद्धिः', 'बुद्धि', 'स्त्रीलिङ्गम्', 'intellect; discernment', 'मनसस्तु परा बुद्धिः।', 'Higher than the mind is the intellect. (Gītā 3.42)'],
      ['वाक्', 'वाच्', 'स्त्रीलिङ्गम्', 'speech; voice', 'सत्यां प्रियां च वाचं वद।', 'Speak truthful and pleasing speech.'],
      ['इन्द्रियम्', 'इन्द्रिय', 'नपुंसकलिङ्गम्', 'sense organ; faculty', 'इन्द्रियाणि पराण्याहुः।', 'They say the senses are subtle and powerful. (Gītā 3.42)'],
      ['शब्दः', 'शब्द', 'पुंलिङ्गम्', 'sound; word', 'शब्दः आकाशस्य गुणः।', 'Sound is the quality of space.'],
      ['रूपम्', 'रूप', 'नपुंसकलिङ्गम्', 'form; visual appearance', 'पश्य मे पार्थ रूपाणि।', 'Behold My myriad forms, O Pārtha. (Gītā 11.5)'],
      ['रसः', 'रस', 'पुंलिङ्गम्', 'taste; essence; aesthetic flavour', 'रसोऽहमप्सु कौन्तेय।', 'I am the taste in waters, O Kaunteya. (Gītā 7.8)'],
      ['गन्धः', 'गन्ध', 'पुंलिङ्गम्', 'scent; fragrance', 'पुण्यो गन्धः पृथिव्यां च।', 'I am the pure fragrance in the earth. (Gītā 7.9)'],
    ],
  },
  {
    id: 'core_verbs',
    title: 'Core Verbs & Actions',
    sanskritTitle: 'क्रियापदानि',
    group: 'everyday',
    description: 'High-frequency Sanskrit verbs in clean present-tense citation form with dhātu roots from the curriculum & CSV.',
    words: [
      ['अस्ति', '√अस्', 'तिङन्त (अदादि · परस्मै.)', 'is; exists', 'अस्ति ब्रह्मेति चेद्वेद।', 'If one knows that Brahman exists. (Taitt. 2.6)'],
      ['भवति', '√भू', 'तिङन्त (भ्वादि · परस्मै.)', 'becomes; happens; is', 'यदा यदा हि धर्मस्य ग्लानिर्भवति।', 'Whenever there is a decline of dharma. (Gītā 4.7)'],
      ['पठति', '√पठ्', 'तिङन्त (भ्वादि · परस्मै.)', 'reads; recites; studies', 'छात्रः नित्यं संस्कृतं पठति।', 'The student reads Sanskrit every day.'],
      ['लिखति', '√लिख्', 'तिङन्त (तुदादि · परस्मै.)', 'writes; inscribes', 'बालिका शुद्धान् अक्षरान् लिखति।', 'The girl writes clear letters.'],
      ['वदति', '√वद्', 'तिङन्त (भ्वादि · परस्मै.)', 'speaks; says', 'सत्यं वद धर्मं चर।', 'Speak the truth, practice dharma. (Taitt. 1.11)'],
      ['शृणोति', '√श्रु', 'तिङन्त (स्वादि · परस्मै.)', 'listens; hears', 'शिष्यः सावधानतया पाठं शृणोति।', 'The pupil listens attentively to the lesson.'],
      ['पश्यति', '√दृश्', 'तिङन्त (भ्वादि · परस्मै.)', 'sees; beholds; perceives', 'यः पश्यति स पश्यति।', 'One who sees rightly truly sees. (Gītā 13.27)'],
      ['गच्छति', '√गम्', 'तिङन्त (भ्वादि · परस्मै.)', 'goes; moves', 'बालकः प्रातः विद्यालयं गच्छति।', 'The boy goes to school in the morning.'],
      ['आगच्छति', 'आ + √गम्', 'तिङन्त (भ्वादि · परस्मै.)', 'comes; arrives', 'गुरुः कक्षायाम् आगच्छति।', 'The teacher arrives in the classroom.'],
      ['तिष्ठति', '√स्था', 'तिङन्त (भ्वादि · परस्मै.)', 'stands; remains; abides', 'पर्वतः अचलः तिष्ठति।', 'The mountain stands unmoving.'],
      ['वसति', '√वस्', 'तिङन्त (भ्वादि · परस्मै.)', 'dwells; lives; stays', 'मुनिः शान्ते आश्रमे वसति।', 'The sage lives in a peaceful hermitage.'],
      ['करोति', '√कृ', 'तिङन्त (तनादि · परस्मै.)', 'does; makes; performs', 'सज्जनः सर्वदा परोपकारं करोति।', 'A noble person always helps others.'],
      ['ददाति', '√दा', 'तिङन्त (जुहोत्यादि · परस्मै.)', 'gives; grants', 'विद्या विनयं ददाति।', 'Learning bestows humility.'],
      ['गृह्णाति', '√ग्रह्', 'तिङन्त (क्र्यादि · परस्मै.)', 'takes; grasps; accepts', 'शिष्यः गुरोः उपदेशं गृह्णाति।', 'The student takes the teacher’s counsel.'],
      ['नयति', '√नी', 'तिङन्त (भ्वादि · परस्मै.)', 'leads; guides; carries', 'आचार्यः शिष्यं सन्मार्गे नयति।', 'The preceptor leads the pupil on the right path.'],
      ['जानाति', '√ज्ञा', 'तिङन्त (क्र्यादि · परस्मै.)', 'knows; understands', 'यः सत्यं जानाति सः मुक्तः।', 'One who knows the truth is free.'],
      ['इच्छति', '√इष्', 'तिङन्त (तुदादि · परस्मै.)', 'wishes; desires; wants', 'सर्वे जनाः शान्तिम् इच्छन्ति।', 'All people desire peace.'],
      ['खादति', '√खाद्', 'तिङन्त (भ्वादि · परस्मै.)', 'eats', 'बालकः मधुरं फलं खादति।', 'The boy eats a sweet fruit.'],
      ['पिबति', '√पा', 'तिङन्त (भ्वादि · परस्मै.)', 'drinks', 'अतिथिः शीतलं जलं पिबति।', 'The guest drinks cool water.'],
      ['क्रीडति', '√क्रीड्', 'तिङन्त (भ्वादि · परस्मै.)', 'plays; sports', 'बालकाः उद्याने आनन्देन क्रीडन्ति।', 'Children play joyfully in the garden.'],
      ['प्रणमति', 'प्र + √नम्', 'तिङन्त (भ्वादि · परस्मै.)', 'bows reverently; salutes', 'युवकः कृतज्ञतया गुरुं प्रणमति।', 'The youth bows with gratitude to the teacher.'],
      ['लभते', '√लभ्', 'तिङन्त (भ्वादि · आत्मने.)', 'obtains; attains', 'श्रद्धावान् लभते ज्ञानम्।', 'One who has faith attains wisdom. (Gītā 4.39)'],
      ['सेवते', '√सेव्', 'तिङन्त (भ्वादि · आत्मने.)', 'serves; cultivates; resorts to', 'शिष्यः गुरुं भक्त्या सेवते।', 'The disciple serves the teacher with devotion.'],
      ['उपास्ते', 'उप + √आस्', 'तिङन्त (अदादि · आत्मने.)', 'meditates upon; worships', 'मुनिः प्रातः सन्ध्याम् उपास्ते।', 'The sage meditates at dawn.'],
      ['स्मरति', '√स्मृ', 'तिङन्त (भ्वादि · परस्मै.)', 'remembers; recollects', 'अहं गुरोः वचनं सदा स्मरामि।', 'I always remember the teacher’s words.'],
      ['चिन्तयति', '√चिन्त्', 'तिङन्त (चुरादि · परस्मै.)', 'thinks; reflects; ponders', 'विद्वान् कार्यस्य परिणामं चिन्तयति।', 'A wise person ponders the outcome of an action.'],
      ['रक्षति', '√रक्ष्', 'तिङन्त (भ्वादि · परस्मै.)', 'protects; guards', 'धर्मो रक्षति रक्षितः।', 'Dharma protects the one who upholds it.'],
      ['उत्तिष्ठति', 'उद् + √स्था', 'तिङन्त (भ्वादि · परस्मै.)', 'rises; stands up; awakens', 'उत्तिष्ठत जाग्रत प्राप्य वरान्निबोधत।', 'Arise, awake, and learn from the wise! (Kaṭha 1.3.14)'],
    ],
  },
  {
    id: 'pronouns_avyayas',
    title: 'Pronouns & Indeclinables',
    sanskritTitle: 'सर्वनामानि अव्ययानि च',
    group: 'everyday',
    description: 'Essential Sanskrit pronouns, question words, and immutable particles (Avyayas) from grammar.csv & lessons.',
    words: [
      ['अहम्', 'अस्मद्', 'सुबन्त (सर्वनाम)', 'I (1st person singular)', 'अहं संस्कृतं पठामि।', 'I study Sanskrit.'],
      ['त्वम्', 'युष्मद्', 'सुबन्त (सर्वनाम)', 'you (2nd person singular)', 'त्वम् अत्र तिष्ठ।', 'You stay here.'],
      ['वयम्', 'अस्मद्', 'सुबन्त (सर्वनाम)', 'we (1st person plural)', 'वयं सर्वे मित्राणि स्मः।', 'We are all friends.'],
      ['सः', 'तद्', 'सुबन्त (सर्वनाम)', 'he; that (masculine)', 'सः मम गुरुः अस्ति।', 'He is my teacher.'],
      ['सा', 'तद्', 'सुबन्त (सर्वनाम)', 'she; that (feminine)', 'सा मधुरं गायति।', 'She sings sweetly.'],
      ['तत्', 'तद्', 'सुबन्त (सर्वनाम)', 'that (neuter)', 'तत् त्वम् असि।', 'That thou art. (Chāndogya 6.8.7)'],
      ['एषः', 'एतद्', 'सुबन्त (सर्वनाम)', 'this (masculine, near)', 'एषः मम ग्रन्थः।', 'This is my book.'],
      ['इदम्', 'इदम्', 'सुबन्त (सर्वनाम)', 'this (neuter; manifest world)', 'सर्वं खल्विदं ब्रह्म।', 'All this indeed is Brahman. (Chāndogya 3.14.1)'],
      ['यत्', 'यद्', 'सुबन्त (सर्वनाम)', 'which; whatever (relative)', 'यत्करोषि यदश्नासि।', 'Whatever you do, whatever you eat. (Gītā 9.27)'],
      ['किम्', 'किम्', 'सुबन्त (सर्वनाम)', 'what? which?', 'किं नाम तव मित्र?'],
      ['सर्वम्', 'सर्व', 'सुबन्त (सर्वनाम)', 'all; everything; whole', 'सर्वं खल्विदं ब्रह्म।', 'All this indeed is Brahman.'],
      ['एकः', 'एक', 'सुबन्त (संख्या/सर्वनाम)', 'one; alone; a certain', 'एकं सद्विप्रा बहुधा वदन्ति।', 'Truth is one; sages speak of it in many ways.'],
      ['अत्र', 'अत्र', 'अव्ययम्', 'here', 'अत्र शान्तं वातावरणम् अस्ति।', 'Here the atmosphere is peaceful.'],
      ['तत्र', 'तत्र', 'अव्ययम्', 'there', 'तत्र प्राचीनः आश्रमः आसीत्।', 'There stood an ancient hermitage.'],
      ['कुत्र', 'कुत्र', 'अव्ययम्', 'where?', 'त्वं कुत्र गच्छसि?', 'Where are you going?'],
      ['इह', 'इह', 'अव्ययम्', 'here; in this world', 'इहैव तैर्जितः सर्गः।', 'Even here is creation conquered by them. (Gītā 5.19)'],
      ['यथा', 'यथा', 'अव्ययम्', 'just as; in which manner', 'यथा राजा तथा प्रजा।', 'As the king, so the people.'],
      ['तथा', 'तथा', 'अव्ययम्', 'so; thus; likewise', 'यथा भूमिः तथा वृक्षः।', 'As the soil, so the tree.'],
      ['यदा', 'यदा', 'अव्ययम्', 'when (relative)', 'यदा मेघः वर्षति तदा मयूरः नृत्यति।', 'When the cloud rains, then the peacock dances.'],
      ['तदा', 'तदा', 'अव्ययम्', 'then (correlative)', 'यदा मनः संयम्यते तदा शान्तिः जायते।', 'When the mind is steadied, then peace arises.'],
      ['एव', 'एव', 'अव्ययम्', 'only; alone; indeed (emphasis)', 'सत्यमेव जयते।', 'Truth alone triumphs. (Muṇḍaka 3.1.6)'],
      ['एवम्', 'एवम्', 'अव्ययम्', 'thus; in this way', 'एवं प्रवर्तितं चक्रम्।', 'The wheel thus set in motion. (Gītā 3.16)'],
      ['च', 'च', 'अव्ययम्', 'and; also', 'विद्या विनयः च शोभेते।', 'Knowledge and humility shine together.'],
      ['तु', 'तु', 'अव्ययम्', 'but; however; on the other hand', 'मनसस्तु परा बुद्धिः।', 'But higher than the mind is the intellect.'],
      ['किन्तु', 'किन्तु', 'अव्ययम्', 'but; however', 'सः गन्तुम् ऐच्छत् किन्तु वृष्टिः अभवत्।', 'He wished to go, but it rained.'],
      ['अपि', 'अपि', 'अव्ययम्', 'also; even; (at start: question marker)', 'अपि कुशलं भवतः?', 'Is all well with you?'],
      ['इति', 'इति', 'अव्ययम्', 'thus (quotation marker)', 'सत्यं वदेति गुरुः अवदत्।', '“Speak the truth,” thus spoke the teacher.'],
      ['न', 'न', 'अव्ययम्', 'not; no', 'न हि ज्ञानेन सदृशं पवित्रमिह विद्यते।', 'Nothing here is as purifying as wisdom. (Gītā 4.38)'],
      ['मा', 'मा(ङ्)', 'अव्ययम्', 'do not (prohibitive)', 'मा शुचः।', 'Do not grieve. (Gītā 18.66)'],
      ['सदा', 'सदा', 'अव्ययम्', 'always; ever', 'सदा सत्यं वदतु।', 'Always speak the truth.'],
    ],
  },

  // -------------------- CLASSICAL TEXTS & LITERATURE --------------------
  {
    id: 'gita_dharma',
    title: 'Bhagavad Gītā & Dharma',
    sanskritTitle: 'भगवद्गीता धर्मश्च',
    group: 'classical',
    description: 'Core philosophical, ethical, and psychological vocabulary from the Bhagavad Gītā—grounded in grammar.csv.',
    words: [
      ['धर्मः', 'धर्म', 'पुंलिङ्गम्', 'righteousness; duty; cosmic order', 'धर्मक्षेत्रे कुरुक्षेत्रे समवेता युयुत्सवः।', 'Assembled on the sacred field of dharma, Kurukṣetra. (Gītā 1.1)'],
      ['कर्म', 'कर्मन्', 'नपुंसकलिङ्गम्', 'action; work; deed', 'योगः कर्मसु कौशलम्।', 'Yoga is skill in action. (Gītā 2.50)'],
      ['योगः', 'योग', 'पुंलिङ्गम्', 'yoga; union; equanimity', 'समत्वं योग उच्यते।', 'Evenness of mind is called yoga. (Gītā 2.48)'],
      ['भक्तिः', 'भक्ति', 'स्त्रीलिङ्गम्', 'devotion; loving dedication', 'भक्त्या मामभिजानाति यावान्यश्चास्मि तत्त्वतः।', 'Through devotion one knows Me as I truly am. (Gītā 18.55)'],
      ['श्रद्धा', 'श्रद्धा', 'स्त्रीलिङ्गम्', 'faith; deep trust', 'श्रद्धावान् लभते ज्ञानम्।', 'The person of faith attains wisdom. (Gītā 4.39)'],
      ['गुणः', 'गुण', 'पुंलिङ्गम्', 'quality; strand of nature (Sattva/Rajas/Tamas)', 'सत्त्वं रजस्तम इति गुणाः प्रकृतिसम्भवाः।', 'Sattva, Rajas, and Tamas are the guṇas born of Prakṛti. (Gītā 14.5)'],
      ['सत्त्वम्', 'सत्त्व', 'नपुंसकलिङ्गम्', 'purity; clarity; harmony', 'सत्त्वात्संजायते ज्ञानम्।', 'From sattva arises knowledge. (Gītā 14.17)'],
      ['रजः', 'रजस्', 'नपुंसकलिङ्गम्', 'activity; passion; restlessness', 'रजो रागात्मकं विद्धि।', 'Know rajas to be of the nature of passion. (Gītā 14.7)'],
      ['तमः', 'तमस्', 'नपुंसकलिङ्गम्', 'inertia; darkness; delusion', 'तमस्त्वज्ञानजं विद्धि।', 'Know tamas to be born of ignorance. (Gītā 14.8)'],
      ['त्यागः', 'त्याग', 'पुंलिङ्गम्', 'renunciation of the fruits of action', 'त्यागाच्छान्तिरनन्तरम्।', 'From renunciation follows peace immediately. (Gītā 12.12)'],
      ['संन्यासः', 'संन्यास', 'पुंलिङ्गम्', 'renunciation; complete offering', 'काम्यानां कर्मणां न्यासं संन्यासं कवयो विदुः।', 'The wise know sannyāsa as laying down desire-driven acts. (Gītā 18.2)'],
      ['यज्ञः', 'यज्ञ', 'पुंलिङ्गम्', 'sacrifice; sacred offering', 'यज्ञार्थात्कर्मणोऽन्यत्र लोकोऽयं कर्मबन्धनः।', 'Save action done as offering, this world is bound by action. (Gītā 3.9)'],
      ['तपः', 'तपस्', 'नपुंसकलिङ्गम्', 'austerity; disciplined spiritual heat', 'तपःस्वाध्यायनिरतः।', 'Devoted to disciplined practice and self-study.'],
      ['दानम्', 'दान', 'नपुंसकलिङ्गम्', 'charity; generous giving', 'दातव्यमिति यद्दानं दीयतेऽनुपकारिणे।', 'A gift given simply because it ought to be given. (Gītā 17.20)'],
      ['क्षमा', 'क्षमा', 'स्त्रीलिङ्गम्', 'forbearance; forgiveness; patience', 'अहिंसा सत्यमक्रोधस्त्यागः शान्तिरपैशुनम्।', 'Non-violence, truth, freedom from anger, renunciation, peace, and forbearance. (Gītā 16.2)'],
      ['धृतिः', 'धृति', 'स्त्रीलिङ्गम्', 'steadfastness; firmness of resolve', 'धृत्या यया धारयते मनःप्राणेन्द्रियक्रियाः।', 'That steadiness by which one holds mind, breath, and senses. (Gītā 18.33)'],
      ['शान्तिः', 'शान्ति', 'स्त्रीलिङ्गम्', 'peace; inner tranquility', 'अशान्तस्य कुतः सुखम्।', 'How can there be happiness for one without peace? (Gītā 2.66)'],
      ['प्रसादः', 'प्रसाद', 'पुंलिङ्गम्', 'clarity of mind; grace; serenity', 'प्रसादे सर्वदुःखानां हानिरस्योपजायते।', 'In serenity, the cessation of all sorrow arises. (Gītā 2.65)'],
      ['समत्वम्', 'समत्व', 'नपुंसकलिङ्गम्', 'equanimity; even-mindedness', 'सिद्ध्यसिद्ध्योः समो भूत्वा समत्वं योग उच्यते।', 'Remaining even in success and failure is called yoga. (Gītā 2.48)'],
      ['कौशलम्', 'कौशल', 'नपुंसकलिङ्गम्', 'skill; dexterity; excellence', 'योगः कर्मसु कौशलम्।', 'Yoga is skill in action. (Gītā 2.50)'],
      ['मोक्षः', 'मोक्ष', 'पुंलिङ्गम्', 'liberation; spiritual freedom', 'जन्ममृत्युजरादुःखैर्विमुक्तोऽमृतमश्नुते।', 'Freed from birth, death, and old age, one attains immortality. (Gītā 14.20)'],
      ['निष्ठा', 'निष्ठा', 'स्त्रीलिङ्गम्', 'steadfast commitment; grounded path', 'लोकेऽस्मिन्द्विविधा निष्ठा पुरा प्रोक्ता मया।', 'Twofold steadfastness in this world was taught by Me of old. (Gītā 3.3)'],
      ['वैराग्यम्', 'वैराग्य', 'नपुंसकलिङ्गम्', 'dispassion; non-attachment', 'अभ्यासेन तु कौन्तेय वैराग्येण च गृह्यते।', 'Through practice and dispassion the mind is steadied. (Gītā 6.35)'],
      ['अभ्यासः', 'अभ्यास', 'पुंलिङ्गम्', 'steady practice; repeated cultivation', 'अभ्यासयोगयुक्तेन चेतसा नान्यगामिना।', 'With a mind steadied by the yoga of practice. (Gītā 8.8)'],
      ['सङ्गः', 'सङ्ग', 'पुंलिङ्गम्', 'attachment; clinging association', 'सङ्गात्संजायते कामः।', 'From attachment arises craving. (Gītā 2.62)'],
      ['मोहः', 'मोह', 'पुंलिङ्गम्', 'delusion; confusion of judgment', 'नष्टो मोहः स्मृतिर्लब्धा।', 'My delusion is destroyed; memory has been regained. (Gītā 18.73)'],
      ['क्रोधः', 'क्रोध', 'पुंलिङ्गम्', 'anger; wrath', 'क्रोधाद्भवति संमोहः।', 'From anger arises bewilderment. (Gītā 2.63)'],
      ['कामः', 'काम', 'पुंलिङ्गम्', 'desire; longing', 'काम एष क्रोध एष रजोगुणसमुद्भवः।', 'It is desire, it is anger, born of the rajas quality. (Gītā 3.37)'],
      ['द्वन्द्वः', 'द्वन्द्व', 'पुंलिङ्गम्', 'pair of opposites (pleasure/pain, heat/cold)', 'सुखदुःखे समे कृत्वा लाभालाभौ जयाजयौ।', 'Treating pleasure and pain, gain and loss, victory and defeat alike. (Gītā 2.38)'],
      ['ईश्वरः', 'ईश्वर', 'पुंलिङ्गम्', 'the Lord; supreme ruler', 'ईश्वरः सर्वभूतानां हृद्देशेऽर्जुन तिष्ठति।', 'The Lord dwells in the heart of all beings. (Gītā 18.61)'],
      ['प्रकृतिः', 'प्रकृति', 'स्त्रीलिङ्गम्', 'nature; creative material matrix', 'प्रकृतेः क्रियमाणानि गुणैः कर्माणि सर्वशः।', 'All actions are performed by the guṇas of Prakṛti. (Gītā 3.27)'],
      ['पुरुषः', 'पुरुष', 'पुंलिङ्गम्', 'the indwelling conscious Self; Person', 'पुरुषः स परः पार्थ भक्त्या लभ्यस्त्वनन्यया।', 'That supreme Person, O Pārtha, is attained by undivided devotion. (Gītā 8.22)'],
      ['शरणम्', 'शरण', 'नपुंसकलिङ्गम्', 'refuge; shelter', 'सर्वधर्मान्परित्यज्य मामेकं शरणं व्रज।', 'Relinquishing all dharmas, take refuge in Me alone. (Gītā 18.66)'],
      ['महात्मा', 'महात्मन्', 'पुंलिङ्गम्', 'great-souled one; noble sage', 'वासुदेवः सर्वमिति स महात्मा सुदुर्लभः।', 'Such a great soul who knows “all is Vāsudeva” is rare indeed. (Gītā 7.19)'],
      ['तुष्टः', '√तुष्', 'कृदन्त (क्त)', 'contented; satisfied', 'संतुष्टः सततं योगी।', 'The yogin who is ever contented. (Gītā 12.14)'],
      ['युक्तः', '√युज्', 'कृदन्त (क्त)', 'harmonized; integrated in yoga', 'युक्तः कर्मफलं त्यक्त्वा शान्तिमाप्नोति नैष्ठिकीम्।', 'Integrated in yoga, relinquishing fruit, one attains lasting peace. (Gītā 5.12)'],
      ['श्रेयः', 'श्रेयस्', 'नपुंसकलिङ्गम्', 'the supreme good; highest well-being', 'अन्यच्छ्रेयोऽन्यदुतैव प्रेयः।', 'One thing is the good (śreyas), quite another the merely pleasant. (Kaṭha 1.2.1)'],
      ['ध्रुवम्', 'ध्रुव', 'नपुंसकलिङ्गम् (विशेषणम्)', 'certain; steadfast; eternal', 'जातस्य हि ध्रुवो मृत्युः।', 'For to one who is born, death is certain. (Gītā 2.27)'],
      ['भजन्ते', '√भज्', 'तिङन्त (भ्वादि · आत्मने.)', 'worship; adore; devote oneself', 'ये यथा मां प्रपद्यन्ते तांस्तथैव भजाम्यहम्।', 'In whatever way people approach Me, so do I receive them. (Gītā 4.11)'],
      ['अश्नुते', '√अश्', 'तिङन्त (अश्नुते · आत्मने.)', 'attains; enjoys; reaches', 'ब्रह्मसंस्पर्शमत्यन्तं सुखमश्नुते।', 'Attains boundless joy in contact with Brahman. (Gītā 6.28)'],
    ],
  },
  {
    id: 'upanishad_vedanta',
    title: 'Upaniṣads & Advaita Vedānta',
    sanskritTitle: 'उपनिषदः वेदान्तश्च',
    group: 'classical',
    description: 'Essential philosophical terminology from the Principal Upaniṣads and Aṣṭāvakra Gītā—linked to grammar.csv.',
    words: [
      ['ब्रह्म', 'ब्रह्मन्', 'नपुंसकलिङ्गम्', 'Brahman; the Absolute Reality', 'अहं ब्रह्मास्मि।', 'I am Brahman. (Bṛhadāraṇyaka 1.4.10)'],
      ['आत्मा', 'आत्मन्', 'पुंलिङ्गम्', 'the Self; innermost consciousness', 'अयमात्मा ब्रह्म।', 'This Self is Brahman. (Māṇḍūkya 2)'],
      ['ईशः', 'ईश', 'पुंलिङ्गम्', 'the Lord; supreme controller', 'ईशा वास्यमिदं सर्वम्।', 'All this is pervaded by the Lord. (Īśa 1)'],
      ['जगत्', 'जगत्', 'नपुंसकलिङ्गम्', 'the moving world; universe', 'ब्रह्म सत्यं जगन्मिथ्या।', 'Brahman is real; the changing world is an appearance.'],
      ['अमृतम्', 'अमृत', 'नपुंसकलिङ्गम्', 'immortality; deathless nectar', 'असतो मा सद्गमय, मृत्योर्मामृतं गमय।', 'Lead me from the unreal to the real, from death to immortality. (Bṛh. 1.3.28)'],
      ['सत्यम्', 'सत्य', 'नपुंसकलिङ्गम्', 'truth; the real', 'सत्यं ज्ञानमनन्तं ब्रह्म।', 'Brahman is truth, knowledge, infinite. (Taitt. 2.1)'],
      ['ज्ञानम्', 'ज्ञान', 'नपुंसकलिङ्गम्', 'knowledge; direct realization', 'न हि ज्ञानेन सदृशं पवित्रमिह विद्यते।', 'Nothing here is as purifying as knowledge. (Gītā 4.38)'],
      ['विज्ञानम्', 'विज्ञान', 'नपुंसकलिङ्गम्', 'discriminative knowledge; direct insight', 'विज्ञानं ब्रह्म चेद्वेद।', 'If one knows Brahman as discriminative consciousness. (Taitt. 2.5)'],
      ['विद्या', 'विद्या', 'स्त्रीलिङ्गम्', 'spiritual knowledge; learning', 'विद्यया विन्दतेऽमृतम्।', 'Through knowledge one attains immortality. (Kena 2.4)'],
      ['अविद्या', 'अविद्या', 'स्त्रीलिङ्गम्', 'ignorance; spiritual nescience', 'अविद्यया मृत्युं तीर्त्वा विद्ययामृतमश्नुते।', 'Crossing beyond death through action, one attains immortality through wisdom. (Īśa 11)'],
      ['प्रज्ञा', 'प्रज्ञा', 'स्त्रीलिङ्गम्', 'awakened wisdom; pure intelligence', 'प्रज्ञानं ब्रह्म।', 'Consciousness (Prajñāna) is Brahman. (Aitareya 3.1.3)'],
      ['आनन्दः', 'आनन्द', 'पुंलिङ्गम्', 'bliss; unconditioned joy', 'आनन्दो ब्रह्मेति व्यजानात्।', 'He realized that Brahman is bliss. (Taitt. 3.6)'],
      ['तुरीयम्', 'तुरीय', 'नपुंसकलिङ्गम्', 'the Fourth (transcendental awareness)', 'शान्तं शिवमद्वैतं चतुर्थं मन्यन्ते।', 'Peaceful, auspicious, non-dual—that is known as the Fourth. (Māṇḍūkya 7)'],
      ['माया', 'माया', 'स्त्रीलिङ्गम्', 'cosmic creative illusion / appearance', 'मायामात्रमिदं द्वैतमद्वैतं परमार्थतः।', 'This duality is mere appearance; non-duality is ultimate truth. (Kārikā 1.17)'],
      ['साक्षी', 'साक्षिन्', 'पुंलिङ्गम्', 'silent witness consciousness', 'साक्षी चेता केवलो निर्गुणश्च।', 'The witness, pure awareness, alone and free of qualities. (Śvetāśvatara 6.11)'],
      ['नित्यम्', 'नित्य', 'नपुंसकलिङ्गम् (विशेषणम्)', 'eternal; ever-abiding', 'नित्यो नित्यानां चेतनश्चेतनानाम्।', 'The Eternal among the eternal, the Conscious among the conscious. (Kaṭha 2.2.13)'],
      ['शाश्वतम्', 'शाश्वत', 'नपुंसकलिङ्गम् (विशेषणम्)', 'perpetual; everlasting', 'न हन्यते हन्यमाने शरीरे।'],
      ['परमम्', 'परम', 'नपुंसकलिङ्गम् (विशेषणम्)', 'supreme; highest; ultimate', 'तद्विष्णोः परमं पदम्।', 'That supreme abode of Viṣṇu. (Kaṭha 1.3.9)'],
      ['अक्षरम्', 'अक्षर', 'नपुंसकलिङ्गम्', 'the Imperishable; syllable', 'ओमित्येकाक्षरं ब्रह्म।', 'Om is the one imperishable Brahman. (Gītā 8.13)'],
      ['विद्वान्', 'विद्वस्', 'पुंलिङ्गम्', 'the wise knower; illumined sage', 'विद्वान् सर्वत्र पूज्यते।', 'The wise person is honoured everywhere.'],
      ['मुक्तिः', 'मुक्ति', 'स्त्रीलिङ्गम्', 'liberation; release from bondage', 'विवेकादेव मुक्तिः स्यात्।', 'Liberation comes through discrimination alone.'],
      ['बन्धः', 'बन्ध', 'पुंलिङ्गम्', 'bondage; attachment', 'मन एव मनुष्याणां कारणं बन्धमोक्षयोः।', 'Mind alone is the cause of bondage and liberation.'],
      ['विवेकः', 'विवेक', 'पुंलिङ्गम्', 'discrimination between the real and unreal', 'नित्यानित्यवस्तुविवेकः साधनचतुष्टये प्रथमः।', 'Discrimination between eternal and ephemeral is the first qualification.'],
      ['तत्त्वम्', 'तत्त्व', 'नपुंसकलिङ्गम्', 'essential reality; true nature', 'ततो मां तत्त्वतो ज्ञात्वा।', 'Then knowing Me in truth. (Gītā 18.55)'],
      ['स्वभावः', 'स्वभाव', 'पुंलिङ्गम्', 'innate nature; essential being', 'स्वभावजेन कौन्तेय निबद्धः स्वेन कर्मणा।', 'Bound by your own action born of innate nature. (Gītā 18.60)'],
      ['भूतम्', 'भूत', 'नपुंसकलिङ्गम्', 'being; creature; element', 'यस्तु सर्वाणि भूतान्यात्मन्येवानुपश्यति।', 'Who sees all beings in the Self alone. (Īśa 6)'],
      ['चेतस्', 'चेतस्', 'नपुंसकलिङ्गम्', 'consciousness; mind-heart', 'चेतसा सर्वकर्माणि मयि संन्यस्य।', 'Offering all actions into Me with the mind. (Gītā 18.57)'],
      ['तेजः', 'तेजस्', 'नपुंसकलिङ्गम्', 'radiance; spiritual splendour', 'सह नाववतु, तेजस्वि नावधीतमस्तु।', 'May our study be full of radiance! (Taitt. Śānti)'],
      ['मृत्युः', 'मृत्यु', 'पुंलिङ्गम्', 'death; Lord Yama (Kaṭha)', 'मृत्योर्मामृतं गमय।', 'Lead me from death to immortality.'],
      ['एकत्वम्', 'एकत्व', 'नपुंसकलिङ्गम्', 'oneness; non-dual unity', 'तत्र को मोहः कः शोक एकत्वमनुपश्यतः।', 'What delusion, what sorrow for one who sees oneness? (Īśa 7)'],
      ['अद्वैतम्', 'अद्वैत', 'नपुंसकलिङ्गम्', 'non-duality', 'शान्तं शिवमद्वैतं चतुर्थं मन्यन्ते।', 'Peaceful, auspicious, non-dual is the Fourth. (Māṇḍūkya 7)'],
      ['वेद', '√विद्', 'तिङन्त (लट्-वत्)', 'knows; directly realizes', 'वेदाहमेतं पुरुषं महान्तम्।', 'I know this great Person. (Śvetāśvatara 3.8)'],
      ['अत्येति', 'अति + √इ', 'तिङन्त (अदादि)', 'transcends; goes beyond', 'तमेव विदित्वातिमृत्युमेति।', 'Knowing Him alone one goes beyond death. (Śvetāśvatara 3.8)'],
      ['प्रेत्य', 'प्र + √इ', 'कृदन्त अव्यय (ल्यप्)', 'having departed; after death', 'प्रेत्यास्माल्लोकादमृता भवन्ति।', 'Having departed from this world they become immortal. (Kena 2.5)'],
      ['उपेत्य', 'उप + √इ', 'कृदन्त अव्यय (ल्यप्)', 'having approached / attained', 'मामुपेत्य पुनर्जन्म दुःखालयमशाश्वतम् नाप्नुवन्ति।', 'Attaining Me, they do not return to rebirth. (Gītā 8.15)'],
    ],
  },
  {
    id: 'kavya_fables',
    title: 'Kāvya, Fables & Scholarship',
    sanskritTitle: 'काव्यं कथाश्च',
    group: 'classical',
    description: 'Clean literary, narrative, and philological terms from Pañcatantra, Hitopadeśa, Meghadūtam, and study lessons.',
    words: [
      ['आश्रमः', 'आश्रम', 'पुंलिङ्गम्', 'hermitage; forest retreat', 'वनस्य मध्ये प्राचीनः आश्रमः आसीत्।', 'In the middle of the forest stood an ancient hermitage.'],
      ['नगरम्', 'नगर', 'नपुंसकलिङ्गम्', 'city; town', 'कस्मिंश्चित् जनपदे विशालं नगरम् आसीत्।', 'In a certain region there was a great city.'],
      ['जनपदः', 'जनपद', 'पुंलिङ्गम्', 'region; inhabited country', 'तत्र सुभिक्षः जनपदः वर्तते स्म।', 'There existed a prosperous region.'],
      ['मैत्री', 'मैत्री', 'स्त्रीलिङ्गम्', 'friendship; amity', 'सत्सङ्गेन दृढा मैत्री जायते।', 'Through good company firm friendship arises.'],
      ['विनयः', 'विनय', 'पुंलिङ्गम्', 'humility; refined discipline', 'विद्या ददाति विनयम्।', 'Learning gives humility.'],
      ['धैर्यम्', 'धैर्य', 'नपुंसकलिङ्गम्', 'patience; courage; fortitude', 'संकटे अपि धैर्यं न त्यजेत्।', 'Even in crisis one should not abandon courage.'],
      ['कृतज्ञता', 'कृतज्ञता', 'स्त्रीलिङ्गम्', 'gratitude', 'सः कृतज्ञतया गुरुं प्रणनाम।', 'He bowed to the teacher with gratitude.'],
      ['साहाय्यम्', 'साहाय्य', 'नपुंसकलिङ्गम्', 'assistance; help', 'मित्राणि परस्परं साहाय्यं कुर्वन्ति।', 'Friends render help to one another.'],
      ['ग्रन्थः', 'ग्रन्थ', 'पुंलिङ्गम्', 'book; treatise; literary work', 'ग्रन्थालये प्राचीनाः ग्रन्थाः सुरक्षिताः।', 'Ancient treatises are preserved in the library.'],
      ['पाण्डुलिपिः', 'पाण्डुलिपि', 'स्त्रीलिङ्गम्', 'manuscript', 'पाण्डुलिपयः यत्नेन पठनीयाः।', 'Manuscripts should be read with care.'],
      ['पाठभेदः', 'पाठभेद', 'पुंलिङ्गम्', 'variant reading in a text', 'संस्करणेषु क्वचित् पाठभेदाः दृश्यन्ते।', 'Variant readings sometimes appear in editions.'],
      ['पदच्छेदः', 'पदच्छेद', 'पुंलिङ्गम्', 'word division (Padapāṭha)', 'पदच्छेदेन श्लोकस्य अर्थः स्पष्टः भवति।', 'By word division the meaning of a verse becomes clear.'],
      ['प्रमाणम्', 'प्रमाण', 'नपुंसकलिङ्गम्', 'valid evidence; means of knowledge', 'प्रत्यक्षम् अनुमानं शब्दश्च प्रमाणानि।', 'Perception, inference, and verbal testimony are valid proofs.'],
      ['अनुमानम्', 'अनुमान', 'नपुंसकलिङ्गम्', 'inference; logical deduction', 'धूमात् अग्नेः अनुमानं क्रियते।', 'Fire is inferred from smoke.'],
      ['विचारः', 'विचार', 'पुंलिङ्गम्', 'reflection; inquiry; deliberation', 'सद्विचारेण सत्यं लभ्यते।', 'Through right inquiry truth is attained.'],
      ['संवादः', 'संवाद', 'पुंलिङ्गम्', 'dialogue; conversation', 'गुरुशिष्ययोः संवादः ज्ञानप्रदः।', 'The dialogue of teacher and student bestows wisdom.'],
      ['सन्देशः', 'सन्देश', 'पुंलिङ्गम्', 'message; tidings (Meghadūtam)', 'यक्षः मेघेन प्रियां प्रति सन्देशं प्रेषयति।', 'The Yakṣa sends a message to his beloved by the cloud.'],
      ['दूतः', 'दूत', 'पुंलिङ्गम्', 'messenger; envoy', 'मेघः अत्र प्रेमदूतः इव कल्पितः।', 'Here the cloud is imagined as a messenger of love.'],
      ['काव्यम्', 'काव्य', 'नपुंसकलिङ्गम्', 'poetry; literary masterpiece', 'काव्यं यशसेऽर्थकृते व्यवहारविदे।', 'Poetry brings fame, wealth, and worldly insight.'],
      ['कथा', 'कथा', 'स्त्रीलिङ्गम्', 'story; fable; narrative', 'हितोपदेशे नीतिगर्भाः कथाः सन्ति।', 'In Hitopadeśa there are stories rich in practical wisdom.'],
      ['कीर्तिः', 'कीर्ति', 'स्त्रीलिङ्गम्', 'renown; glory', 'सत्कर्मणा लोके कीर्तिः प्रसरति।', 'Through noble deeds renown spreads in the world.'],
      ['यशः', 'यशस्', 'नपुंसकलिङ्गम्', 'fame; honour', 'यशः सर्वत्र विराजते।', 'Fame shines everywhere.'],
      ['विरहः', 'विरह', 'पुंलिङ्गम्', 'separation (classical Kāvya theme)', 'कान्ताविरहगुरुणा शापेन अस्तङ्गमितमहिमा।', 'With glory dimmed by a heavy curse of separation from his beloved. (Meghadūtam 1)'],
      ['व्याधः', 'व्याध', 'पुंलिङ्गम्', 'hunter (fable character)', 'व्याधः वने जालं प्रसारितवान्।', 'The hunter spread a net in the forest.'],
      ['वृत्तान्तः', 'वृत्तान्त', 'पुंलिङ्गम्', 'account; event; narrative report', 'सः सर्वं वृत्तान्तं गुरवे न्यवेदयत्।', 'He reported the entire account to the teacher.'],
      ['आज्ञा', 'आज्ञा', 'स्त्रीलिङ्गम्', 'command; instruction', 'गुरोः आज्ञा शिष्येण पालनीया।', 'The teacher’s instruction should be honoured by the student.'],
      ['टिप्पणी', 'टिप्पणी', 'स्त्रीलिङ्गम्', 'commentary note; gloss', 'पुस्तकस्य अन्ते उपयोगी टिप्पणी अस्ति।', 'At the end of the book there is a helpful note.'],
      ['मार्गः', 'मार्ग', 'पुंलिङ्गम्', 'path; road; way', 'सन्मार्गेण गच्छन् न स्खलति।', 'Walking on the right path one does not stumble.'],
      ['प्रसङ्गः', 'प्रसङ्ग', 'पुंलिङ्गम्', 'context; occasion', 'प्रसङ्गेन शब्दस्य अर्थः निर्णीयते।', 'The meaning of a word is determined by context.'],
      ['सौन्दर्यम्', 'सौन्दर्य', 'नपुंसकलिङ्गम्', 'beauty; elegance', 'प्रकृतेः सौन्दर्यं मनः प्रसादयति।', 'The beauty of nature gladdens the heart.'],
    ],
  },
  {
    id: 'vedic_stotras',
    title: 'Vedic Mantras & Stotras',
    sanskritTitle: 'वेदमन्त्राः स्तोत्राणि च',
    group: 'classical',
    description: 'Sacred hymns and stotra vocabulary from Śrī Rudram (Namakam & Chamakam), Taittirīya, and Viṣṇu Sahasranāma.',
    words: [
      ['नमः', 'नमस्', 'अव्ययम्', 'salutation; reverent homage', 'नमः शिवाय।', 'Salutations to the Auspicious One.'],
      ['शम्', 'शम्', 'अव्ययम्', 'peace; blessing; well-being', 'शं नो मित्रः शं वरुणः।', 'May Mitra be auspicious to us, may Varuṇa be auspicious. (Taitt. 1.1)'],
      ['मयः', 'मयस्', 'नपुंसकलिङ्गम्', 'joy; delight; spiritual felicity', 'शं च मे मयश्च मे।', 'May peace and joy be mine! (Chamakam 1)'],
      ['शिवः', 'शिव', 'पुंलिङ्गम्', 'the Auspicious One; Śiva', 'शिवः केवलः अद्वैतः।', 'Auspicious, absolute, and non-dual.'],
      ['रुद्रः', 'रुद्र', 'पुंलिङ्गम्', 'Rudra; fierce yet compassionate Lord', 'नमस्ते रुद्र मन्यव उतो त इषवे नमः।', 'Salutations to Your awe-inspiring power, O Rudra! (Namakam 1.1)'],
      ['विष्णुः', 'विष्णु', 'पुंलिङ्गम्', 'Viṣṇu; the All-Pervading', 'विश्वं विष्णुर्वषट्कारः।', 'The Universe itself is Viṣṇu, the All-Pervading. (Viṣṇu Sahasranāma 1)'],
      ['इन्द्रः', 'इन्द्र', 'पुंलिङ्गम्', 'Indra; sovereign of cosmic powers', 'शं न इन्द्रो बृहस्पतिः।', 'May Indra and Bṛhaspati be auspicious to us! (Taitt. 1.1)'],
      ['वरुणः', 'वरुण', 'पुंलिङ्गम्', 'Varuṇa; guardian of cosmic order (Ṛta)', 'शं नो वरुणः।', 'May Varuṇa bring us peace.'],
      ['बृहस्पतिः', 'बृहस्पति', 'पुंलिङ्गम्', 'Bṛhaspati; lord of sacred speech & wisdom', 'शं न इन्द्रो बृहस्पतिः।', 'May Indra and Bṛhaspati bless us.'],
      ['प्रजापतिः', 'प्रजापति', 'पुंलिङ्गम्', 'Prajāpati; Lord of creatures', 'प्रजापतिः तपोऽतप्यत।', 'Prajāpati performed creative contemplation.'],
      ['ऋतम्', 'ऋत', 'नपुंसकलिङ्गम्', 'cosmic order; eternal truth', 'ऋतं वदिष्यामि सत्यं वदिष्यामि।', 'I will speak the cosmic order; I will speak the truth. (Taitt. 1.1)'],
      ['भद्रम्', 'भद्र', 'नपुंसकलिङ्गम्', 'auspicious; good; blessed', 'भद्रं कर्णेभिः शृणुयाम देवाः।', 'May we hear with our ears what is auspicious, O Gods!'],
      ['स्वस्ति', 'स्वस्ति', 'अव्ययम्', 'well-being; blessing; hail!', 'स्वस्ति न इन्द्रो वृद्धश्रवाः।', 'May Indra of great renown grant us well-being.'],
      ['मेधा', 'मेधा', 'स्त्रीलिङ्गम्', 'retentive intelligence; luminous insight', 'मेधां म इन्द्रो ददातु।', 'May Indra bestow luminous intelligence upon me. (Taitt. 1.4)'],
      ['ओजः', 'ओजस्', 'नपुंसकलिङ्गम्', 'vitality; spiritual vigour', 'ओजश्च मे सहश्च मे।', 'May vigour and endurance be mine! (Chamakam 1)'],
      ['बलम्', 'बल', 'नपुंसकलिङ्गम्', 'strength; power', 'बलं च म ओजश्च मे।', 'May strength and vitality be mine! (Chamakam 1)'],
      ['आयुः', 'आयुस्', 'नपुंसकलिङ्गम्', 'lifespan; vitality of life', 'आयुश्च मे जरा च मे।', 'May full lifespan be mine! (Chamakam 2)'],
      ['विश्वम्', 'विश्व', 'नपुंसकलिङ्गम्', 'the universe; all-encompassing whole', 'विश्वं विष्णुर्वषट्कारः।', 'The entire cosmos is pervaded by Viṣṇu.'],
      ['देवः', 'देव', 'पुंलिङ्गम्', 'deity; luminous divine principle', 'देवा भागं यथा पूर्वे।', 'As the luminous gods of old received their share.'],
      ['पुरोहितः', 'पुरोहित', 'पुंलिङ्गम्', 'household priest; foremost guide', 'अग्निमीळे पुरोहितम्।', 'I praise Agni, the foremost priest. (Ṛgveda 1.1.1)'],
      ['ईड्यम्', '√ईड्', 'कृदन्त (ण्यत्)', 'worthy of praise; adorable', 'तमीशानं जगतस्तस्थुषस्पतिम् ईड्यम्।', 'Him, the adorable Lord of all that moves and stands.'],
      ['साम', 'सामन्', 'नपुंसकलिङ्गम्', 'Sāmaveda; sacred chant', 'वेदानां सामवेदोऽस्मि।', 'Among the Vedas I am the Sāmaveda. (Gītā 10.22)'],
      ['यजुः', 'यजुस्', 'नपुंसकलिङ्गम्', 'Yajurveda; sacrificial formula', 'ऋचो यजूंषि सामानि।', 'The Ṛk, Yajus, and Sāma hymns.'],
      ['मन्त्रः', 'मन्त्र', 'पुंलिङ्गम्', 'sacred chant; instrument of contemplation', 'मननात् त्रायते इति मन्त्रः।', 'That which protects through contemplation is mantra.'],
      ['स्तोत्रम्', 'स्तोत्र', 'नपुंसकलिङ्गम्', 'hymn of praise', 'स्तोत्रं मनसि भक्तिं जनयति।', 'A hymn of praise awakens devotion in the heart.'],
      ['हविः', 'हविस्', 'नपुंसकलिङ्गम्', 'oblation; sacred offering', 'अग्नये स्वाहा इदं हविः।', 'To Agni, svāhā—this offering!'],
      ['सोमः', 'सोम', 'पुंलिङ्गम्', 'Soma; sacred lunar elixir', 'सोमः पवते जनिता मतीनाम्।', 'Soma flows, generator of luminous thoughts.'],
      ['पवित्रम्', 'पवित्र', 'नपुंसकलिङ्गम् (विशेषणम्)', 'purifier; sacred and pure', 'पवित्रं परमं ज्ञानात् न हि किञ्चन विद्यते।', 'Nothing is more purifying than wisdom.'],
      ['मङ्गलम्', 'मङ्गल', 'नपुंसकलिङ्गम्', 'auspiciousness; blessing', 'मङ्गलं भगवान् विष्णुः।', 'Auspicious is Lord Viṣṇu.'],
    ],
  },
  {
    id: 'classical_participles',
    title: 'Participles & Gerunds (Kṛdantas)',
    sanskritTitle: 'कृदन्ताः (क्त्वा · ल्यप् · क्त · शतृ)',
    group: 'classical',
    description: 'High-frequency classical Kṛdantas—absolutives (Ktvā/Lyap), infinitives (Tumun), past participles (Kta), and gerundives.',
    words: [
      ['गत्वा', '√गम् + क्त्वा', 'कृदन्त अव्यय (क्त्वा)', 'having gone', 'आश्रमं गत्वा शिष्यः गुरुम् अपश्यत्।', 'Having gone to the hermitage, the student saw the teacher.'],
      ['श्रुत्वा', '√श्रु + क्त्वा', 'कृदन्त अव्यय (क्त्वा)', 'having heard', 'गुरोः वचनं श्रुत्वा सः प्रणनाम।', 'Having heard the teacher’s words, he bowed.'],
      ['दृष्ट्वा', '√दृश् + क्त्वा', 'कृदन्त अव्यय (क्त्वा)', 'having seen', 'वृष्टिं दृष्ट्वा कृषकः प्रसन्नः अभवत्।', 'Having seen the rain, the farmer became glad.'],
      ['कृत्वा', '√कृ + क्त्वा', 'कृदन्त अव्यय (क्त्वा)', 'having done / made', 'प्रातः स्नानं कृत्वा छात्रः पठति।', 'Having bathed in the morning, the student studies.'],
      ['पठित्वा', '√पठ् + क्त्वा', 'कृदन्त अव्यय (क्त्वा)', 'having read', 'ग्रन्थं पठित्वा सारं लिखतु।', 'Having read the text, write the summary.'],
      ['दत्त्वा', '√दा + क्त्वा', 'कृदन्त अव्यय (क्त्वा)', 'having given', 'अतिथये जलं दत्त्वा सत्कारं करोतु।', 'Having given water to the guest, offer hospitality.'],
      ['आदाय', 'आ + √दा + ल्यप्', 'कृदन्त अव्यय (ल्यप्)', 'having taken / brought', 'पुस्तकम् आदाय बालकः आगच्छति।', 'Having taken the book, the boy comes.'],
      ['उत्थाय', 'उद् + √स्था + ल्यप्', 'कृदन्त अव्यय (ल्यप्)', 'having risen / stood up', 'गुरोः आगमने छात्राः उत्थाय नमन्ति।', 'At the teacher’s arrival, students rise and bow.'],
      ['उपविश्य', 'उप + √विश् + ल्यप्', 'कृदन्त अव्यय (ल्यप्)', 'having sat down', 'आसने उपविश्य शान्ततया पठ।', 'Having sat on the seat, study calmly.'],
      ['प्रणम्य', 'प्र + √नम् + ल्यप्', 'कृदन्त अव्यय (ल्यप्)', 'having bowed reverently', 'मातरं पितरं च प्रणम्य गच्छ।', 'Having bowed to mother and father, go forth.'],
      ['परीक्ष्य', 'परि + √ईक्ष् + ल्यप्', 'कृदन्त अव्यय (ल्यप्)', 'having examined / tested', 'सम्यक् परीक्ष्य निर्णयः करणीयः।', 'Having examined carefully, a decision should be made.'],
      ['सम्भाष्य', 'सम् + √भाष् + ल्यप्', 'कृदन्त अव्यय (ल्यप्)', 'having conversed with', 'मित्रं सम्भाष्य सः गृहं गतः।', 'Having spoken with his friend, he went home.'],
      ['प्राप्तुम्', 'प्र + √आप् + तुम्', 'कृदन्त अव्यय (तुमुन्)', 'in order to obtain / reach', 'ज्ञानं प्राप्तुम् युवकः आश्रमम् अगच्छत्।', 'The youth went to the hermitage to obtain knowledge.'],
      ['अन्वेष्टुम्', 'अनु + √इष् + तुम्', 'कृदन्त अव्यय (तुमुन्)', 'in order to search for', 'सत्यम् अन्वेष्टुं धीरः प्रयतते।', 'A resolute person strives to seek the truth.'],
      ['कर्तव्यम्', '√कृ + तव्यत्', 'कृदन्त (कृत्य)', 'duty; what ought to be done', 'स्वधर्मः सर्वदा कर्तव्यः।', 'One’s own duty ought always to be done.'],
      ['आचरणीयम्', 'आ + √चर् + अनीयर्', 'कृदन्त (कृत्य)', 'to be practiced / observed', 'सद्भिः सदाचारः आचरणीयः।', 'Right conduct should be practiced by the wise.'],
      ['वास्यम्', '√वस् + ण्यत्', 'कृदन्त (कृत्य)', 'to be inhabited / enveloped (Īśa 1)', 'ईशा वास्यमिदं सर्वम्।', 'All this is to be enveloped by the Lord. (Īśa 1)'],
      ['कुर्वन्', '√कृ + शतृ', 'कृदन्त (शतृ)', 'while doing / acting', 'कुर्वन्नपि न लिप्यते।', 'Even while acting, he is not tainted. (Gītā 5.7)'],
      ['सन्', '√अस् + शतृ', 'कृदन्त (शतृ)', 'being; existing; virtuous', 'यथा सन् सर्वत्र पूज्यते।', 'Just as a virtuous person is honoured everywhere.'],
      ['पठन्', '√पठ् + शतृ', 'कृदन्त (शतृ)', 'while reading', 'पठन् छात्रः नूतनान् शब्दान् जानाति।', 'While reading, the student learns new words.'],
      ['स्थितः', '√स्था + क्त', 'कृदन्त (क्त)', 'situated; steady; standing', 'स्थितप्रज्ञस्य का भाषा।', 'What is the mark of one steady in wisdom? (Gītā 2.54)'],
      ['परितुष्टः', 'परि + √तुष् + क्त', 'कृदन्त (क्त)', 'deeply pleased; satisfied', 'शिष्यस्य विनयेन गुरुः परितुष्टः अभवत्।', 'The teacher became deeply pleased by the student’s humility.'],
      ['निर्गतः', 'निर् + √गम् + क्त', 'कृदन्त (क्त)', 'gone forth; departed', 'प्रातः सः गृहात् निर्गतः।', 'In the morning he set out from home.'],
      ['प्रोक्तः', 'प्र + √वच् + क्त', 'कृदन्त (क्त)', 'declared; taught; proclaimed', 'एष धर्मः सनातनः प्रोक्तः।', 'This eternal dharma has been declared.'],
      ['आवृतः', 'आ + √वृ + क्त', 'कृदन्त (क्त)', 'covered; enveloped', 'धूमेनाव्रियते वह्निः।', 'Just as fire is enveloped by smoke. (Gītā 3.38)'],
      ['त्यक्तः', '√त्यज् + क्त', 'कृदन्त (क्त)', 'abandoned; relinquished', 'त्यक्तेन भुञ्जीथाः।', 'Through renunciation, enjoy! (Īśa 1)'],
      ['लिखितम्', '√लिख् + क्त', 'कृदन्त (क्त)', 'written', 'हस्तलिखितं पत्रम् आवरणे अस्ति।', 'The handwritten letter is in the envelope.'],
      ['पठितम्', '√पठ् + क्त', 'कृदन्त (क्त)', 'read; studied', 'पठितः पाठः मनसि तिष्ठति।', 'A studied lesson remains in the mind.'],
    ],
  },
];

// Build final bundle
const builtPacks = PACKS_SPEC.map((p) => {
  const isClassical = p.group === 'classical';
  const words = p.words.map((spec, idx) =>
    buildEntry(p.id, idx, spec, `${isClassical ? 'Classical Corpus' : 'Everyday Sanskrit'} · ${p.title}`, isClassical),
  );
  return {
    id: p.id,
    title: p.title,
    sanskritTitle: p.sanskritTitle,
    group: p.group,
    description: p.description,
    words,
  };
});

let totalEntries = 0;
const distinctSet = new Set();
let csvEnrichedCount = 0;

for (const pack of builtPacks) {
  totalEntries += pack.words.length;
  for (const w of pack.words) {
    distinctSet.add(w.word);
    if (w.source.startsWith('Classical Corpus ·') || w.analysis.includes('Sūtra:')) {
      csvEnrichedCount++;
    }
  }
}

const outBundle = {
  title: 'Sanskrit Word Bank',
  sanskritTitle: 'शब्दकोशः',
  description:
    'Thematic vocabulary packs spanning everyday Sanskrit (fruits, vegetables, colors, daily use items, nature, verbs) and classical texts (Bhagavad Gītā, Upaniṣads, Kāvya, Vedas) enriched with Pāṇinian derivations.',
  totalEntries,
  distinctWords: distinctSet.size,
  packs: builtPacks,
};

fs.writeFileSync(OUT_BANK_PATH, JSON.stringify(outBundle, null, 2) + '\n', 'utf8');
console.log(
  `Rebuilt vocabulary-bank.json: ${builtPacks.length} packs, ${totalEntries} entries, ${distinctSet.size} distinct words (${csvEnrichedCount} enriched from grammar.csv).`,
);
for (const p of builtPacks) {
  console.log(`  [${p.group}] ${p.id} (${p.title}): ${p.words.length} words`);
}
