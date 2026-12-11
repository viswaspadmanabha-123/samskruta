import {useEffect, useMemo, useState} from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Layers,
  Loader2,
  Mail,
  MessageSquare,
  Plus,
  Sparkles,
  Volume2,
  XCircle,
} from 'lucide-react';
import {CURRICULUM_MODULES} from '../data/curriculum';
import {
  fetchCommunicationPack,
  fetchCurriculumIndex,
  fetchGrammarReferenceBundle,
  fetchLearningLevel,
} from '../data/learningLoader';
import type {
  CommunicationPack,
  CurriculumIndex,
  GrammarReferenceBundle,
  GradedPassage,
  LearningExercise,
  LearningLevelData,
  VocabWord,
} from '../types/learning';
import type {
  DifficultyLevel,
  ExerciseTopic,
  FlashcardItem,
  ScriptureText,
} from '../types/sanskrit';
import HighlightedSelect from './HighlightedSelect';
import LessonBlockRenderer from './LessonBlockRenderer';

type LearnWorkspaceMode = 'course' | 'communication';
type LevelSubTab =
  | 'lessons'
  | 'passages'
  | 'quiz'
  | 'vocabulary'
  | 'shiksha'
  | 'sentenceLab'
  | 'bridge';
type CommSubMode = 'dialogues' | 'letters';

const BRIDGE_LEVEL_MAP: Record<string, number> = {
  'mod-1-imperatives': 2,
  'mod-2-nominative-vs-accusative': 2,
  'mod-3-dative-namah': 3,
  'mod-6-moods-voices': 4,
  'mod-4-sandhi-decoding': 5,
  'mod-7-samasa-compounds': 5,
  'mod-8-anvaya-ellipsis': 6,
  'mod-5-gerunds-participles': 7,
  'mod-9-vedic-svara': 10,
};

interface LearningPathProps {
  texts: ScriptureText[];
  completedModuleIds: string[];
  onToggleCompleteModule: (moduleId: string, forceComplete?: boolean) => void;
  onOpenVerseInReader: (textId: string) => void;
  onPracticeTopic: (topic: ExerciseTopic, level: DifficultyLevel) => void;
  onRecordAnswer?: (isCorrect: boolean) => void;
  flashcards?: FlashcardItem[];
  onAddVocabFlashcard?: (word: VocabWord) => void;
}

const BRIDGE_TIER_META: Record<
  DifficultyLevel,
  {title: string; sanskrit: string; subtitle: string}
> = {
  beginner: {
    title: 'Beginner',
    sanskrit: 'प्रारम्भिकः',
    subtitle:
      'Simple imperatives, nominative vs. accusative nouns, Avyayas, and Caturthī with Namaḥ.',
  },
  intermediate: {
    title: 'Intermediate',
    sanskrit: 'मध्यमः',
    subtitle:
      'Guṇa, Vṛddhi & Visarga Sandhi, Ktvā/Lyap gerunds, and Vidhiliṅ/Ātmanepada verbs.',
  },
  advanced: {
    title: 'Advanced',
    sanskrit: 'प्रौढः',
    subtitle:
      'Multi-stem Samāsa dissolution, metrical Anvaya syntax, and Vedic Taittirīya Svara marks.',
  },
};

function speakSanskritText(text: string) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    const clean = text
      .replace(/[\u0951-\u0954\u1CD0-\u1CFF]/g, '')
      .replace(/[।॥|]+/g, ', ')
      .trim();
    if (!clean) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(clean);
    const voices = window.speechSynthesis.getVoices();
    const preferred =
      voices.find((v) => v.lang.toLowerCase().startsWith('sa')) ??
      voices.find((v) => v.lang.toLowerCase().startsWith('hi')) ??
      voices[0];
    if (preferred) {
      utter.voice = preferred;
      utter.lang = preferred.lang;
    } else {
      utter.lang = 'sa-IN';
    }
    utter.rate = 0.85;
    window.speechSynthesis.speak(utter);
  } catch {
    // Gracefully ignore speech synthesis errors
  }
}

export default function LearningPath({
  texts,
  completedModuleIds,
  onToggleCompleteModule,
  onOpenVerseInReader,
  onPracticeTopic,
  onRecordAnswer,
  flashcards = [],
  onAddVocabFlashcard,
}: LearningPathProps) {
  const [workspaceMode, setWorkspaceMode] = useState<LearnWorkspaceMode>('course');

  // 10-Level Course state
  const [curriculumIndex, setCurriculumIndex] = useState<CurriculumIndex | null>(null);
  const [selectedLevelNum, setSelectedLevelNum] = useState<number>(1);
  const [levelData, setLevelData] = useState<LearningLevelData | null>(null);
  const [loadingLevel, setLoadingLevel] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [levelSubTab, setLevelSubTab] = useState<LevelSubTab>('lessons');
  const [selectedLessonId, setSelectedLessonId] = useState<string>('');
  const [showOutline, setShowOutline] = useState<boolean>(false);
  const [independentReadMode, setIndependentReadMode] = useState<boolean>(false);

  // Level quiz state
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizPicked, setQuizPicked] = useState<number | null>(null);

  // Passage reveal state
  const [revealedPassageIds, setRevealedPassageIds] = useState<Record<string, boolean>>({});
  const [revealedAnswerIds, setRevealedAnswerIds] = useState<Record<string, boolean>>({});

  // Dialogue & Correspondence state
  const [commPack, setCommPack] = useState<CommunicationPack | null>(null);
  const [commSubMode, setCommSubMode] = useState<CommSubMode>('dialogues');
  const [selectedDialogueId, setSelectedDialogueId] = useState<string>('conv-intro');
  const [selectedLetterId, setSelectedLetterId] = useState<string>('letter-sms');
  const [hideCommEnglish, setHideCommEnglish] = useState<boolean>(false);

  // Grammar bundle (Śikṣā & Sentence Lab)
  const [grammarBundle, setGrammarBundle] = useState<GrammarReferenceBundle | null>(null);
  const [selectedSentenceExampleId, setSelectedSentenceExampleId] = useState<string>('boy-fruit');
  const [shikshaQuizIdx, setShikshaQuizIdx] = useState(0);
  const [shikshaQuizPicked, setShikshaQuizPicked] = useState<number | null>(null);

  // Integrated Bridge module state (mapped to respective Course levels)
  const [bridgeModuleId, setBridgeModuleId] = useState<string>(CURRICULUM_MODULES[0].id);
  const [bridgePicked, setBridgePicked] = useState<number | null>(null);
  const [showBridgeSplit, setShowBridgeSplit] = useState(true);

  useEffect(() => {
    let cancelled = false;
    fetchCurriculumIndex()
      .then((idx) => {
        if (!cancelled) setCurriculumIndex(idx);
      })
      .catch(() => {
        // Handled when level loads
      });

    fetchGrammarReferenceBundle()
      .then((bundle) => {
        if (cancelled) return;
        setGrammarBundle(bundle);
        if (bundle.sentenceLab.examples[0]) {
          setSelectedSentenceExampleId(bundle.sentenceLab.examples[0].id);
        }
      })
      .catch(() => {
        // Optional supplementary bundle
      });

    fetchCommunicationPack()
      .then((pack) => {
        if (cancelled) return;
        setCommPack(pack);
        if (pack.dialogues[0]) setSelectedDialogueId(pack.dialogues[0].id);
        if (pack.letters[0]) setSelectedLetterId(pack.letters[0].id);
      })
      .catch(() => {
        // Optional dialogue pack
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoadingLevel(true);
    setLoadError(null);
    setShowOutline(false);
    fetchLearningLevel(selectedLevelNum)
      .then((data) => {
        if (cancelled) return;
        setLevelData(data);
        setSelectedLessonId(data.lessons[0]?.id ?? '');
        setQuizIndex(0);
        setQuizPicked(null);
        setLevelSubTab((prev) => {
          if (prev === 'vocabulary' && !data.vocabulary) return 'lessons';
          if (prev === 'passages' && (!data.passages || data.passages.length === 0)) {
            return 'lessons';
          }
          if (prev === 'shiksha' && selectedLevelNum !== 1) return 'lessons';
          if (prev === 'sentenceLab' && selectedLevelNum !== 2 && selectedLevelNum !== 3) {
            return 'lessons';
          }
          if (
            prev === 'bridge' &&
            !CURRICULUM_MODULES.some((m) => BRIDGE_LEVEL_MAP[m.id] === selectedLevelNum)
          ) {
            return 'lessons';
          }
          return prev;
        });
        const firstBridge = CURRICULUM_MODULES.find(
          (m) => BRIDGE_LEVEL_MAP[m.id] === selectedLevelNum,
        );
        if (firstBridge) {
          setBridgeModuleId(firstBridge.id);
          setBridgePicked(null);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setLoadError(err instanceof Error ? err.message : 'Unable to load level content.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingLevel(false);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedLevelNum]);

  const activeLevelSummary = useMemo(
    () => curriculumIndex?.levels.find((l) => l.level === selectedLevelNum) ?? null,
    [curriculumIndex, selectedLevelNum],
  );

  const recommendedTexts = useMemo(() => {
    if (!activeLevelSummary) return [];
    return activeLevelSummary.recommendedTextIds
      .map((id) => texts.find((t) => t.id === id))
      .filter((t): t is ScriptureText => Boolean(t));
  }, [activeLevelSummary, texts]);

  const activeLesson = useMemo(() => {
    if (!levelData) return null;
    return (
      levelData.lessons.find((l) => l.id === selectedLessonId) ?? levelData.lessons[0] ?? null
    );
  }, [levelData, selectedLessonId]);

  const activeLessonIdx = useMemo(() => {
    if (!levelData || !activeLesson) return 0;
    return Math.max(
      0,
      levelData.lessons.findIndex((l) => l.id === activeLesson.id),
    );
  }, [levelData, activeLesson]);

  const activeExercise: LearningExercise | null = useMemo(() => {
    if (!levelData || levelData.exercises.length === 0) return null;
    return levelData.exercises[quizIndex % levelData.exercises.length];
  }, [levelData, quizIndex]);

  const completedInCourseCount = useMemo(
    () => completedModuleIds.filter((id) => /^l\d+/.test(id)).length,
    [completedModuleIds],
  );

  const bridgeModules = useMemo(
    () => CURRICULUM_MODULES.filter((m) => BRIDGE_LEVEL_MAP[m.id] === selectedLevelNum),
    [selectedLevelNum],
  );
  const activeBridgeModule = useMemo(
    () => bridgeModules.find((m) => m.id === bridgeModuleId) ?? bridgeModules[0] ?? null,
    [bridgeModules, bridgeModuleId],
  );
  const bridgeLinkedVerse = useMemo(() => {
    if (!activeBridgeModule) return null;
    const text = texts.find((t) => t.id === activeBridgeModule.sourceTextId);
    return (
      text?.verses.find((v) => v.id === activeBridgeModule.sourceVerseId) ?? text?.verses[0] ?? null
    );
  }, [texts, activeBridgeModule]);

  const levelCommLinks = useMemo(() => {
    if (!commPack) return {dialogues: [], letters: []};
    return {
      dialogues: commPack.dialogues.filter((d) => d.levelNum === selectedLevelNum),
      letters: commPack.letters.filter((l) => l.levelNum === selectedLevelNum),
    };
  }, [commPack, selectedLevelNum]);

  const activeSentenceExample = useMemo(() => {
    const list = grammarBundle?.sentenceLab.examples ?? [];
    return list.find((ex) => ex.id === selectedSentenceExampleId) ?? list[0] ?? null;
  }, [grammarBundle, selectedSentenceExampleId]);

  const flashcardWordSet = useMemo(
    () => new Set(flashcards.map((c) => c.devanagari)),
    [flashcards],
  );

  const activeDialogue = useMemo(() => {
    const list = commPack?.dialogues ?? [];
    return list.find((d) => d.id === selectedDialogueId) ?? list[0] ?? null;
  }, [commPack, selectedDialogueId]);

  const activeLetter = useMemo(() => {
    const list = commPack?.letters ?? [];
    return list.find((l) => l.id === selectedLetterId) ?? list[0] ?? null;
  }, [commPack, selectedLetterId]);

  return (
    <div className="max-w-4xl mx-auto space-y-5 min-w-0">
      {/* Clean Single Editorial Header + Underline Mode Switch */}
      <section className="space-y-3 min-w-0">
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 min-w-0">
          <div className="min-w-0">
            <p className="text-xs font-medium text-[#78716C] dark:text-[#A4A097] tabular-nums">
              Structured Learning · {curriculumIndex?.totalLessons ?? 156} lessons ·{' '}
              {completedInCourseCount} completed
            </p>
            <h1
              className="font-display text-2xl sm:text-3xl font-semibold text-[#1C1917] dark:text-[#F2EFE9]"
              style={{textWrap: 'balance'}}
            >
              Learn Sanskrit — क्रमशः संस्कृतम्
            </h1>
          </div>

          <nav
            aria-label="Learn study tools"
            className="flex flex-wrap items-center gap-4 sm:gap-5 border-b border-[#E6E1D6] dark:border-white/[0.08] sm:border-b-0"
          >
            {(
              [
                ['course', '10-Level Course'],
                ['communication', 'Dialogue & Letters'],
              ] as const
            ).map(([mode, label]) => (
              <button
                key={mode}
                type="button"
                onClick={() => setWorkspaceMode(mode)}
                className={`py-1.5 text-xs sm:text-sm font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                  workspaceMode === mode
                    ? 'border-[#1E3A8A] dark:border-[#6B96FF] text-[#1C1917] dark:text-[#F2EFE9]'
                    : 'border-transparent text-[#57534E] dark:text-[#A4A097] hover:text-[#1C1917] dark:hover:text-[#F2EFE9]'
                }`}
              >
                {label}
              </button>
            ))}
          </nav>
        </div>
      </section>

      {/* MODE 1: 10-LEVEL COURSE (ZERO SCROLLBARS, HIGHLIGHTED DROPDOWNS) */}
      {workspaceMode === 'course' && (
        <div className="space-y-5 min-w-0">
          {/* Compact Level & Lesson Control Bar */}
          <section className="bg-white dark:bg-[#16181D] border border-[#E6E1D6] dark:border-white/[0.09] rounded-2xl p-4 sm:p-5 space-y-3.5 min-w-0">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
              {/* Highlighted Level Picker */}
              <HighlightedSelect
                id="learn-level-select"
                label="Course Level"
                countHint={`${curriculumIndex?.levels.length ?? 10} levels`}
                value={selectedLevelNum}
                onChange={(val) => setSelectedLevelNum(Number(val))}
                className="sm:col-span-5"
              >
                {(curriculumIndex?.levels ?? []).map((lvl) => (
                  <option key={lvl.level} value={lvl.level}>
                    {lvl.title} ({lvl.lessonCount})
                  </option>
                ))}
              </HighlightedSelect>

              {/* Highlighted Lesson Picker + Quick Step Arrows */}
              {levelData && levelData.lessons.length > 0 && (
                <div className="sm:col-span-7 flex items-end gap-2 min-w-0">
                  <HighlightedSelect
                    id="learn-lesson-select"
                    label="Lesson in this Level"
                    countHint={`${levelData.lessons.length} lessons`}
                    value={activeLesson?.id ?? ''}
                    onChange={(val) => {
                      setSelectedLessonId(val);
                      setLevelSubTab('lessons');
                    }}
                    className="flex-1"
                  >
                    {levelData.lessons.map((lesson, idx) => {
                      const done = completedModuleIds.includes(lesson.id);
                      return (
                        <option key={lesson.id} value={lesson.id}>
                          {String(idx + 1).padStart(2, '0')}. {lesson.title}
                          {done ? ' ✓' : ''}
                        </option>
                      );
                    })}
                  </HighlightedSelect>

                  <div className="flex items-center gap-1 shrink-0 pb-[1px]">
                    <button
                      type="button"
                      disabled={activeLessonIdx === 0}
                      onClick={() => {
                        const prev = levelData.lessons[activeLessonIdx - 1];
                        if (prev) {
                          setSelectedLessonId(prev.id);
                          setLevelSubTab('lessons');
                        }
                      }}
                      aria-label="Previous lesson"
                      className="p-2.5 rounded-xl border border-[#E6E1D6] dark:border-white/12 text-[#44403C] dark:text-[#D5D1C8] hover:bg-[#F1EEE6] dark:hover:bg-[#1D2026] disabled:opacity-35"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      disabled={activeLessonIdx >= levelData.lessons.length - 1}
                      onClick={() => {
                        const next = levelData.lessons[activeLessonIdx + 1];
                        if (next) {
                          setSelectedLessonId(next.id);
                          setLevelSubTab('lessons');
                        }
                      }}
                      aria-label="Next lesson"
                      className="p-2.5 rounded-xl border border-[#E6E1D6] dark:border-white/12 text-[#44403C] dark:text-[#D5D1C8] hover:bg-[#F1EEE6] dark:hover:bg-[#1D2026] disabled:opacity-35"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Quiet Underline Sub-Tabs + Sight-Read + Outline */}
            {levelData && (
              <div className="pt-2 border-t border-[#E6E1D6]/80 dark:border-white/[0.06] flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-4 text-xs font-medium">
                  <button
                    type="button"
                    onClick={() => setLevelSubTab('lessons')}
                    className={`py-1 border-b-2 transition-colors whitespace-nowrap tabular-nums ${
                      levelSubTab === 'lessons'
                        ? 'border-[#1E3A8A] dark:border-[#6B96FF] text-[#1C1917] dark:text-[#F2EFE9]'
                        : 'border-transparent text-[#57534E] dark:text-[#A4A097] hover:text-[#1C1917] dark:hover:text-[#F2EFE9]'
                    }`}
                  >
                    Lesson ({activeLessonIdx + 1}/{levelData.lessons.length})
                  </button>
                  {levelData.passages && levelData.passages.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setLevelSubTab('passages')}
                      className={`py-1 border-b-2 transition-colors whitespace-nowrap tabular-nums ${
                        levelSubTab === 'passages'
                          ? 'border-[#1E3A8A] dark:border-[#6B96FF] text-[#1C1917] dark:text-[#F2EFE9]'
                          : 'border-transparent text-[#57534E] dark:text-[#A4A097] hover:text-[#1C1917] dark:hover:text-[#F2EFE9]'
                      }`}
                    >
                      Passages ({levelData.passages.length})
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setLevelSubTab('quiz')}
                    className={`py-1 border-b-2 transition-colors whitespace-nowrap tabular-nums ${
                      levelSubTab === 'quiz'
                        ? 'border-[#1E3A8A] dark:border-[#6B96FF] text-[#1C1917] dark:text-[#F2EFE9]'
                        : 'border-transparent text-[#57534E] dark:text-[#A4A097] hover:text-[#1C1917] dark:hover:text-[#F2EFE9]'
                    }`}
                  >
                    Quiz ({levelData.exercises.length})
                  </button>
                  {levelData.vocabulary && levelData.vocabulary.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setLevelSubTab('vocabulary')}
                      className={`py-1 border-b-2 transition-colors whitespace-nowrap tabular-nums ${
                        levelSubTab === 'vocabulary'
                          ? 'border-[#1E3A8A] dark:border-[#6B96FF] text-[#1C1917] dark:text-[#F2EFE9]'
                          : 'border-transparent text-[#57534E] dark:text-[#A4A097] hover:text-[#1C1917] dark:hover:text-[#F2EFE9]'
                      }`}
                    >
                      Vocabulary ({levelData.vocabulary.length})
                    </button>
                  )}
                  {selectedLevelNum === 1 && grammarBundle?.shiksha && (
                    <button
                      type="button"
                      onClick={() => setLevelSubTab('shiksha')}
                      className={`py-1 border-b-2 transition-colors whitespace-nowrap ${
                        levelSubTab === 'shiksha'
                          ? 'border-[#1E3A8A] dark:border-[#6B96FF] text-[#1C1917] dark:text-[#F2EFE9]'
                          : 'border-transparent text-[#57534E] dark:text-[#A4A097] hover:text-[#1C1917] dark:hover:text-[#F2EFE9]'
                      }`}
                    >
                      Śikṣā &amp; Sounds
                    </button>
                  )}
                  {(selectedLevelNum === 2 || selectedLevelNum === 3) &&
                    grammarBundle?.sentenceLab && (
                      <button
                        type="button"
                        onClick={() => setLevelSubTab('sentenceLab')}
                        className={`py-1 border-b-2 transition-colors whitespace-nowrap ${
                          levelSubTab === 'sentenceLab'
                            ? 'border-[#1E3A8A] dark:border-[#6B96FF] text-[#1C1917] dark:text-[#F2EFE9]'
                            : 'border-transparent text-[#57534E] dark:text-[#A4A097] hover:text-[#1C1917] dark:hover:text-[#F2EFE9]'
                        }`}
                      >
                        Sentence Lab
                      </button>
                    )}
                  {bridgeModules.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setLevelSubTab('bridge')}
                      className={`py-1 border-b-2 transition-colors whitespace-nowrap tabular-nums ${
                        levelSubTab === 'bridge'
                          ? 'border-[#1E3A8A] dark:border-[#6B96FF] text-[#1C1917] dark:text-[#F2EFE9]'
                          : 'border-transparent text-[#57534E] dark:text-[#A4A097] hover:text-[#1C1917] dark:hover:text-[#F2EFE9]'
                      }`}
                    >
                      Text Bridge ({bridgeModules.length})
                    </button>
                  )}
                  {levelCommLinks.dialogues.length + levelCommLinks.letters.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        if (levelCommLinks.dialogues[0]) {
                          setCommSubMode('dialogues');
                          setSelectedDialogueId(levelCommLinks.dialogues[0].id);
                        } else if (levelCommLinks.letters[0]) {
                          setCommSubMode('letters');
                          setSelectedLetterId(levelCommLinks.letters[0].id);
                        }
                        setWorkspaceMode('communication');
                      }}
                      className="py-1 border-b-2 border-transparent text-[#1E3A8A] dark:text-[#7BA4FF] hover:underline whitespace-nowrap tabular-nums"
                    >
                      Spoken &amp; Letters (
                      {levelCommLinks.dialogues.length + levelCommLinks.letters.length}) →
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-3 text-xs">
                  {levelSubTab === 'lessons' && (
                    <button
                      type="button"
                      onClick={() => setShowOutline((o) => !o)}
                      className="inline-flex items-center gap-1 text-[#57534E] dark:text-[#A4A097] hover:text-[#1C1917] dark:hover:text-[#F2EFE9]"
                    >
                      <span>{showOutline ? 'Hide Index' : 'Lesson Index'}</span>
                      <ChevronDown
                        className={`w-3.5 h-3.5 transition-transform ${
                          showOutline ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setIndependentReadMode((v) => !v)}
                    className={`inline-flex items-center gap-1 font-medium transition-colors ${
                      independentReadMode
                        ? 'text-[#1E3A8A] dark:text-[#7BA4FF]'
                        : 'text-[#57534E] dark:text-[#A4A097] hover:text-[#1C1917] dark:hover:text-[#F2EFE9]'
                    }`}
                  >
                    {independentReadMode ? (
                      <EyeOff className="w-3.5 h-3.5" />
                    ) : (
                      <Eye className="w-3.5 h-3.5" />
                    )}
                    <span>{independentReadMode ? 'Glosses Hidden' : 'Hide Glosses'}</span>
                  </button>
                </div>
              </div>
            )}

            {/* Collapsible Lesson Index (in-flow, zero internal scrollbars!) */}
            {showOutline && levelData && levelSubTab === 'lessons' && (
              <div className="pt-3 border-t border-[#E6E1D6]/70 dark:border-white/[0.06] grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {levelData.lessons.map((lesson, idx) => {
                  const isActive = lesson.id === activeLesson?.id;
                  const done = completedModuleIds.includes(lesson.id);
                  return (
                    <button
                      key={lesson.id}
                      type="button"
                      onClick={() => {
                        setSelectedLessonId(lesson.id);
                        setShowOutline(false);
                      }}
                      className={`text-left px-3 py-2 rounded-lg text-xs transition-colors flex items-center justify-between gap-2 ${
                        isActive
                          ? 'bg-[#EEF2FA] dark:bg-[#1A243B] text-[#1E3A8A] dark:text-[#93B4FF] font-semibold'
                          : 'hover:bg-[#FAF9F6] dark:hover:bg-[#1D2026] text-[#44403C] dark:text-[#D5D1C8]'
                      }`}
                    >
                      <span className="truncate tabular-nums">
                        {String(idx + 1).padStart(2, '0')}. {lesson.title}
                      </span>
                      {done && (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          {/* Main Reading Stage */}
          {loadingLevel ? (
            <div className="bg-white dark:bg-[#16181D] border border-[#E6E1D6] dark:border-white/[0.09] rounded-2xl p-12 flex items-center justify-center gap-2.5 text-sm text-[#57534E] dark:text-[#A4A097]">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Loading Level {selectedLevelNum}…</span>
            </div>
          ) : loadError ? (
            <div className="bg-white dark:bg-[#16181D] border border-red-200 dark:border-red-900/50 rounded-2xl p-8 text-center text-sm text-red-700 dark:text-red-300">
              {loadError}
            </div>
          ) : levelData ? (
            <>
              {/* SUB-TAB: LESSON */}
              {levelSubTab === 'lessons' && activeLesson && (
                <article className="bg-white dark:bg-[#16181D] border border-[#E6E1D6] dark:border-white/[0.09] rounded-2xl p-5 sm:p-7 md:p-8 space-y-6 min-w-0">
                  <header className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#E6E1D6] dark:border-white/[0.08]">
                    <div className="space-y-1 min-w-0">
                      <p className="text-xs font-medium text-[#78716C] dark:text-[#A4A097] tabular-nums">
                        {levelData.sanskritSubtitle} · Lesson {activeLessonIdx + 1} of{' '}
                        {levelData.lessons.length}
                      </p>
                      <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#1C1917] dark:text-[#F2EFE9]">
                        {activeLesson.title}
                      </h2>
                      {activeLesson.intro && (
                        <p className="font-reading text-sm text-[#57534E] dark:text-[#B8B3AA]">
                          {activeLesson.intro}
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => onToggleCompleteModule(activeLesson.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-xl border transition-colors whitespace-nowrap shrink-0 ${
                        completedModuleIds.includes(activeLesson.id)
                          ? 'border-emerald-200 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/35 text-emerald-700 dark:text-emerald-300'
                          : 'border-[#E6E1D6] dark:border-white/12 text-[#44403C] dark:text-[#D5D1C8] hover:bg-[#F1EEE6] dark:hover:bg-[#1D2026]'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>
                        {completedModuleIds.includes(activeLesson.id)
                          ? 'Completed'
                          : 'Mark Complete'}
                      </span>
                    </button>
                  </header>

                  <LessonBlockRenderer
                    blocks={activeLesson.blocks}
                    hideTranslations={independentReadMode}
                    onSpeakSanskrit={speakSanskritText}
                  />

                  {/* Quiet Footer Navigation + Recommended Reader Text */}
                  <footer className="pt-5 border-t border-[#E6E1D6] dark:border-white/[0.08] space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <button
                        type="button"
                        disabled={activeLessonIdx === 0}
                        onClick={() => {
                          const prev = levelData.lessons[activeLessonIdx - 1];
                          if (prev) setSelectedLessonId(prev.id);
                          window.scrollTo({top: 0, behavior: 'smooth'});
                        }}
                        className="inline-flex items-center gap-1 px-3.5 py-2 text-xs font-medium rounded-xl border border-[#E6E1D6] dark:border-white/12 text-[#44403C] dark:text-[#D5D1C8] hover:bg-[#F1EEE6] dark:hover:bg-[#1D2026] disabled:opacity-40"
                      >
                        <ChevronLeft className="w-3.5 h-3.5" />
                        <span>Previous</span>
                      </button>

                      {activeLessonIdx < levelData.lessons.length - 1 ? (
                        <button
                          type="button"
                          onClick={() => {
                            onToggleCompleteModule(activeLesson.id, true);
                            const next = levelData.lessons[activeLessonIdx + 1];
                            if (next) setSelectedLessonId(next.id);
                            window.scrollTo({top: 0, behavior: 'smooth'});
                          }}
                          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-xl bg-[#1E3A8A] hover:bg-[#172D6B] dark:bg-[#2D4D9A] dark:hover:bg-[#3B6FD9] text-white"
                        >
                          <span>Complete &amp; Next Lesson</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      ) : selectedLevelNum < 10 ? (
                        <button
                          type="button"
                          onClick={() => {
                            onToggleCompleteModule(activeLesson.id, true);
                            setSelectedLevelNum((n) => Math.min(10, n + 1));
                            window.scrollTo({top: 0, behavior: 'smooth'});
                          }}
                          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white"
                        >
                          <span>Advance to Level {selectedLevelNum + 1}</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      ) : null}
                    </div>

                    {activeLevelSummary && recommendedTexts.length > 0 && (
                      <div className="pt-3 border-t border-[#E6E1D6]/60 dark:border-white/[0.06] flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-reading text-[#57534E] dark:text-[#B8B3AA]">
                          Suggested for Level {selectedLevelNum}:{' '}
                          {activeLevelSummary.recommendationReason}
                        </span>
                        <div className="flex flex-wrap items-center gap-3 shrink-0">
                          {recommendedTexts.map((txt) => (
                            <button
                              key={txt.id}
                              type="button"
                              onClick={() => onOpenVerseInReader(txt.id)}
                              className="inline-flex items-center gap-1 font-medium text-[#1E3A8A] dark:text-[#7BA4FF] hover:underline whitespace-nowrap"
                            >
                              <BookOpen className="w-3.5 h-3.5" />
                              <span>Read {txt.title}</span>
                              <ArrowRight className="w-3 h-3" />
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </footer>
                </article>
              )}

              {/* SUB-TAB: GRADED READING PASSAGES */}
              {levelSubTab === 'passages' && levelData.passages && (
                <div className="space-y-4 min-w-0">
                  {levelData.passages.map((p: GradedPassage) => {
                    const showTranslation =
                      !independentReadMode || Boolean(revealedPassageIds[p.id]);
                    const showAns = Boolean(revealedAnswerIds[p.id]);
                    return (
                      <article
                        key={p.id}
                        className="bg-white dark:bg-[#16181D] border border-[#E6E1D6] dark:border-white/[0.09] rounded-2xl p-5 sm:p-6 space-y-3 min-w-0"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-[11px] font-medium text-[#78716C] dark:text-[#A4A097]">
                              {p.levelLabel}
                              {p.isConstructedLearnerExample ? ' · Practice Example' : ''}
                            </p>
                            <h3 className="font-display text-lg sm:text-xl font-semibold text-[#1C1917] dark:text-[#F2EFE9]">
                              {p.title}
                            </h3>
                          </div>
                          {p.dev && (
                            <button
                              type="button"
                              onClick={() => speakSanskritText(p.dev)}
                              title="Listen to Sanskrit reading"
                              className="p-2 rounded-lg text-[#57534E] dark:text-[#A4A097] hover:bg-[#F1EEE6] dark:hover:bg-[#1D2026] shrink-0"
                            >
                              <Volume2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>

                        {p.dev && (
                          <p className="font-devanagari text-lg sm:text-xl text-[#1C1917] dark:text-[#F2EFE9] leading-relaxed whitespace-pre-line">
                            {p.dev}
                          </p>
                        )}

                        {p.iast && showTranslation && (
                          <p className="font-reading text-xs italic text-[#78716C] dark:text-[#A4A097] whitespace-pre-line">
                            {p.iast}
                          </p>
                        )}

                        {independentReadMode && (
                          <button
                            type="button"
                            onClick={() =>
                              setRevealedPassageIds((prev) => ({...prev, [p.id]: !prev[p.id]}))
                            }
                            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1E3A8A] dark:text-[#7BA4FF] hover:underline"
                          >
                            {showTranslation ? (
                              <EyeOff className="w-3.5 h-3.5" />
                            ) : (
                              <Eye className="w-3.5 h-3.5" />
                            )}
                            <span>
                              {showTranslation ? 'Hide Gloss & Translation' : 'Reveal Translation'}
                            </span>
                          </button>
                        )}

                        {showTranslation && (
                          <div className="space-y-2 pt-2 border-t border-[#E6E1D6]/70 dark:border-white/[0.06]">
                            {p.anvaya && p.anvaya !== p.dev && (
                              <p className="text-xs font-devanagari text-[#1E3A8A] dark:text-[#7BA4FF]">
                                <span className="font-sans font-semibold mr-1">Anvaya:</span>
                                {p.anvaya}
                              </p>
                            )}
                            <p className="font-reading text-sm text-[#44403C] dark:text-[#D5D1C8] leading-relaxed">
                              {p.translation}
                            </p>
                            {p.words && p.words.length > 0 && (
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1 pt-1">
                                {p.words.slice(0, 10).map(([w, g], wIdx) => (
                                  <p key={wIdx} className="text-xs text-[#57534E] dark:text-[#B8B3AA]">
                                    <span className="font-devanagari font-medium text-[#1C1917] dark:text-[#F2EFE9] mr-1.5">
                                      {w}
                                    </span>
                                    — {g}
                                  </p>
                                ))}
                              </div>
                            )}
                          </div>
                        )}

                        {p.question && (
                          <div className="pt-2 border-t border-[#E6E1D6]/70 dark:border-white/[0.06] space-y-1.5 text-xs">
                            <p className="font-medium text-[#1C1917] dark:text-[#F2EFE9]">
                              Check: {p.question}
                            </p>
                            {p.answer && (
                              <button
                                type="button"
                                onClick={() =>
                                  setRevealedAnswerIds((prev) => ({
                                    ...prev,
                                    [p.id]: !prev[p.id],
                                  }))
                                }
                                className="text-[#1E3A8A] dark:text-[#7BA4FF] font-medium hover:underline text-left"
                              >
                                {showAns ? `Answer: ${p.answer}` : 'Show Answer'}
                              </button>
                            )}
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              )}

              {/* SUB-TAB: LEVEL QUIZ */}
              {levelSubTab === 'quiz' && activeExercise && (
                <div className="bg-white dark:bg-[#16181D] border border-[#E6E1D6] dark:border-white/[0.09] rounded-2xl p-5 sm:p-7 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#78716C] dark:text-[#A4A097] tabular-nums pb-3 border-b border-[#E6E1D6] dark:border-white/[0.08]">
                    <span>
                      Level {levelData.level} Drill {(quizIndex % levelData.exercises.length) + 1}{' '}
                      of {levelData.exercises.length}
                    </span>
                    <span>{activeExercise.topicTag}</span>
                  </div>

                  <p className="font-reading text-base font-medium text-[#1C1917] dark:text-[#F2EFE9] leading-relaxed">
                    {activeExercise.question}
                  </p>

                  <div className="space-y-2">
                    {activeExercise.options.map((opt, idx) => {
                      const answered = quizPicked !== null;
                      const isCorrect = idx === activeExercise.answer;
                      const isPicked = idx === quizPicked;

                      let cls =
                        'border-[#E6E1D6] dark:border-white/12 hover:bg-[#F6F4EF] dark:hover:bg-[#1D2026] text-[#1C1917] dark:text-[#F2EFE9]';
                      if (answered) {
                        if (isCorrect) {
                          cls =
                            'border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/35 text-emerald-900 dark:text-emerald-200';
                        } else if (isPicked) {
                          cls =
                            'border-red-400 bg-red-50/70 dark:bg-red-950/35 text-red-900 dark:text-red-200';
                        } else {
                          cls =
                            'border-[#E6E1D6]/60 dark:border-white/[0.06] text-[#78716C] dark:text-[#8C877E]';
                        }
                      }

                      return (
                        <button
                          key={idx}
                          type="button"
                          disabled={answered}
                          onClick={() => {
                            setQuizPicked(idx);
                            onRecordAnswer?.(idx === activeExercise.answer);
                          }}
                          className={`w-full text-left px-4 py-3 rounded-xl border text-sm transition-colors flex items-center justify-between gap-3 ${cls}`}
                        >
                          <span className="font-devanagari">{opt}</span>
                          {answered && isCorrect && (
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300 shrink-0">
                              <CheckCircle2 className="w-4 h-4" />
                              <span>Correct</span>
                            </span>
                          )}
                          {answered && isPicked && !isCorrect && (
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-700 dark:text-red-300 shrink-0">
                              <XCircle className="w-4 h-4" />
                              <span>Review</span>
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {quizPicked !== null && (
                    <div className="pt-3 border-t border-[#E6E1D6] dark:border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <p className="font-reading text-xs text-[#44403C] dark:text-[#D5D1C8] leading-relaxed">
                        {activeExercise.explanation}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setQuizPicked(null);
                          setQuizIndex((i) => (i + 1) % levelData.exercises.length);
                        }}
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-xl bg-[#1E3A8A] hover:bg-[#172D6B] dark:bg-[#2D4D9A] dark:hover:bg-[#3B6FD9] text-white shrink-0 self-end sm:self-auto"
                      >
                        <span>Next Question</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* SUB-TAB: LEVEL 1 STARTER VOCABULARY */}
              {levelSubTab === 'vocabulary' && levelData.vocabulary && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 min-w-0">
                  {levelData.vocabulary.map((word, idx) => {
                    const alreadySaved = flashcardWordSet.has(word.dev);
                    return (
                      <div
                        key={idx}
                        className="bg-white dark:bg-[#16181D] border border-[#E6E1D6] dark:border-white/[0.09] rounded-xl p-4 space-y-2 flex flex-col justify-between"
                      >
                        <div className="space-y-1">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="font-devanagari text-xl text-[#1C1917] dark:text-[#F2EFE9]">
                                {word.dev}
                              </p>
                              <p className="font-reading text-xs italic text-[#78716C] dark:text-[#A4A097]">
                                {word.iast} · {word.type}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => speakSanskritText(word.dev)}
                              title="Pronounce word"
                              className="p-1.5 rounded-lg text-[#57534E] dark:text-[#A4A097] hover:bg-[#F1EEE6] dark:hover:bg-[#1D2026]"
                            >
                              <Volume2 className="w-4 h-4" />
                            </button>
                          </div>
                          <p className="font-reading text-sm font-medium text-[#1C1917] dark:text-[#F2EFE9]">
                            {word.meaning}
                          </p>
                          <p className="font-reading text-xs text-[#57534E] dark:text-[#B8B3AA] leading-relaxed">
                            {word.note}
                          </p>
                        </div>

                        {onAddVocabFlashcard && (
                          <button
                            type="button"
                            disabled={alreadySaved}
                            onClick={() => onAddVocabFlashcard(word)}
                            className={`mt-2 w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                              alreadySaved
                                ? 'border-emerald-200 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/35 text-emerald-700 dark:text-emerald-300'
                                : 'border-[#E6E1D6] dark:border-white/12 text-[#1C1917] dark:text-[#F2EFE9] hover:bg-[#F1EEE6] dark:hover:bg-[#1D2026]'
                            }`}
                          >
                            {alreadySaved ? (
                              <>
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>In Flashcards</span>
                              </>
                            ) : (
                              <>
                                <Plus className="w-3.5 h-3.5" />
                                <span>Add to Flashcards</span>
                              </>
                            )}
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* SUB-TAB: ŚIKṢĀ & PHONETICS (Integrated into Level 1) */}
              {levelSubTab === 'shiksha' && selectedLevelNum === 1 && grammarBundle && (
                <div className="space-y-6 min-w-0">
                  <section className="bg-white dark:bg-[#16181D] border border-[#E6E1D6] dark:border-white/[0.09] rounded-2xl p-5 sm:p-6 space-y-4">
                    <div className="space-y-1">
                      <h2 className="font-display text-xl font-semibold text-[#1C1917] dark:text-[#F2EFE9]">
                        {grammarBundle.shiksha.title}
                      </h2>
                      <p className="font-reading text-sm text-[#57534E] dark:text-[#B8B3AA]">
                        {grammarBundle.shiksha.description}
                      </p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {grammarBundle.shiksha.principles.map((pr, idx) => (
                        <div
                          key={idx}
                          className="p-4 rounded-xl bg-[#FAF9F6] dark:bg-[#111317] border border-[#E6E1D6] dark:border-white/[0.08] space-y-1.5"
                        >
                          <h3 className="font-display text-base font-semibold text-[#1C1917] dark:text-[#F2EFE9]">
                            {pr.title}
                          </h3>
                          <p className="font-reading text-xs text-[#57534E] dark:text-[#B8B3AA] leading-relaxed">
                            {pr.body}
                          </p>
                        </div>
                      ))}
                    </div>
                  </section>

                  <section className="bg-white dark:bg-[#16181D] border border-[#E6E1D6] dark:border-white/[0.09] rounded-2xl p-5 sm:p-6 space-y-4">
                    <h2 className="font-display text-xl font-semibold text-[#1C1917] dark:text-[#F2EFE9]">
                      Vowels (स्वराः) — Tap to Pronounce
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {grammarBundle.shiksha.vowels.map((group, gIdx) => (
                        <div
                          key={gIdx}
                          className="p-4 rounded-xl bg-[#FAF9F6] dark:bg-[#111317] border border-[#E6E1D6] dark:border-white/[0.08] space-y-3"
                        >
                          <p className="text-xs font-semibold text-[#1E3A8A] dark:text-[#7BA4FF]">
                            {group.group}
                          </p>
                          <div className="space-y-2">
                            {group.items.map(([glyph, iast, place, desc], iIdx) => (
                              <button
                                key={iIdx}
                                type="button"
                                onClick={() => speakSanskritText(glyph)}
                                className="w-full text-left flex items-center justify-between gap-3 p-2.5 rounded-lg bg-white dark:bg-[#16181D] border border-[#E6E1D6]/80 dark:border-white/[0.07] hover:border-[#1E3A8A] dark:hover:border-[#6B96FF] transition-colors"
                              >
                                <div className="flex items-baseline gap-2.5 min-w-0">
                                  <span className="font-devanagari text-xl text-[#1C1917] dark:text-[#F2EFE9]">
                                    {glyph}
                                  </span>
                                  <span className="font-reading text-xs italic text-[#57534E] dark:text-[#A4A097]">
                                    {iast}
                                  </span>
                                </div>
                                <div className="text-right min-w-0">
                                  <p className="text-[11px] font-medium text-[#1C1917] dark:text-[#F2EFE9] truncate">
                                    {place}
                                  </p>
                                  <p className="text-[11px] text-[#78716C] dark:text-[#8C877E] truncate">
                                    {desc}
                                  </p>
                                </div>
                              </button>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>

                  <section className="bg-white dark:bg-[#16181D] border border-[#E6E1D6] dark:border-white/[0.09] rounded-2xl p-5 sm:p-6 space-y-4">
                    <h2 className="font-display text-xl font-semibold text-[#1C1917] dark:text-[#F2EFE9]">
                      Consonants by Articulation Place (स्थानम्)
                    </h2>
                    <div className="space-y-3">
                      {grammarBundle.shiksha.consonantRows.map((row, idx) => (
                        <div
                          key={idx}
                          className="p-4 rounded-xl bg-[#FAF9F6] dark:bg-[#111317] border border-[#E6E1D6] dark:border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div className="space-y-0.5">
                            <p className="text-xs font-semibold text-[#1E3A8A] dark:text-[#7BA4FF]">
                              {row.place}
                            </p>
                            <p className="font-reading text-xs text-[#57534E] dark:text-[#B8B3AA]">
                              {row.detail}
                            </p>
                          </div>
                          <div className="flex flex-wrap items-center gap-2">
                            {row.row.split(/\s+/).map((char, cIdx) => {
                              const label = row.labels.split(/\s+/)[cIdx] ?? '';
                              return (
                                <button
                                  key={cIdx}
                                  type="button"
                                  onClick={() => speakSanskritText(char)}
                                  className="px-3 py-1.5 rounded-lg bg-white dark:bg-[#16181D] border border-[#E6E1D6] dark:border-white/12 hover:border-[#1E3A8A] dark:hover:border-[#6B96FF] text-center min-w-[52px] transition-colors"
                                >
                                  <span className="block font-devanagari text-lg text-[#1C1917] dark:text-[#F2EFE9]">
                                    {char}
                                  </span>
                                  <span className="block text-[10px] text-[#78716C] dark:text-[#A4A097]">
                                    {label}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
                      {grammarBundle.shiksha.otherSounds.map((os, idx) => (
                        <div
                          key={idx}
                          className="p-4 rounded-xl bg-[#FAF9F6] dark:bg-[#111317] border border-[#E6E1D6] dark:border-white/[0.08] space-y-1.5"
                        >
                          <p className="text-xs font-semibold text-[#1C1917] dark:text-[#F2EFE9]">
                            {os.category}
                          </p>
                          <p className="font-devanagari text-lg text-[#1E3A8A] dark:text-[#7BA4FF]">
                            {os.forms}
                          </p>
                          <p className="text-xs italic text-[#78716C] dark:text-[#A4A097]">
                            {os.iast}
                          </p>
                          <p className="font-reading text-xs text-[#57534E] dark:text-[#B8B3AA]">
                            {os.notes}
                          </p>
                        </div>
                      ))}
                    </div>
                  </section>

                  {grammarBundle.shiksha.quiz.length > 0 && (
                    <section className="bg-white dark:bg-[#16181D] border border-[#E6E1D6] dark:border-white/[0.09] rounded-2xl p-5 sm:p-6 space-y-4">
                      {(() => {
                        const q =
                          grammarBundle.shiksha.quiz[
                            shikshaQuizIdx % grammarBundle.shiksha.quiz.length
                          ];
                        return (
                          <>
                            <div className="flex items-center justify-between text-xs text-[#78716C] dark:text-[#A4A097] tabular-nums">
                              <span>
                                Śikṣā Quick Check{' '}
                                {(shikshaQuizIdx % grammarBundle.shiksha.quiz.length) + 1} of{' '}
                                {grammarBundle.shiksha.quiz.length}
                              </span>
                            </div>
                            <p className="font-reading text-base font-medium text-[#1C1917] dark:text-[#F2EFE9]">
                              {q.question}
                            </p>
                            <div className="space-y-2">
                              {q.options.map((opt, idx) => {
                                const answered = shikshaQuizPicked !== null;
                                const correct = idx === q.answer;
                                const picked = idx === shikshaQuizPicked;
                                let cls =
                                  'border-[#E6E1D6] dark:border-white/12 hover:bg-[#F6F4EF] dark:hover:bg-[#1D2026] text-[#1C1917] dark:text-[#F2EFE9]';
                                if (answered) {
                                  if (correct) {
                                    cls =
                                      'border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/35 text-emerald-900 dark:text-emerald-200';
                                  } else if (picked) {
                                    cls =
                                      'border-red-400 bg-red-50/70 dark:bg-red-950/35 text-red-900 dark:text-red-200';
                                  }
                                }
                                return (
                                  <button
                                    key={idx}
                                    type="button"
                                    disabled={answered}
                                    onClick={() => setShikshaQuizPicked(idx)}
                                    className={`w-full text-left px-4 py-2.5 rounded-xl border text-sm transition-colors ${cls}`}
                                  >
                                    {opt}
                                  </button>
                                );
                              })}
                            </div>
                            {shikshaQuizPicked !== null && (
                              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-[#E6E1D6] dark:border-white/[0.08]">
                                <p className="text-xs text-[#44403C] dark:text-[#D5D1C8]">
                                  {q.explanation}
                                </p>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setShikshaQuizPicked(null);
                                    setShikshaQuizIdx(
                                      (i) => (i + 1) % grammarBundle.shiksha.quiz.length,
                                    );
                                  }}
                                  className="px-3.5 py-1.5 text-xs font-medium rounded-lg bg-[#1E3A8A] text-white shrink-0 self-end sm:self-auto"
                                >
                                  Next
                                </button>
                              </div>
                            )}
                          </>
                        );
                      })()}
                    </section>
                  )}
                </div>
              )}

              {/* SUB-TAB: SENTENCE LAB & VĀKYARACANĀ (Integrated into Levels 2–3) */}
              {levelSubTab === 'sentenceLab' &&
                (selectedLevelNum === 2 || selectedLevelNum === 3) &&
                grammarBundle && (
                  <div className="space-y-6 min-w-0">
                    <section className="bg-white dark:bg-[#16181D] border border-[#E6E1D6] dark:border-white/[0.09] rounded-2xl p-5 sm:p-6 space-y-5">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <h2 className="font-display text-xl font-semibold text-[#1C1917] dark:text-[#F2EFE9]">
                            {grammarBundle.sentenceLab.title}
                          </h2>
                          <p className="font-reading text-xs text-[#57534E] dark:text-[#B8B3AA]">
                            Vibhakti endings preserve exact subject/object roles regardless of word
                            order.
                          </p>
                        </div>
                        <HighlightedSelect
                          id="sentence-lab-select"
                          label="Pattern Example"
                          countHint={`${grammarBundle.sentenceLab.examples.length} patterns`}
                          value={activeSentenceExample?.id ?? ''}
                          onChange={setSelectedSentenceExampleId}
                          className="w-full sm:w-64"
                          selectClassName="py-1.5 text-xs"
                        >
                          {grammarBundle.sentenceLab.examples.map((ex) => (
                            <option key={ex.id} value={ex.id}>
                              {ex.label}
                            </option>
                          ))}
                        </HighlightedSelect>
                      </div>

                      {activeSentenceExample && (
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                          <div className="lg:col-span-7 space-y-3">
                            {activeSentenceExample.sentences.map((s, idx) => (
                              <div
                                key={idx}
                                className="p-4 rounded-xl bg-[#FAF9F6] dark:bg-[#111317] border border-[#E6E1D6] dark:border-white/[0.08] space-y-1"
                              >
                                <div className="flex items-start justify-between gap-2">
                                  <p className="font-devanagari text-lg text-[#1C1917] dark:text-[#F2EFE9]">
                                    {s.sa}
                                  </p>
                                  <button
                                    type="button"
                                    onClick={() => speakSanskritText(s.sa)}
                                    className="p-1.5 rounded-lg text-[#57534E] dark:text-[#A4A097] hover:bg-[#E6E1D6]/40"
                                  >
                                    <Volume2 className="w-4 h-4" />
                                  </button>
                                </div>
                                <p className="text-xs italic text-[#78716C] dark:text-[#A4A097]">
                                  {s.iast}
                                </p>
                                <p className="font-reading text-xs text-[#44403C] dark:text-[#D5D1C8]">
                                  {s.note}
                                </p>
                              </div>
                            ))}
                          </div>
                          <div className="lg:col-span-5 p-4 rounded-xl bg-[#FAF9F6] dark:bg-[#111317] border border-[#E6E1D6] dark:border-white/[0.08] space-y-3">
                            <p className="text-xs font-semibold text-[#1E3A8A] dark:text-[#7BA4FF]">
                              Word Roles — “{activeSentenceExample.meaning}”
                            </p>
                            <div className="space-y-2.5">
                              {Object.entries(activeSentenceExample.words).map(([word, info]) => (
                                <div
                                  key={word}
                                  className="pb-2 border-b border-[#E6E1D6]/70 dark:border-white/[0.06] last:border-0 last:pb-0"
                                >
                                  <p className="font-devanagari text-base text-[#1C1917] dark:text-[#F2EFE9]">
                                    {word}{' '}
                                    <span className="font-sans text-xs italic text-[#78716C] dark:text-[#A4A097]">
                                      ({info.iast} · {info.type})
                                    </span>
                                  </p>
                                  <p className="text-xs text-[#44403C] dark:text-[#D5D1C8]">
                                    {info.meaning} {info.grammar ? `— ${info.grammar}` : ''}
                                  </p>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      )}
                    </section>

                    <section className="bg-white dark:bg-[#16181D] border border-[#E6E1D6] dark:border-white/[0.09] rounded-2xl p-5 sm:p-6 space-y-4">
                      <div className="space-y-1">
                        <h2 className="font-display text-xl font-semibold text-[#1C1917] dark:text-[#F2EFE9]">
                          {grammarBundle.sentenceConstruction.title}
                        </h2>
                        <p className="font-reading text-xs text-[#57534E] dark:text-[#B8B3AA]">
                          {grammarBundle.sentenceConstruction.description}
                        </p>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {grammarBundle.sentenceConstruction.patterns.map((pat) => (
                          <div
                            key={pat.id}
                            className="p-4 rounded-xl bg-[#FAF9F6] dark:bg-[#111317] border border-[#E6E1D6] dark:border-white/[0.08] space-y-2"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <p className="text-sm font-semibold text-[#1C1917] dark:text-[#F2EFE9]">
                                  {pat.name}
                                </p>
                                <p className="font-devanagari text-xs text-[#1E3A8A] dark:text-[#7BA4FF]">
                                  {pat.formula}
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => speakSanskritText(pat.example)}
                                className="p-1.5 rounded-lg text-[#57534E] dark:text-[#A4A097] hover:bg-[#E6E1D6]/40"
                              >
                                <Volume2 className="w-4 h-4" />
                              </button>
                            </div>
                            <p className="font-reading text-xs text-[#57534E] dark:text-[#B8B3AA]">
                              {pat.explanation}
                            </p>
                            <div className="p-3 rounded-lg bg-white dark:bg-[#16181D] border border-[#E6E1D6]/80 dark:border-white/[0.06] space-y-0.5">
                              <p className="font-devanagari text-base text-[#1C1917] dark:text-[#F2EFE9]">
                                {pat.example}
                              </p>
                              <p className="text-xs italic text-[#78716C] dark:text-[#A4A097]">
                                {pat.iast}
                              </p>
                              <p className="text-xs font-medium text-[#1C1917] dark:text-[#F2EFE9]">
                                {pat.meaning}
                              </p>
                              <p className="text-[11px] text-[#57534E] dark:text-[#B8B3AA] pt-1">
                                {pat.focus}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </section>
                  </div>
                )}

              {/* SUB-TAB: TEXT BRIDGE (Integrated into matching Levels) */}
              {levelSubTab === 'bridge' && activeBridgeModule && (
                <div className="space-y-5 min-w-0">
                  {bridgeModules.length > 1 && (
                    <section className="bg-white dark:bg-[#16181D] border border-[#E6E1D6] dark:border-white/[0.09] rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                      <HighlightedSelect
                        id="bridge-module-select"
                        label="Level Text Bridge Module"
                        countHint={`${bridgeModules.length} modules`}
                        value={activeBridgeModule.id}
                        onChange={(val) => {
                          setBridgeModuleId(val);
                          setBridgePicked(null);
                        }}
                        className="flex-1"
                      >
                        {bridgeModules.map((mod) => (
                          <option key={mod.id} value={mod.id}>
                            {mod.title} · {mod.sourceRef}
                          </option>
                        ))}
                      </HighlightedSelect>
                      <p className="text-xs text-[#78716C] dark:text-[#A4A097] shrink-0 pb-2">
                        <span className="font-devanagari text-sm text-[#1C1917] dark:text-[#F2EFE9] mr-1.5">
                          {BRIDGE_TIER_META[activeBridgeModule.level].sanskrit}
                        </span>
                        {activeBridgeModule.sourceRef}
                      </p>
                    </section>
                  )}

                  <article className="bg-white dark:bg-[#16181D] border border-[#E6E1D6] dark:border-white/[0.09] rounded-2xl p-5 sm:p-7 md:p-8 space-y-6 min-w-0">
            <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-[#E6E1D6] dark:border-white/[0.08]">
              <div className="space-y-1">
                <p className="text-xs font-medium text-[#78716C] dark:text-[#A4A097] tabular-nums">
                  Module 0{activeBridgeModule.order} · {BRIDGE_TIER_META[activeBridgeModule.level].title} ·{' '}
                  {activeBridgeModule.sourceRef}
                </p>
                <h2 className="font-display text-2xl font-semibold text-[#1C1917] dark:text-[#F2EFE9]">
                  {activeBridgeModule.title}
                </h2>
                <p className="font-devanagari text-sm text-[#57534E] dark:text-[#B8B3AA]">
                  {activeBridgeModule.sanskritTopic}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onToggleCompleteModule(activeBridgeModule.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-xl border transition-colors whitespace-nowrap shrink-0 ${
                  completedModuleIds.includes(activeBridgeModule.id)
                    ? 'border-emerald-200 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/35 text-emerald-700 dark:text-emerald-300'
                    : 'border-[#E6E1D6] dark:border-white/12 text-[#44403C] dark:text-[#D5D1C8] hover:bg-[#F1EEE6] dark:hover:bg-[#1D2026]'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>
                  {completedModuleIds.includes(activeBridgeModule.id)
                    ? 'Completed'
                    : 'Mark Complete'}
                </span>
              </button>
            </div>

            <p className="font-reading text-[15px] text-[#44403C] dark:text-[#D5D1C8] leading-relaxed">
              {activeBridgeModule.summary}
            </p>

            <div className="p-5 rounded-xl bg-[#F6F4EF] dark:bg-[#111317] border border-[#E6E1D6] dark:border-white/[0.08] space-y-2">
              <h3 className="text-xs font-semibold text-[#1E3A8A] dark:text-[#7BA4FF]">
                {activeBridgeModule.keyRuleTitle}
              </h3>
              <p className="font-reading text-sm text-[#1C1917] dark:text-[#F2EFE9] leading-relaxed">
                {activeBridgeModule.keyRuleExplanation}
              </p>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-display text-lg font-semibold text-[#1C1917] dark:text-[#F2EFE9]">
                  Scripture Examples
                </h3>
                <button
                  type="button"
                  onClick={() => setShowBridgeSplit((s) => !s)}
                  className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-medium rounded-lg border border-[#E6E1D6] dark:border-white/12 text-[#57534E] dark:text-[#D5D1C8]"
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>{showBridgeSplit ? 'Hide Breakdown' : 'Show Breakdown'}</span>
                </button>
              </div>
              <div className="divide-y divide-[#E6E1D6] dark:divide-white/[0.08] border border-[#E6E1D6] dark:border-white/[0.08] rounded-xl">
                {activeBridgeModule.examples.map((ex, idx) => (
                  <div key={idx} className="p-4 space-y-1.5">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p className="font-devanagari text-lg text-[#1C1917] dark:text-[#F2EFE9]">
                        {ex.devanagari}
                      </p>
                      <p className="font-reading text-xs italic text-[#78716C] dark:text-[#A4A097]">
                        {ex.iast}
                      </p>
                    </div>
                    {showBridgeSplit && (
                      <p className="text-xs text-[#1E3A8A] dark:text-[#7BA4FF] font-devanagari">
                        {ex.splitOrAnalysis}
                      </p>
                    )}
                    <p className="font-reading text-sm text-[#44403C] dark:text-[#D5D1C8]">
                      {ex.meaning}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {bridgeLinkedVerse && (
              <div className="pt-4 border-t border-[#E6E1D6] dark:border-white/[0.08] space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-medium text-[#78716C] dark:text-[#A4A097]">
                    Full Verse Context · {bridgeLinkedVerse.ref}
                  </p>
                  <button
                    type="button"
                    onClick={() => onOpenVerseInReader(activeBridgeModule.sourceTextId)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#1E3A8A] dark:text-[#7BA4FF] hover:underline"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Explore in Reader</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
                <p className="font-devanagari text-base text-[#1C1917] dark:text-[#F2EFE9] whitespace-pre-line leading-relaxed">
                  {bridgeLinkedVerse.devanagari}
                </p>
                <p className="font-reading text-xs text-[#57534E] dark:text-[#B8B3AA]">
                  {bridgeLinkedVerse.translation}
                </p>
              </div>
            )}

            <div className="pt-5 border-t border-[#E6E1D6] dark:border-white/[0.08] space-y-3">
              <h3 className="font-display text-lg font-semibold text-[#1C1917] dark:text-[#F2EFE9]">
                Module Check
              </h3>
              <p className="font-reading text-sm font-medium text-[#1C1917] dark:text-[#F2EFE9]">
                {activeBridgeModule.checkQuestion.prompt}
              </p>
              <div className="space-y-2">
                {activeBridgeModule.checkQuestion.options.map((opt, idx) => {
                  const answered = bridgePicked !== null;
                  const isCorrect = idx === activeBridgeModule.checkQuestion.correctIndex;
                  const isPicked = idx === bridgePicked;
                  let cls =
                    'border-[#E6E1D6] dark:border-white/12 hover:bg-[#F6F4EF] dark:hover:bg-[#1D2026] text-[#1C1917] dark:text-[#F2EFE9]';
                  if (answered) {
                    if (isCorrect) {
                      cls =
                        'border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/35 text-emerald-900 dark:text-emerald-200';
                    } else if (isPicked) {
                      cls =
                        'border-red-400 bg-red-50/70 dark:bg-red-950/35 text-red-900 dark:text-red-200';
                    }
                  }
                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={answered}
                      onClick={() => {
                        setBridgePicked(idx);
                        if (idx === activeBridgeModule.checkQuestion.correctIndex) {
                          onToggleCompleteModule(activeBridgeModule.id, true);
                        }
                      }}
                      className={`w-full text-left px-4 py-3 rounded-xl border text-sm transition-colors flex items-center justify-between gap-3 ${cls}`}
                    >
                      <span className="font-devanagari">{opt}</span>
                    </button>
                  );
                })}
              </div>
              {bridgePicked !== null && (
                <p className="font-reading text-xs text-[#57534E] dark:text-[#B8B3AA]">
                  {activeBridgeModule.checkQuestion.explanation}
                </p>
              )}
            </div>

            <div className="pt-4 border-t border-[#E6E1D6] dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() =>
                  onPracticeTopic(activeBridgeModule.practiceTopic, activeBridgeModule.level)
                }
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-xl bg-[#1E3A8A] hover:bg-[#172D6B] dark:bg-[#2D4D9A] dark:hover:bg-[#3B6FD9] text-white transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                <span>
                  Practice {activeBridgeModule.practiceTopic} Drills (
                  {BRIDGE_TIER_META[activeBridgeModule.level].title})
                </span>
              </button>
            </div>
                  </article>
                </div>
              )}
            </>
          ) : null}
        </div>
      )}

      {/* MODE 5: DAY-TO-DAY SPOKEN DIALOGUES & CORRESPONDENCE (संभाषणम् & पत्रव्यवहारः) */}
      {workspaceMode === 'communication' && commPack && (
        <div className="space-y-5 min-w-0">
          {/* Control Strip: Spoken Dialogues vs Letters & Messages + Highlighted Dropdown */}
          <section className="bg-white dark:bg-[#16181D] border border-[#E6E1D6] dark:border-white/[0.09] rounded-2xl p-4 sm:p-5 space-y-4 min-w-0">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="inline-flex items-center p-1 bg-[#F1EEE6] dark:bg-[#111317] rounded-xl self-start">
                <button
                  type="button"
                  onClick={() => setCommSubMode('dialogues')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                    commSubMode === 'dialogues'
                      ? 'bg-white dark:bg-[#22252C] text-[#1C1917] dark:text-[#F2EFE9] shadow-xs'
                      : 'text-[#57534E] dark:text-[#A4A097] hover:text-[#1C1917] dark:hover:text-[#F2EFE9]'
                  }`}
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>Spoken Conversations ({commPack.dialogues.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setCommSubMode('letters')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                    commSubMode === 'letters'
                      ? 'bg-white dark:bg-[#22252C] text-[#1C1917] dark:text-[#F2EFE9] shadow-xs'
                      : 'text-[#57534E] dark:text-[#A4A097] hover:text-[#1C1917] dark:hover:text-[#F2EFE9]'
                  }`}
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>Letters &amp; Messages ({commPack.letters.length})</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => setHideCommEnglish((v) => !v)}
                className={`inline-flex items-center gap-1.5 text-xs font-medium transition-colors self-start sm:self-auto ${
                  hideCommEnglish
                    ? 'text-[#1E3A8A] dark:text-[#7BA4FF]'
                    : 'text-[#57534E] dark:text-[#A4A097] hover:text-[#1C1917] dark:hover:text-[#F2EFE9]'
                }`}
              >
                {hideCommEnglish ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                <span>{hideCommEnglish ? 'English Hidden (Speaking Drill)' : 'Hide English'}</span>
              </button>
            </div>

            {commSubMode === 'dialogues' && activeDialogue && (
              <HighlightedSelect
                id="comm-dialogue-select"
                label="Everyday Scenario"
                countHint={`${commPack.dialogues.length} conversations`}
                value={activeDialogue.id}
                onChange={setSelectedDialogueId}
              >
                {commPack.dialogues.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.levelLabel} · {d.title} ({d.sanskritTitle})
                  </option>
                ))}
              </HighlightedSelect>
            )}

            {commSubMode === 'letters' && activeLetter && (
              <HighlightedSelect
                id="comm-letter-select"
                label="Correspondence Format"
                countHint={`${commPack.letters.length} templates`}
                value={activeLetter.id}
                onChange={setSelectedLetterId}
              >
                {commPack.letters.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.title} · {l.sanskritTitle}
                  </option>
                ))}
              </HighlightedSelect>
            )}
          </section>

          {/* Spoken Dialogue Stage */}
          {commSubMode === 'dialogues' && activeDialogue && (
            <article className="bg-white dark:bg-[#16181D] border border-[#E6E1D6] dark:border-white/[0.09] rounded-2xl p-5 sm:p-7 space-y-6 min-w-0">
              <header className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[#E6E1D6] dark:border-white/[0.08]">
                <div className="space-y-1 min-w-0">
                  <p className="text-xs font-medium text-[#78716C] dark:text-[#A4A097]">
                    {activeDialogue.levelLabel} · Constructed Practice Dialogue
                  </p>
                  <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#1C1917] dark:text-[#F2EFE9]">
                    {activeDialogue.title} —{' '}
                    <span className="font-devanagari">{activeDialogue.sanskritTitle}</span>
                  </h2>
                  <p className="font-reading text-sm text-[#57534E] dark:text-[#B8B3AA]">
                    {activeDialogue.setting}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedLevelNum(activeDialogue.levelNum);
                    setWorkspaceMode('course');
                  }}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#1E3A8A] dark:text-[#7BA4FF] hover:underline shrink-0"
                >
                  <span>Open Level {activeDialogue.levelNum} Lessons</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </header>

              <div className="divide-y divide-[#E6E1D6]/70 dark:divide-white/[0.06]">
                {activeDialogue.lines.map((line, idx) => (
                  <div key={idx} className="py-4 first:pt-0 last:pb-0 space-y-1.5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1 min-w-0">
                        <p className="text-xs font-semibold text-[#1E3A8A] dark:text-[#8FB0FF]">
                          <span className="font-devanagari mr-1.5">{line.speakerSa}</span>
                          {!hideCommEnglish && (
                            <span className="font-normal text-[#78716C] dark:text-[#A4A097]">
                              ({line.speakerEn})
                            </span>
                          )}
                        </p>
                        <p className="font-devanagari text-lg sm:text-xl text-[#1C1917] dark:text-[#F2EFE9] leading-relaxed">
                          {line.sa}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => speakSanskritText(line.sa)}
                        title="Listen to pronunciation"
                        aria-label="Listen to line pronunciation"
                        className="p-2 rounded-lg text-[#57534E] dark:text-[#A4A097] hover:bg-[#F1EEE6] dark:hover:bg-[#1D2026] shrink-0"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    </div>

                    {!hideCommEnglish && (
                      <div className="space-y-1">
                        <p className="text-xs italic text-[#78716C] dark:text-[#A4A097]">
                          {line.iast}
                        </p>
                        <p className="font-reading text-sm text-[#44403C] dark:text-[#D5D1C8]">
                          {line.en}
                        </p>
                        {line.grammarNote && (
                          <p className="text-xs text-[#78716C] dark:text-[#8C877E]">
                            {line.grammarNote}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {activeDialogue.keyPhrases.length > 0 && (
                <div className="pt-4 border-t border-[#E6E1D6] dark:border-white/[0.08] space-y-3">
                  <h3 className="text-xs font-semibold text-[#78716C] dark:text-[#A4A097]">
                    Useful Expressions to Remember
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {activeDialogue.keyPhrases.map((kp, pIdx) => {
                      const saved = flashcardWordSet.has(kp.sa);
                      return (
                        <div
                          key={pIdx}
                          className="p-3.5 rounded-xl bg-[#FAF9F6] dark:bg-[#111317] border border-[#E6E1D6] dark:border-white/[0.08] flex flex-col justify-between gap-2.5"
                        >
                          <div className="space-y-1">
                            <div className="flex items-start justify-between gap-2">
                              <p className="font-devanagari text-base text-[#1C1917] dark:text-[#F2EFE9]">
                                {kp.sa}
                              </p>
                              <button
                                type="button"
                                onClick={() => speakSanskritText(kp.sa)}
                                className="p-1 rounded text-[#57534E] dark:text-[#A4A097] hover:bg-[#E6E1D6]/40 shrink-0"
                                title="Pronounce phrase"
                              >
                                <Volume2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            <p className="text-[11px] italic text-[#78716C] dark:text-[#A4A097]">
                              {kp.iast}
                            </p>
                            <p className="text-xs font-medium text-[#1C1917] dark:text-[#F2EFE9]">
                              {kp.en}
                            </p>
                            <p className="text-[11px] text-[#57534E] dark:text-[#B8B3AA]">
                              {kp.usage}
                            </p>
                          </div>

                          {onAddVocabFlashcard && (
                            <button
                              type="button"
                              disabled={saved}
                              onClick={() =>
                                onAddVocabFlashcard({
                                  dev: kp.sa,
                                  iast: kp.iast,
                                  meaning: kp.en,
                                  type: 'Spoken Phrase',
                                  note: kp.usage,
                                })
                              }
                              className={`w-full inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                                saved
                                  ? 'border-emerald-200 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/35 text-emerald-700 dark:text-emerald-300'
                                  : 'border-[#E6E1D6] dark:border-white/12 text-[#1C1917] dark:text-[#F2EFE9] hover:bg-[#F1EEE6] dark:hover:bg-[#1D2026]'
                              }`}
                            >
                              {saved ? (
                                <>
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  <span>In Flashcards</span>
                                </>
                              ) : (
                                <>
                                  <Plus className="w-3.5 h-3.5" />
                                  <span>Add to Flashcards</span>
                                </>
                              )}
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </article>
          )}

          {/* Day-to-Day Letters & Messages Stage */}
          {commSubMode === 'letters' && activeLetter && (
            <article className="bg-white dark:bg-[#16181D] border border-[#E6E1D6] dark:border-white/[0.09] rounded-2xl p-5 sm:p-7 space-y-6 min-w-0">
              <header className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[#E6E1D6] dark:border-white/[0.08]">
                <div className="space-y-1 min-w-0">
                  <p className="text-xs font-medium text-[#78716C] dark:text-[#A4A097]">
                    {activeLetter.register}
                  </p>
                  <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#1C1917] dark:text-[#F2EFE9]">
                    {activeLetter.title} —{' '}
                    <span className="font-devanagari">{activeLetter.sanskritTitle}</span>
                  </h2>
                  <p className="font-reading text-sm text-[#57534E] dark:text-[#B8B3AA]">
                    {activeLetter.context}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedLevelNum(activeLetter.levelNum);
                    setWorkspaceMode('course');
                  }}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#1E3A8A] dark:text-[#7BA4FF] hover:underline shrink-0"
                >
                  <span>Open Level {activeLetter.levelNum} Correspondence</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </header>

              {/* Formatted Letter Sheet */}
              <div className="rounded-xl bg-[#FAF9F6] dark:bg-[#111317] border border-[#E6E1D6] dark:border-white/[0.08] p-4 sm:p-6 divide-y divide-[#E6E1D6]/70 dark:divide-white/[0.06]">
                {activeLetter.sections.map((sec, idx) => (
                  <div
                    key={idx}
                    className={`py-3.5 first:pt-0 last:pb-0 space-y-1 ${
                      sec.role === 'header' || sec.role === 'signature'
                        ? 'sm:text-right'
                        : 'text-left'
                    }`}
                  >
                    <div
                      className={`flex items-start gap-2 ${
                        sec.role === 'header' || sec.role === 'signature'
                          ? 'sm:justify-end'
                          : 'justify-between'
                      }`}
                    >
                      <div className="space-y-0.5 min-w-0">
                        <p className="text-[11px] font-semibold text-[#1E3A8A] dark:text-[#8FB0FF]">
                          {sec.roleLabel}
                        </p>
                        <p className="font-devanagari text-base sm:text-lg text-[#1C1917] dark:text-[#F2EFE9] leading-relaxed whitespace-pre-line">
                          {sec.sa}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => speakSanskritText(sec.sa)}
                        title="Listen to section"
                        className="p-1.5 rounded-lg text-[#57534E] dark:text-[#A4A097] hover:bg-[#E6E1D6]/40 shrink-0"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    </div>

                    {!hideCommEnglish && (
                      <div className="space-y-0.5">
                        <p className="text-xs italic text-[#78716C] dark:text-[#A4A097]">
                          {sec.iast}
                        </p>
                        <p className="font-reading text-sm text-[#44403C] dark:text-[#D5D1C8]">
                          {sec.en}
                        </p>
                        {sec.grammarNote && (
                          <p className="text-xs text-[#78716C] dark:text-[#8C877E]">
                            {sec.grammarNote}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Reusable Correspondence Frames */}
              {activeLetter.reusableFrames.length > 0 && (
                <div className="pt-2 space-y-3">
                  <h3 className="text-xs font-semibold text-[#78716C] dark:text-[#A4A097]">
                    Reusable Letter &amp; Message Phrases
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {activeLetter.reusableFrames.map((rf, rIdx) => {
                      const saved = flashcardWordSet.has(rf.sa);
                      return (
                        <div
                          key={rIdx}
                          className="p-3.5 rounded-xl bg-[#FAF9F6] dark:bg-[#111317] border border-[#E6E1D6] dark:border-white/[0.08] flex flex-col justify-between gap-2.5"
                        >
                          <div className="space-y-1">
                            <p className="font-devanagari text-base text-[#1C1917] dark:text-[#F2EFE9]">
                              {rf.sa}
                            </p>
                            <p className="text-[11px] italic text-[#78716C] dark:text-[#A4A097]">
                              {rf.iast}
                            </p>
                            <p className="text-xs font-medium text-[#1C1917] dark:text-[#F2EFE9]">
                              {rf.en}
                            </p>
                            <p className="text-[11px] text-[#57534E] dark:text-[#B8B3AA]">
                              {rf.usage}
                            </p>
                          </div>

                          {onAddVocabFlashcard && (
                            <button
                              type="button"
                              disabled={saved}
                              onClick={() =>
                                onAddVocabFlashcard({
                                  dev: rf.sa,
                                  iast: rf.iast,
                                  meaning: rf.en,
                                  type: 'Correspondence',
                                  note: rf.usage,
                                })
                              }
                              className={`w-full inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                                saved
                                  ? 'border-emerald-200 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/35 text-emerald-700 dark:text-emerald-300'
                                  : 'border-[#E6E1D6] dark:border-white/12 text-[#1C1917] dark:text-[#F2EFE9] hover:bg-[#F1EEE6] dark:hover:bg-[#1D2026]'
                              }`}
                            >
                              {saved ? (
                                <>
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  <span>In Flashcards</span>
                                </>
                              ) : (
                                <>
                                  <Plus className="w-3.5 h-3.5" />
                                  <span>Add to Flashcards</span>
                                </>
                              )}
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </article>
          )}
        </div>
      )}
    </div>
  );
}
