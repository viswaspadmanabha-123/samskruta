export type ScriptDisplayMode = 'both' | 'devanagari' | 'iast';

export interface WordBreakdown {
  word: string;
  iast: string;
  rootOrStem: string;
  grammarTag: string;
  meaning: string;
  sandhiNote?: string;
}

export interface KarakaWheel {
  kriya?: string;
  kartr?: string;
  karma?: string;
  karana?: string;
  sampradana?: string;
  apadana?: string;
  adhikarana?: string;
  note?: string;
}

export interface VerseCommentaries {
  shankara?: string;
  ramanuja?: string;
  madhva?: string;
  advaitaDeep?: string;
  advaitaThread?: string;
}

export interface VerseEntry {
  id: string;
  ref: string;
  shortRef?: string;
  chapter?: string;
  sectionTitle: string;
  speaker?: string;
  devanagari: string;
  iast: string;
  padaccheda: string;
  anvaya: string;
  anvayartha?: string;
  meter?: string;
  translation: string;
  philologicalNote?: string;
  commentaries?: VerseCommentaries;
  wheels?: KarakaWheel[];
  words: WordBreakdown[];
}

export interface ScriptureText {
  id: string;
  title: string;
  sanskritTitle: string;
  category:
    | 'Upaniṣad'
    | 'Itihāsa / Gītā'
    | 'Advaita'
    | 'Stotra'
    | 'Veda (Yajurveda)'
    | 'Fables & Stories / Niti Shastra'
    | 'Classical Prose & Kathā'
    | 'Kāvya & Drama';
  vedaTradition?: string;
  subTitle: string;
  description: string;
  hasVedicAccents?: boolean;
  isPlaceholder?: boolean;
  placeholderNote?: string;
  shanti?: string;
  verseCount?: number;
  chapters?: string[];
  verses: VerseEntry[];
}

export interface FlashcardItem {
  id: string;
  devanagari: string;
  iast: string;
  rootOrStem: string;
  grammarTag: string;
  meaning: string;
  sourceRef: string;
  exampleLine?: string;
  // SM-2 spaced repetition metadata
  intervalDays: number;
  easeFactor: number;
  repetitions: number;
  dueAt: number; // epoch ms
  lastReviewedAt?: number;
}

export type ExerciseTopic = 'Sandhi' | 'Vibhakti' | 'Lakāra' | 'Samāsa';
export type DifficultyLevel = 'beginner' | 'intermediate' | 'advanced';

export interface GrammarQuestion {
  id: string;
  topic: ExerciseTopic;
  level?: DifficultyLevel;
  sourceRef: string;
  prompt: string;
  sanskritFocus: string;
  iastFocus: string;
  options: string[];
  correctIndex: number;
  ruleName: string;
  explanation: string;
}

export interface CurriculumExample {
  devanagari: string;
  iast: string;
  splitOrAnalysis: string;
  meaning: string;
}

export interface CurriculumModule {
  id: string;
  order: number;
  level: DifficultyLevel;
  title: string;
  sanskritTopic: string;
  summary: string;
  sourceTextId: string;
  sourceVerseId: string;
  sourceRef: string;
  keyRuleTitle: string;
  keyRuleExplanation: string;
  examples: CurriculumExample[];
  checkQuestion: {
    prompt: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  };
  practiceTopic: ExerciseTopic;
}

export interface ValidationIssue {
  id: string;
  verseRef: string;
  severity: 'error' | 'warning' | 'suggestion';
  category:
    | 'Orthography / Unicode'
    | 'Sandhi'
    | 'Grammar / Vibhakti'
    | 'Vedic Svara'
    | 'Translation Mismatch'
    | 'Meter / Chandas';
  originalSnippet: string;
  suggestedFix: string;
  explanation: string;
  ruleReference: string;
  applied?: boolean;
}

export interface NormalizedVerse {
  ref: string;
  devanagari: string;
  iast: string;
  padaccheda: string;
  translation: string;
  words: WordBreakdown[];
}

export interface ValidationReport {
  summary: {
    totalVersesChecked: number;
    issueCount: number;
    verdict: string;
    overviewNotes: string;
  };
  issues: ValidationIssue[];
  normalizedVerses: NormalizedVerse[];
}
