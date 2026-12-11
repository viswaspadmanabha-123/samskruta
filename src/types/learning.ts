import type {DifficultyLevel} from './sanskrit';

export interface TextRun {
  text: string;
  bold?: boolean;
  italic?: boolean;
  dev?: boolean;
  href?: string;
}

export type LessonContentBlock =
  | {type: 'heading'; text: string}
  | {type: 'paragraph'; runs: TextRun[]}
  | {type: 'callout'; label?: string; runs: TextRun[]; tone?: 'info' | 'task'}
  | {
      type: 'example';
      dev?: string;
      iast?: string;
      meaning?: string;
      pairs?: Array<{dev: string; gloss: string}>;
      extra?: TextRun[];
    }
  | {type: 'formula'; items: string[]}
  | {
      type: 'grid';
      items: Array<{heading?: string; dev?: string; sub?: string; runs?: TextRun[]}>;
    }
  | {type: 'compare'; columns: Array<{title: string; dev?: string; text?: string}>}
  | {type: 'list'; ordered: boolean; items: TextRun[][]}
  | {type: 'table'; headers: string[]; rows: string[][]}
  | {type: 'reveal'; buttonLabel: string; heading?: string; dev?: string; text: string}
  | {type: 'link'; label: string; href: string; external: boolean}
  | {type: 'blockquote'; text: string};

export interface StructuredLesson {
  id: string;
  title: string;
  intro?: string;
  blocks: LessonContentBlock[];
}

export interface LearningExercise {
  id: string;
  level: number;
  levelTitle: string;
  tier: DifficultyLevel;
  topicTag: string;
  question: string;
  options: string[];
  answer: number;
  explanation: string;
}

export interface VocabWord {
  dev: string;
  iast: string;
  meaning: string;
  type: string;
  note: string;
}

export interface GradedPassage {
  id: string;
  title: string;
  levelLabel: string;
  dev: string;
  iast?: string;
  words?: Array<[string, string]>;
  anvaya?: string;
  literal?: string;
  translation: string;
  question?: string;
  answer?: string;
  note?: string;
  isConstructedLearnerExample?: boolean;
}

export interface CurriculumLevelSummary {
  level: number;
  id: string;
  tier: DifficultyLevel;
  title: string;
  sanskritSubtitle: string;
  description: string;
  lessonCount: number;
  exerciseCount: number;
  recommendedTextIds: string[];
  recommendationReason: string;
}

export interface CurriculumIndex {
  levels: CurriculumLevelSummary[];
  totalLessons: number;
  totalExercises: number;
}

export interface LearningLevelData {
  level: number;
  id: string;
  tier: DifficultyLevel;
  title: string;
  sanskritSubtitle: string;
  description: string;
  lessons: StructuredLesson[];
  exercises: LearningExercise[];
  vocabulary?: VocabWord[];
  passages?: GradedPassage[];
}

export interface NounParadigm {
  id: string;
  label: string;
  stem: string;
  gender: string;
  pattern: string;
  forms: string[][];
}

export interface VerbParadigm {
  id: string;
  label: string;
  dhatu: string;
  meaning: string;
  class: string;
  pada: string;
  lakara: string;
  forms: string[][];
  forms_by_lakara?: Record<string, string[][]>;
  formation_notes?: Record<string, string>;
}

export interface GrammarReferenceDoc {
  title: string;
  intro: string;
  word_types: Array<{
    name: string;
    what: string;
    test: string;
    examples: Array<[string, string, string]>;
  }>;
  noun_detection?: {
    steps: string[];
    example?: {
      sentence: string;
      iast: string;
      translation: string;
      analysis: Array<[string, string]>;
    };
  };
  genders?: Array<{
    name: string;
    clue: string;
    examples: Array<[string, string, string]>;
  }>;
  vibhaktis: Array<[string, string, string, string, string]>;
  sentence_frames?: Array<{
    meaning: string;
    forms: Array<[string, string, string]>;
    note?: string;
  }>;
  study_cautions?: string[];
}

export interface SentenceLabExample {
  id: string;
  label: string;
  meaning: string;
  sentences: Array<{sa: string; iast: string; note: string}>;
  words: Record<
    string,
    {iast: string; type: string; root?: string; grammar?: string; meaning: string}
  >;
}

export interface Stage11Pattern {
  id: string;
  name: string;
  formula: string;
  explanation: string;
  example: string;
  iast: string;
  meaning: string;
  focus: string;
}

export interface ShikshaData {
  title: string;
  description: string;
  principles: Array<{title: string; body: string}>;
  vowels: Array<{group: string; items: string[][]}>;
  consonantRows: Array<{place: string; row: string; labels: string; detail: string}>;
  otherSounds: Array<{category: string; forms: string; iast: string; notes: string}>;
  quiz: Array<{question: string; options: string[]; answer: number; explanation: string}>;
}

export interface Stage10Category {
  id: string;
  name: string;
  suffix: string;
  description: string;
}

export interface Stage10RootEntry {
  id: string;
  dhatu: string;
  meaning: string;
  class: string;
  present: string;
  forms: Record<
    string,
    {
      form: string;
      base: string;
      gloss: string;
      analysis: string;
    }
  >;
}

export interface GrammarReferenceBundle {
  paradigms: {
    nouns: NounParadigm[];
    verbs: VerbParadigm[];
    notes?: string[];
  };
  reference: GrammarReferenceDoc;
  sentenceLab: {
    title: string;
    examples: SentenceLabExample[];
  };
  stage10?: {
    title: string;
    title_sa: string;
    note: string;
    categories: Stage10Category[];
    roots: Stage10RootEntry[];
  };
  sentenceConstruction: {
    title: string;
    description: string;
    note: string;
    patterns: Stage11Pattern[];
  };
  shiksha: ShikshaData;
}

export interface DialogueLine {
  speakerSa: string;
  speakerEn: string;
  sa: string;
  iast: string;
  en: string;
  grammarNote?: string;
}

export interface DialogueScenario {
  id: string;
  levelNum: number;
  levelLabel: string;
  title: string;
  sanskritTitle: string;
  setting: string;
  lines: DialogueLine[];
  keyPhrases: Array<{
    sa: string;
    iast: string;
    en: string;
    usage: string;
  }>;
}

export interface CorrespondenceSection {
  role: 'header' | 'salutation' | 'body' | 'closing' | 'signature';
  roleLabel: string;
  sa: string;
  iast: string;
  en: string;
  grammarNote?: string;
}

export interface CorrespondenceTemplate {
  id: string;
  levelNum: number;
  register: string;
  title: string;
  sanskritTitle: string;
  context: string;
  sections: CorrespondenceSection[];
  reusableFrames: Array<{
    sa: string;
    iast: string;
    en: string;
    usage: string;
  }>;
}

export interface CommunicationPack {
  title: string;
  subtitle: string;
  dialogues: DialogueScenario[];
  letters: CorrespondenceTemplate[];
}

export interface WordBankExample {
  sa: string;
  iast: string;
  en: string;
}

export interface WordBankEntry {
  id: string;
  word: string;
  iast: string;
  rootOrStem: string;
  padavibhaga: string;
  genderOrClass: string;
  analysis: string;
  meaning: string;
  morphology?: string;
  relatedForms?: string[];
  example?: WordBankExample | null;
  source: string;
}

export interface WordBankPack {
  id: string;
  title: string;
  sanskritTitle: string;
  group: 'everyday' | 'classical';
  description: string;
  words: WordBankEntry[];
}

export interface WordBankBundle {
  title: string;
  sanskritTitle: string;
  description: string;
  totalEntries: number;
  distinctWords: number;
  packs: WordBankPack[];
}


