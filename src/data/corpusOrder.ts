import type {ScriptureText} from '../types/sanskrit';

export interface CategoryGroupConfig {
  category: string;
  heading: string;
  levelHint: string;
  textOrder: string[];
}

export const ORDERED_CATEGORY_GROUPS: CategoryGroupConfig[] = [
  {
    category: 'Fables & Stories / Niti Shastra',
    heading: '01. Stories & Fables',
    levelHint: 'Beginner-Friendly · Clear narrative prose & moral verses',
    textOrder: ['hitopadesha', 'panchatantra'],
  },
  {
    category: 'Itihāsa / Gītā',
    heading: '02. Itihāsa & Bhagavad Gītā',
    levelHint: 'Beginner–Intermediate · Accessible classical Anuṣṭubh verse',
    textOrder: ['bhagavad_gita', 'ramayana', 'mahabharata'],
  },
  {
    category: 'Stotra',
    heading: '03. Devotional Stotras',
    levelHint: 'Intermediate · Compound-rich epithets & meters',
    textOrder: ['vishnu_sahasranama'],
  },
  {
    category: 'Kāvya & Drama',
    heading: '04. Classical Kāvya & Drama',
    levelHint: 'Intermediate–Advanced · Ornate Mandākrāntā, Mahākāvya & classical nāṭakas',
    textOrder: [
      'meghadutam',
      'ritusamharam',
      'kumarasambhavam',
      'abhijnana-shakuntalam',
      'karnabharam',
      'urubhangam',
    ],
  },
  {
    category: 'Advaita',
    heading: '05. Advaita Philosophical Works',
    levelHint: 'Intermediate–Advanced · Direct non-dual dialogue & kārikās',
    textOrder: ['ashtavakra', 'mandukya_karika'],
  },
  {
    category: 'Upaniṣad',
    heading: '06. Principal Upaniṣads',
    levelHint: 'Advanced · Ordered from concise mantras to full philosophical debates',
    textOrder: [
      'isha',
      'kena',
      'katha',
      'mundaka',
      'mandukya',
      'prashna',
      'taittiriya',
      'aitareya',
      'shvetashvatara',
      'kaushitaki',
      'maitrayani',
      'chandogya',
      'brihadaranyaka',
    ],
  },
  {
    category: 'Veda (Yajurveda)',
    heading: '07. Vedic Mantras (Sasvara)',
    levelHint: 'Advanced · Archaic Vedic Sanskrit with traditional Svara accents',
    textOrder: [
      'rudram_namakam',
      'rudram_chamakam',
      'purusha-suktam',
      'sri-suktam',
      'saraswati-suktam',
      'ganapati-suktam',
      'ganapati-atharvashirsha',
      'shanti-mantras',
      'mantrapushpam',
      'shodashopachara-mantras',
    ],
  },
];

const CATEGORY_RANK = new Map(ORDERED_CATEGORY_GROUPS.map((g, idx) => [g.category, idx]));
const TEXT_ORDER_BY_CATEGORY = new Map(
  ORDERED_CATEGORY_GROUPS.map((g) => [g.category, new Map(g.textOrder.map((id, idx) => [id, idx]))]),
);

export function sortCorpusTexts(texts: ScriptureText[]): ScriptureText[] {
  return [...texts].sort((a, b) => {
    const catA = CATEGORY_RANK.get(a.category) ?? 999;
    const catB = CATEGORY_RANK.get(b.category) ?? 999;
    if (catA !== catB) return catA - catB;

    const orderMap = TEXT_ORDER_BY_CATEGORY.get(a.category);
    const rankA = orderMap?.get(a.id) ?? 999;
    const rankB = orderMap?.get(b.id) ?? 999;
    if (rankA !== rankB) return rankA - rankB;

    return a.title.localeCompare(b.title);
  });
}

export function groupCorpusTexts(texts: ScriptureText[]) {
  const knownCategories = new Set(ORDERED_CATEGORY_GROUPS.map((g) => g.category));
  const sections = ORDERED_CATEGORY_GROUPS.map((group) => {
    const orderMap = TEXT_ORDER_BY_CATEGORY.get(group.category);
    const items = texts
      .filter((t) => t.category === group.category)
      .sort((a, b) => {
        const rankA = orderMap?.get(a.id) ?? 999;
        const rankB = orderMap?.get(b.id) ?? 999;
        if (rankA !== rankB) return rankA - rankB;
        return a.title.localeCompare(b.title);
      });
    return {
      ...group,
      items,
    };
  }).filter((g) => g.items.length > 0);

  const otherItems = texts
    .filter((t) => !knownCategories.has(t.category))
    .sort((a, b) => a.title.localeCompare(b.title));

  if (otherItems.length > 0) {
    sections.push({
      category: 'Other',
      heading: 'Additional Classical Works',
      levelHint: 'Supplementary library texts',
      textOrder: [],
      items: otherItems,
    });
  }

  return sections;
}
