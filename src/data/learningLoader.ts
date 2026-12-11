import type {
  CommunicationPack,
  CurriculumIndex,
  GrammarReferenceBundle,
  LearningExercise,
  LearningLevelData,
  WordBankBundle,
} from '../types/learning';

let indexCache: CurriculumIndex | null = null;
const levelCache = new Map<number, LearningLevelData>();
let grammarBundleCache: GrammarReferenceBundle | null = null;
let allExercisesCache: LearningExercise[] | null = null;
let commPackCache: CommunicationPack | null = null;
let wordBankCache: WordBankBundle | null = null;

function looksLikeHtml(body: string, contentType: string | null): boolean {
  if (contentType && contentType.toLowerCase().includes('text/html')) {
    return true;
  }
  const trimmed = body.trimStart().toLowerCase();
  return trimmed.startsWith('<!doctype') || trimmed.startsWith('<html') || trimmed.startsWith('<');
}

export async function fetchJsonSafe<T>(url: string, label: string): Promise<T> {
  const attempt = async (target: string, init?: RequestInit): Promise<T> => {
    const res = await fetch(target, init);
    if (!res.ok) {
      throw new Error(`Failed to load ${label} (HTTP ${res.status})`);
    }
    const text = await res.text();
    if (looksLikeHtml(text, res.headers.get('content-type'))) {
      throw new Error(`HTML_FALLBACK`);
    }
    return JSON.parse(text) as T;
  };

  try {
    return await attempt(url);
  } catch (err) {
    if (err instanceof Error && err.message === 'HTML_FALLBACK') {
      const sep = url.includes('?') ? '&' : '?';
      try {
        return await attempt(`${url}${sep}_t=${Date.now()}`, {cache: 'no-store'});
      } catch {
        throw new Error(`Could not load ${label} right now. Please click Retry or reload the page.`);
      }
    }
    throw err;
  }
}

export async function fetchCurriculumIndex(): Promise<CurriculumIndex> {
  if (indexCache) return indexCache;
  const data = await fetchJsonSafe<CurriculumIndex>(
    '/data/learning/curriculum-index.json',
    'curriculum index',
  );
  indexCache = data;
  return data;
}

export async function fetchLearningLevel(levelNum: number): Promise<LearningLevelData> {
  const cached = levelCache.get(levelNum);
  if (cached) return cached;
  const padded = String(levelNum).padStart(2, '0');
  const data = await fetchJsonSafe<LearningLevelData>(
    `/data/learning/levels/level-${padded}.json`,
    `Level ${levelNum} lessons`,
  );
  levelCache.set(levelNum, data);
  return data;
}

export async function fetchGrammarReferenceBundle(): Promise<GrammarReferenceBundle> {
  if (grammarBundleCache) return grammarBundleCache;
  const data = await fetchJsonSafe<GrammarReferenceBundle>(
    '/data/learning/grammar-bundle.json',
    'grammar tables & reference',
  );
  grammarBundleCache = data;
  return data;
}

export async function fetchAllLevelExercises(): Promise<LearningExercise[]> {
  if (allExercisesCache) return allExercisesCache;
  const data = await fetchJsonSafe<LearningExercise[]>(
    '/data/learning/all-exercises.json',
    'graded exercises bank',
  );
  allExercisesCache = data;
  return data;
}

export async function fetchCommunicationPack(): Promise<CommunicationPack> {
  if (commPackCache) return commPackCache;
  const data = await fetchJsonSafe<CommunicationPack>(
    '/data/learning/communication-pack.json',
    'dialogue & correspondence pack',
  );
  commPackCache = data;
  return data;
}

export async function fetchVocabularyBank(): Promise<WordBankBundle> {
  if (wordBankCache) return wordBankCache;
  const data = await fetchJsonSafe<WordBankBundle>(
    '/data/learning/vocabulary-bank.json',
    'Sanskrit word bank',
  );
  wordBankCache = data;
  return data;
}

