import type {
  CommunicationPack,
  CurriculumIndex,
  GrammarReferenceBundle,
  LearningExercise,
  LearningLevelData,
} from '../types/learning';

let indexCache: CurriculumIndex | null = null;
const levelCache = new Map<number, LearningLevelData>();
let grammarBundleCache: GrammarReferenceBundle | null = null;
let allExercisesCache: LearningExercise[] | null = null;
let commPackCache: CommunicationPack | null = null;

export async function fetchCurriculumIndex(): Promise<CurriculumIndex> {
  if (indexCache) return indexCache;
  const res = await fetch('/data/learning/curriculum-index.json');
  if (!res.ok) {
    throw new Error(`Failed to load curriculum index (HTTP ${res.status})`);
  }
  const data = (await res.json()) as CurriculumIndex;
  indexCache = data;
  return data;
}

export async function fetchLearningLevel(levelNum: number): Promise<LearningLevelData> {
  const cached = levelCache.get(levelNum);
  if (cached) return cached;
  const padded = String(levelNum).padStart(2, '0');
  const res = await fetch(`/data/learning/levels/level-${padded}.json`);
  if (!res.ok) {
    throw new Error(`Failed to load Level ${levelNum} lessons (HTTP ${res.status})`);
  }
  const data = (await res.json()) as LearningLevelData;
  levelCache.set(levelNum, data);
  return data;
}

export async function fetchGrammarReferenceBundle(): Promise<GrammarReferenceBundle> {
  if (grammarBundleCache) return grammarBundleCache;
  const res = await fetch('/data/learning/grammar-bundle.json');
  if (!res.ok) {
    throw new Error(`Failed to load grammar tables & reference (HTTP ${res.status})`);
  }
  const data = (await res.json()) as GrammarReferenceBundle;
  grammarBundleCache = data;
  return data;
}

export async function fetchAllLevelExercises(): Promise<LearningExercise[]> {
  if (allExercisesCache) return allExercisesCache;
  const res = await fetch('/data/learning/all-exercises.json');
  if (!res.ok) {
    throw new Error(`Failed to load graded exercises bank (HTTP ${res.status})`);
  }
  const data = (await res.json()) as LearningExercise[];
  allExercisesCache = data;
  return data;
}

export async function fetchCommunicationPack(): Promise<CommunicationPack> {
  if (commPackCache) return commPackCache;
  const res = await fetch('/data/learning/communication-pack.json');
  if (!res.ok) {
    throw new Error(`Failed to load dialogue & correspondence pack (HTTP ${res.status})`);
  }
  const data = (await res.json()) as CommunicationPack;
  commPackCache = data;
  return data;
}
