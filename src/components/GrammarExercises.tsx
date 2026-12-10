import {useEffect, useMemo, useState} from 'react';
import {CheckCircle2, ChevronRight, Loader2, Sparkles, XCircle} from 'lucide-react';
import {
  fetchAllLevelExercises,
  fetchGrammarReferenceBundle,
} from '../data/learningLoader';
import type {GrammarReferenceBundle, LearningExercise} from '../types/learning';
import type {DifficultyLevel, ExerciseTopic, GrammarQuestion} from '../types/sanskrit';
import HighlightedSelect from './HighlightedSelect';

interface GrammarExercisesProps {
  questions: GrammarQuestion[];
  onAddGeneratedQuestions: (newQuestions: GrammarQuestion[]) => void;
  stats: {attempted: number; correct: number; streak: number};
  onRecordAnswer: (isCorrect: boolean) => void;
  initialFilter?: {topic: 'All' | ExerciseTopic; level: 'All' | DifficultyLevel} | null;
}

type GrammarMode = 'drills' | 'tables';
type DrillBank = 'all' | 'course' | 'scripture';

interface UnifiedDrillItem {
  id: string;
  sourceKind: 'course' | 'scripture';
  levelNum?: number;
  topicLabel: string;
  level: DifficultyLevel;
  sourceRef: string;
  prompt: string;
  sanskritFocus?: string;
  iastFocus?: string;
  options: string[];
  correctIndex: number;
  ruleName?: string;
  explanation: string;
}

export default function GrammarExercises({
  questions,
  onAddGeneratedQuestions,
  stats,
  onRecordAnswer,
  initialFilter,
}: GrammarExercisesProps) {
  const [grammarMode, setGrammarMode] = useState<GrammarMode>('drills');
  const [drillBank, setDrillBank] = useState<DrillBank>('all');
  const [courseLevelFilter, setCourseLevelFilter] = useState<number | 'all'>('all');

  const [topicFilter, setTopicFilter] = useState<'All' | ExerciseTopic>(
    initialFilter?.topic ?? 'All',
  );
  const [levelFilter, setLevelFilter] = useState<'All' | DifficultyLevel>(
    initialFilter?.level ?? 'All',
  );
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);

  const [courseExercises, setCourseExercises] = useState<LearningExercise[]>([]);
  const [grammarBundle, setGrammarBundle] = useState<GrammarReferenceBundle | null>(null);

  // Interactive Paradigms state
  const [selectedNounId, setSelectedNounId] = useState<string>('rama');
  const [selectedVerbId, setSelectedVerbId] = useState<string>('bhu');
  const [selectedLakara, setSelectedLakara] = useState<string>('');

  // AI Drill Generator state
  const [genCorpus, setGenCorpus] = useState('Bhagavad Gītā & Mukhyopaniṣads');
  const [genDifficulty, setGenDifficulty] = useState<DifficultyLevel>('intermediate');
  const [isGenerating, setIsGenerating] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchAllLevelExercises()
      .then((list) => {
        if (!cancelled) setCourseExercises(list);
      })
      .catch(() => {
        // Fallback silently to scripture drills if static file unavailable
      });

    fetchGrammarReferenceBundle()
      .then((bundle) => {
        if (cancelled) return;
        setGrammarBundle(bundle);
        if (bundle.paradigms.nouns[0]) setSelectedNounId(bundle.paradigms.nouns[0].id);
        if (bundle.paradigms.verbs[0]) {
          setSelectedVerbId(bundle.paradigms.verbs[0].id);
          const keys = Object.keys(bundle.paradigms.verbs[0].forms_by_lakara ?? {});
          setSelectedLakara(keys[0] ?? bundle.paradigms.verbs[0].lakara);
        }
      })
      .catch(() => {
        // Optional tables bundle
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (initialFilter) {
      setGrammarMode('drills');
      setDrillBank('scripture');
      setTopicFilter(initialFilter.topic);
      setLevelFilter(initialFilter.level);
      setCurrentIdx(0);
      setSelectedOption(null);
    }
  }, [initialFilter]);

  const unifiedDrills = useMemo<UnifiedDrillItem[]>(() => {
    const scriptureItems: UnifiedDrillItem[] = questions.map((q) => ({
      id: q.id,
      sourceKind: 'scripture',
      topicLabel: q.topic,
      level: q.level ?? 'intermediate',
      sourceRef: q.sourceRef,
      prompt: q.prompt,
      sanskritFocus: q.sanskritFocus,
      iastFocus: q.iastFocus,
      options: q.options,
      correctIndex: q.correctIndex,
      ruleName: q.ruleName,
      explanation: q.explanation,
    }));

    const courseItems: UnifiedDrillItem[] = courseExercises.map((ex) => ({
      id: ex.id,
      sourceKind: 'course',
      levelNum: ex.level,
      topicLabel: ex.topicTag,
      level: ex.tier,
      sourceRef: ex.levelTitle,
      prompt: ex.question,
      options: ex.options,
      correctIndex: ex.answer,
      explanation: ex.explanation,
    }));

    return [...scriptureItems, ...courseItems];
  }, [questions, courseExercises]);

  const filteredQuestions = useMemo(() => {
    return unifiedDrills.filter((q) => {
      if (drillBank === 'scripture' && q.sourceKind !== 'scripture') return false;
      if (drillBank === 'course' && q.sourceKind !== 'course') return false;
      if (drillBank === 'course' && courseLevelFilter !== 'all' && q.levelNum !== courseLevelFilter) {
        return false;
      }
      if (levelFilter !== 'All' && q.level !== levelFilter) return false;
      if (topicFilter !== 'All') {
        if (q.sourceKind === 'scripture' && q.topicLabel !== topicFilter) return false;
        if (q.sourceKind === 'course' && !q.topicLabel.toLowerCase().includes(topicFilter.toLowerCase().slice(0, 4))) {
          return false;
        }
      }
      return true;
    });
  }, [unifiedDrills, drillBank, courseLevelFilter, levelFilter, topicFilter]);

  const safeIndex = filteredQuestions.length > 0 ? currentIdx % filteredQuestions.length : 0;
  const currentQuestion = filteredQuestions[safeIndex] ?? null;

  const activeNoun = useMemo(() => {
    const list = grammarBundle?.paradigms.nouns ?? [];
    return list.find((n) => n.id === selectedNounId) ?? list[0] ?? null;
  }, [grammarBundle, selectedNounId]);

  const activeVerb = useMemo(() => {
    const list = grammarBundle?.paradigms.verbs ?? [];
    return list.find((v) => v.id === selectedVerbId) ?? list[0] ?? null;
  }, [grammarBundle, selectedVerbId]);

  const activeVerbLakaraKeys = useMemo(() => {
    if (!activeVerb) return [];
    return Object.keys(activeVerb.forms_by_lakara ?? {});
  }, [activeVerb]);

  const activeVerbRows = useMemo(() => {
    if (!activeVerb) return [];
    if (activeVerb.forms_by_lakara && activeVerb.forms_by_lakara[selectedLakara]) {
      return activeVerb.forms_by_lakara[selectedLakara];
    }
    return activeVerb.forms;
  }, [activeVerb, selectedLakara]);

  const handleSelectOption = (optionIndex: number) => {
    if (selectedOption !== null || !currentQuestion) return;
    setSelectedOption(optionIndex);
    onRecordAnswer(optionIndex === currentQuestion.correctIndex);
  };

  const handleNext = () => {
    setSelectedOption(null);
    setCurrentIdx((prev) =>
      filteredQuestions.length > 0 ? (prev + 1) % filteredQuestions.length : 0,
    );
  };

  const handleGenerateSet = async () => {
    setIsGenerating(true);
    setGenError(null);
    try {
      const res = await fetch('/api/generate-exercise', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          topic: topicFilter === 'All' ? 'mixed' : topicFilter.toLowerCase(),
          corpus: genCorpus,
          difficulty:
            genDifficulty === 'beginner'
              ? 'foundational'
              : genDifficulty === 'advanced'
                ? 'scholarly'
                : 'intermediate',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not generate practice set.');
      }
      if (Array.isArray(data.questions) && data.questions.length > 0) {
        const tagged = data.questions.map((q: GrammarQuestion) => ({
          ...q,
          level: genDifficulty,
        }));
        onAddGeneratedQuestions(tagged);
        setDrillBank('scripture');
        setLevelFilter(genDifficulty);
        setCurrentIdx(0);
        setSelectedOption(null);
      }
    } catch (err) {
      setGenError(err instanceof Error ? err.message : 'Unable to generate exercises.');
    } finally {
      setIsGenerating(false);
    }
  };

  const accuracyPct = stats.attempted > 0 ? Math.round((stats.correct / stats.attempted) * 100) : 0;

  return (
    <div className="space-y-6 min-w-0">
      {/* Header & Practice Metrics */}
      <section className="bg-white dark:bg-[#16181D] border border-[#E6E1D6] dark:border-white/[0.09] rounded-2xl p-4 sm:p-6 md:p-7 space-y-5 min-w-0">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-1.5 min-w-0">
            <p className="text-xs font-medium text-[#78716C] dark:text-[#A4A097] tabular-nums">
              {unifiedDrills.length} drills ready · {stats.attempted} answered · {accuracyPct}%
              accuracy · {stats.streak} streak
            </p>
            <h1
              className="font-display text-2xl md:text-3xl font-semibold text-[#1C1917] dark:text-[#F2EFE9]"
              style={{textWrap: 'balance'}}
            >
              Vyākaraṇa Drills &amp; Reference Tables
            </h1>
            <p className="font-reading text-sm text-[#57534E] dark:text-[#B8B3AA]">
              Master Subanta declensions, Tiṅanta conjugations, Sandhi, and Samāsa with 440+ graded questions and full paradigm tables.
            </p>
          </div>

          {/* Primary Grammar Mode Tabs */}
          <div className="flex flex-wrap items-center p-1 bg-[#F1EEE6] dark:bg-[#111317] rounded-xl self-start lg:self-auto max-w-full">
            <button
              type="button"
              onClick={() => setGrammarMode('drills')}
              className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                grammarMode === 'drills'
                  ? 'bg-white dark:bg-[#22252C] text-[#1C1917] dark:text-[#F2EFE9] shadow-xs'
                  : 'text-[#57534E] dark:text-[#A4A097]'
              }`}
            >
              Practice Drills ({unifiedDrills.length})
            </button>
            <button
              type="button"
              onClick={() => setGrammarMode('tables')}
              className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                grammarMode === 'tables'
                  ? 'bg-white dark:bg-[#22252C] text-[#1C1917] dark:text-[#F2EFE9] shadow-xs'
                  : 'text-[#57534E] dark:text-[#A4A097]'
              }`}
            >
              Vibhakti &amp; Lakāra Tables
            </button>
          </div>
        </div>

        {/* Drill Filter Controls */}
        {grammarMode === 'drills' && (
          <div className="space-y-3 pt-4 border-t border-[#E6E1D6] dark:border-white/[0.08]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              {/* Bank Segmented Switch */}
              <div className="flex flex-wrap items-center gap-1 p-1 bg-[#F1EEE6] dark:bg-[#111317] rounded-xl max-w-full">
                {(
                  [
                    ['all', 'All Banks'],
                    ['course', `10-Level Course (${courseExercises.length})`],
                    ['scripture', `Scripture Corpus (${questions.length})`],
                  ] as const
                ).map(([bank, label]) => (
                  <button
                    key={bank}
                    type="button"
                    onClick={() => {
                      setDrillBank(bank);
                      setCurrentIdx(0);
                      setSelectedOption(null);
                    }}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                      drillBank === bank
                        ? 'bg-white dark:bg-[#22252C] text-[#1C1917] dark:text-[#F2EFE9] shadow-xs'
                        : 'text-[#57534E] dark:text-[#A4A097]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {/* Level Segmented Tabs */}
              <div className="flex flex-wrap items-center p-1 bg-[#F1EEE6] dark:bg-[#111317] rounded-xl max-w-full">
                {(
                  [
                    ['All', 'All Levels'],
                    ['beginner', 'Beginner'],
                    ['intermediate', 'Intermediate'],
                    ['advanced', 'Advanced'],
                  ] as const
                ).map(([lvl, label]) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => {
                      setLevelFilter(lvl);
                      setCurrentIdx(0);
                      setSelectedOption(null);
                    }}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                      levelFilter === lvl
                        ? 'bg-white dark:bg-[#22252C] text-[#1C1917] dark:text-[#F2EFE9] shadow-xs'
                        : 'text-[#57534E] dark:text-[#A4A097]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              {/* Topic Filter Bar */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs text-[#78716C] dark:text-[#A4A097] mr-1">Topic:</span>
                {(['All', 'Sandhi', 'Vibhakti', 'Lakāra', 'Samāsa'] as const).map((topic) => (
                  <button
                    key={topic}
                    type="button"
                    onClick={() => {
                      setTopicFilter(topic);
                      setCurrentIdx(0);
                      setSelectedOption(null);
                    }}
                    className={`px-3 py-1.5 text-xs font-medium rounded-xl border transition-colors whitespace-nowrap shrink-0 ${
                      topicFilter === topic
                        ? 'border-[#1E3A8A] dark:border-[#6B96FF] bg-[#EEF2FA] dark:bg-[#1A243B] text-[#1E3A8A] dark:text-[#93B4FF]'
                        : 'border-[#E6E1D6] dark:border-white/12 text-[#57534E] dark:text-[#A4A097] hover:bg-[#F1EEE6] dark:hover:bg-[#1D2026]'
                    }`}
                  >
                    {topic}
                  </button>
                ))}
              </div>

              {drillBank === 'course' && (
                <HighlightedSelect
                  ariaLabel="Filter by course level"
                  value={courseLevelFilter}
                  onChange={(val) => {
                    setCourseLevelFilter(val === 'all' ? 'all' : Number(val));
                    setCurrentIdx(0);
                    setSelectedOption(null);
                  }}
                  selectClassName="py-1.5 text-xs"
                >
                  <option value="all">All 10 Levels</option>
                  {Array.from({length: 10}, (_, i) => i + 1).map((n) => (
                    <option key={n} value={n}>
                      Level {String(n).padStart(2, '0')}
                    </option>
                  ))}
                </HighlightedSelect>
              )}
            </div>
          </div>
        )}
      </section>

      {/* MODE A: INTERACTIVE DRILLS */}
      {grammarMode === 'drills' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Main Interactive Drill Stage */}
          <div className="lg:col-span-8">
            {currentQuestion ? (
              <div className="bg-white dark:bg-[#16181D] border border-[#E6E1D6] dark:border-white/[0.09] rounded-2xl p-5 sm:p-6 md:p-8 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#78716C] dark:text-[#A4A097] tabular-nums pb-4 border-b border-[#E6E1D6] dark:border-white/[0.08]">
                  <span className="capitalize">
                    Question {safeIndex + 1} of {filteredQuestions.length} ·{' '}
                    {currentQuestion.topicLabel} · {currentQuestion.level}
                  </span>
                  <span>{currentQuestion.sourceRef}</span>
                </div>

                <div className="space-y-3">
                  <p className="font-reading text-base font-medium text-[#1C1917] dark:text-[#F2EFE9] leading-relaxed">
                    {currentQuestion.prompt}
                  </p>
                  {currentQuestion.sanskritFocus && (
                    <div className="py-3.5 px-4 rounded-xl bg-[#F6F4EF] dark:bg-[#111317] border border-[#E6E1D6] dark:border-white/[0.08] space-y-1">
                      <p className="font-devanagari text-xl md:text-2xl text-[#1C1917] dark:text-[#F2EFE9]">
                        {currentQuestion.sanskritFocus}
                      </p>
                      {currentQuestion.iastFocus && (
                        <p className="font-reading text-xs italic text-[#78716C] dark:text-[#A4A097]">
                          {currentQuestion.iastFocus}
                        </p>
                      )}
                    </div>
                  )}
                </div>

                <div className="space-y-2.5">
                  {currentQuestion.options.map((option, idx) => {
                    const isAnswered = selectedOption !== null;
                    const isCorrect = idx === currentQuestion.correctIndex;
                    const isPicked = idx === selectedOption;

                    let styleClass =
                      'border-[#E6E1D6] dark:border-white/12 hover:bg-[#F6F4EF] dark:hover:bg-[#1D2026] text-[#1C1917] dark:text-[#F2EFE9]';
                    if (isAnswered) {
                      if (isCorrect) {
                        styleClass =
                          'border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/35 text-emerald-900 dark:text-emerald-200';
                      } else if (isPicked) {
                        styleClass =
                          'border-red-400 bg-red-50/70 dark:bg-red-950/35 text-red-900 dark:text-red-200';
                      } else {
                        styleClass =
                          'border-[#E6E1D6]/60 dark:border-white/[0.06] text-[#78716C] dark:text-[#8C877E]';
                      }
                    }

                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={isAnswered}
                        onClick={() => handleSelectOption(idx)}
                        className={`w-full text-left px-4 py-3.5 rounded-xl border text-sm transition-colors flex items-center justify-between gap-3 ${styleClass}`}
                      >
                        <span className="font-devanagari text-[15px]">{option}</span>
                        {isAnswered && isCorrect && (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300 shrink-0">
                            <CheckCircle2 className="w-4 h-4" />
                            <span>Correct</span>
                          </span>
                        )}
                        {isAnswered && isPicked && !isCorrect && (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-700 dark:text-red-300 shrink-0">
                            <XCircle className="w-4 h-4" />
                            <span>Incorrect</span>
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {selectedOption !== null && (
                  <div className="pt-4 border-t border-[#E6E1D6] dark:border-white/[0.08] space-y-4">
                    <div className="space-y-1.5">
                      {currentQuestion.ruleName && (
                        <p className="text-xs font-semibold text-[#1E3A8A] dark:text-[#7BA4FF]">
                          Rule: {currentQuestion.ruleName}
                        </p>
                      )}
                      <p className="font-reading text-sm text-[#44403C] dark:text-[#D5D1C8] leading-relaxed">
                        {currentQuestion.explanation}
                      </p>
                    </div>
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={handleNext}
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-xl bg-[#1E3A8A] hover:bg-[#172D6B] dark:bg-[#2D4D9A] dark:hover:bg-[#3B6FD9] text-white"
                      >
                        <span>Next Exercise</span>
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-white dark:bg-[#16181D] border border-[#E6E1D6] dark:border-white/[0.09] rounded-2xl p-10 text-center space-y-3">
                <p className="text-sm text-[#57534E] dark:text-[#B8B3AA]">
                  No exercises match this Topic + Level combination yet.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setDrillBank('all');
                    setTopicFilter('All');
                    setLevelFilter('All');
                    setCourseLevelFilter('all');
                  }}
                  className="text-xs font-medium text-[#1E3A8A] dark:text-[#7BA4FF] hover:underline"
                >
                  Show all exercises
                </button>
              </div>
            )}
          </div>

          {/* Right Zone: Custom Drill Generator */}
          <aside className="lg:col-span-4 bg-white dark:bg-[#16181D] border border-[#E6E1D6] dark:border-white/[0.09] rounded-2xl p-6 space-y-4">
            <div className="space-y-1">
              <h2 className="font-display text-lg font-semibold text-[#1C1917] dark:text-[#F2EFE9]">
                Generate Daily Drill Set
              </h2>
              <p className="font-reading text-xs text-[#78716C] dark:text-[#A4A097] leading-relaxed">
                Create 5 new grammar questions tailored to a specific scripture and level.
              </p>
            </div>

            <div className="space-y-3">
              <HighlightedSelect
                id="gen-corpus-select"
                label="Scripture Focus"
                countHint="4 corpora"
                value={genCorpus}
                onChange={setGenCorpus}
                selectClassName="text-xs"
              >
                <option value="Bhagavad Gītā & Mukhyopaniṣads">
                  Bhagavad Gītā &amp; Mukhyopaniṣads
                </option>
                <option value="Aṣṭāvakra Gītā">Aṣṭāvakra Gītā</option>
                <option value="Viṣṇu Sahasranāma">Viṣṇu Sahasranāma (Samāsa Focus)</option>
                <option value="Śrī Rudram & Chamakam">
                  Śrī Rudram &amp; Chamakam (Caturthī / Vedic)
                </option>
              </HighlightedSelect>

              <HighlightedSelect
                id="gen-level-select"
                label="Level"
                countHint="3 levels"
                value={genDifficulty}
                onChange={(val) => setGenDifficulty(val as DifficultyLevel)}
                selectClassName="text-xs"
              >
                <option value="beginner">Beginner (Foundational)</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced (Pāṇini Sūtra Level)</option>
              </HighlightedSelect>
            </div>

            {genError && (
              <p className="text-xs font-medium text-red-600 dark:text-red-400">{genError}</p>
            )}

            <button
              type="button"
              onClick={handleGenerateSet}
              disabled={isGenerating}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium rounded-xl bg-[#1E3A8A] hover:bg-[#172D6B] dark:bg-[#2D4D9A] dark:hover:bg-[#3B6FD9] text-white disabled:opacity-50 transition-colors"
            >
              {isGenerating ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Sparkles className="w-4 h-4" />
              )}
              <span>{isGenerating ? 'Generating 5 Drills...' : 'Generate 5 Fresh Drills'}</span>
            </button>
          </aside>
        </div>
      )}

      {/* MODE B: VIBHAKTI & LAKĀRA PARADIGM TABLES */}
      {grammarMode === 'tables' && grammarBundle && (
        <div className="space-y-6 min-w-0">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
            {/* Noun Declension Table (Subanta) */}
            <section className="bg-white dark:bg-[#16181D] border border-[#E6E1D6] dark:border-white/[0.09] rounded-2xl p-5 sm:p-6 space-y-4 min-w-0">
              <div className="space-y-2">
                <p className="text-xs font-medium text-[#78716C] dark:text-[#A4A097]">
                  Subanta · सुबन्तप्रकरणम्
                </p>
                <h2 className="font-display text-xl font-semibold text-[#1C1917] dark:text-[#F2EFE9]">
                  Noun Declensions (Śabdarūpa)
                </h2>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {grammarBundle.paradigms.nouns.map((noun) => (
                    <button
                      key={noun.id}
                      type="button"
                      onClick={() => setSelectedNounId(noun.id)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                        activeNoun?.id === noun.id
                          ? 'border-[#1E3A8A] dark:border-[#6B96FF] bg-[#EEF2FA] dark:bg-[#1A243B] text-[#1E3A8A] dark:text-[#93B4FF]'
                          : 'border-[#E6E1D6] dark:border-white/12 text-[#57534E] dark:text-[#A4A097]'
                      }`}
                    >
                      <span className="font-devanagari text-sm">{noun.stem}</span>
                    </button>
                  ))}
                </div>
              </div>

              {activeNoun && (
                <>
                  <p className="text-xs text-[#57534E] dark:text-[#B8B3AA]">
                    {activeNoun.label} · {activeNoun.gender} ({activeNoun.pattern})
                  </p>
                  <div className="overflow-x-auto rounded-xl border border-[#E6E1D6] dark:border-white/[0.08]">
                    <table className="w-full text-left text-xs sm:text-sm border-collapse">
                      <thead>
                        <tr className="bg-[#F6F4EF] dark:bg-[#111317] border-b border-[#E6E1D6] dark:border-white/[0.08]">
                          <th className="px-3 py-2 font-semibold text-[#1C1917] dark:text-[#F2EFE9]">
                            विभक्तिः
                          </th>
                          <th className="px-3 py-2 font-semibold text-[#1C1917] dark:text-[#F2EFE9]">
                            एकवचनम्
                          </th>
                          <th className="px-3 py-2 font-semibold text-[#1C1917] dark:text-[#F2EFE9]">
                            द्विवचनम्
                          </th>
                          <th className="px-3 py-2 font-semibold text-[#1C1917] dark:text-[#F2EFE9]">
                            बहुवचनम्
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E6E1D6]/70 dark:divide-white/[0.06]">
                        {activeNoun.forms.map(([vibh, sg, du, pl], idx) => (
                          <tr key={idx} className="hover:bg-[#FAF9F6] dark:hover:bg-[#1B1E24]">
                            <td className="px-3 py-2 font-devanagari text-xs font-medium text-[#78716C] dark:text-[#A4A097] whitespace-nowrap">
                              {vibh}
                            </td>
                            <td className="px-3 py-2 font-devanagari text-base text-[#1C1917] dark:text-[#F2EFE9] whitespace-nowrap">
                              {sg}
                            </td>
                            <td className="px-3 py-2 font-devanagari text-base text-[#1C1917] dark:text-[#F2EFE9] whitespace-nowrap">
                              {du}
                            </td>
                            <td className="px-3 py-2 font-devanagari text-base text-[#1C1917] dark:text-[#F2EFE9] whitespace-nowrap">
                              {pl}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </section>

            {/* Verb Conjugation Table (Tiṅanta) */}
            <section className="bg-white dark:bg-[#16181D] border border-[#E6E1D6] dark:border-white/[0.09] rounded-2xl p-5 sm:p-6 space-y-4 min-w-0">
              <div className="space-y-2">
                <p className="text-xs font-medium text-[#78716C] dark:text-[#A4A097]">
                  Tiṅanta · तिङन्तप्रकरणम्
                </p>
                <h2 className="font-display text-xl font-semibold text-[#1C1917] dark:text-[#F2EFE9]">
                  Verb Conjugations (Dhāturūpa)
                </h2>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {grammarBundle.paradigms.verbs.map((verb) => (
                    <button
                      key={verb.id}
                      type="button"
                      onClick={() => {
                        setSelectedVerbId(verb.id);
                        const keys = Object.keys(verb.forms_by_lakara ?? {});
                        setSelectedLakara(keys[0] ?? verb.lakara);
                      }}
                      className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                        activeVerb?.id === verb.id
                          ? 'border-[#1E3A8A] dark:border-[#6B96FF] bg-[#EEF2FA] dark:bg-[#1A243B] text-[#1E3A8A] dark:text-[#93B4FF]'
                          : 'border-[#E6E1D6] dark:border-white/12 text-[#57534E] dark:text-[#A4A097]'
                      }`}
                    >
                      <span className="font-devanagari text-sm">√{verb.dhatu}</span>
                    </button>
                  ))}
                </div>
              </div>

              {activeVerb && (
                <>
                  <p className="text-xs text-[#57534E] dark:text-[#B8B3AA]">
                    {activeVerb.label} · {activeVerb.class} · {activeVerb.pada}
                  </p>

                  {activeVerbLakaraKeys.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {activeVerbLakaraKeys.map((lakKey) => (
                        <button
                          key={lakKey}
                          type="button"
                          onClick={() => setSelectedLakara(lakKey)}
                          className={`px-2.5 py-1 text-xs font-medium rounded-lg transition-colors ${
                            selectedLakara === lakKey
                              ? 'bg-[#1E3A8A] dark:bg-[#2D4D9A] text-white'
                              : 'bg-[#F1EEE6] dark:bg-[#111317] text-[#57534E] dark:text-[#A4A097]'
                          }`}
                        >
                          {lakKey}
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="overflow-x-auto rounded-xl border border-[#E6E1D6] dark:border-white/[0.08]">
                    <table className="w-full text-left text-xs sm:text-sm border-collapse">
                      <thead>
                        <tr className="bg-[#F6F4EF] dark:bg-[#111317] border-b border-[#E6E1D6] dark:border-white/[0.08]">
                          <th className="px-3 py-2 font-semibold text-[#1C1917] dark:text-[#F2EFE9]">
                            पुरुषः
                          </th>
                          <th className="px-3 py-2 font-semibold text-[#1C1917] dark:text-[#F2EFE9]">
                            एकवचनम्
                          </th>
                          <th className="px-3 py-2 font-semibold text-[#1C1917] dark:text-[#F2EFE9]">
                            द्विवचनम्
                          </th>
                          <th className="px-3 py-2 font-semibold text-[#1C1917] dark:text-[#F2EFE9]">
                            बहुवचनम्
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E6E1D6]/70 dark:divide-white/[0.06]">
                        {activeVerbRows.map(([person, sg, du, pl], idx) => (
                          <tr key={idx} className="hover:bg-[#FAF9F6] dark:hover:bg-[#1B1E24]">
                            <td className="px-3 py-2 font-devanagari text-xs font-medium text-[#78716C] dark:text-[#A4A097] whitespace-nowrap">
                              {person}
                            </td>
                            <td className="px-3 py-2 font-devanagari text-base text-[#1C1917] dark:text-[#F2EFE9] whitespace-nowrap">
                              {sg}
                            </td>
                            <td className="px-3 py-2 font-devanagari text-base text-[#1C1917] dark:text-[#F2EFE9] whitespace-nowrap">
                              {du}
                            </td>
                            <td className="px-3 py-2 font-devanagari text-base text-[#1C1917] dark:text-[#F2EFE9] whitespace-nowrap">
                              {pl}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </section>
          </div>

          {/* Quick Case Reference */}
          <section className="bg-white dark:bg-[#16181D] border border-[#E6E1D6] dark:border-white/[0.09] rounded-2xl p-5 sm:p-6 space-y-4">
            <div>
              <h2 className="font-display text-xl font-semibold text-[#1C1917] dark:text-[#F2EFE9]">
                {grammarBundle.reference.title}
              </h2>
              <p className="font-reading text-xs text-[#57534E] dark:text-[#B8B3AA]">
                {grammarBundle.reference.intro}
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {grammarBundle.reference.vibhaktis.map((v, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-xl bg-[#FAF9F6] dark:bg-[#111317] border border-[#E6E1D6] dark:border-white/[0.08] space-y-1"
                >
                  <p className="font-devanagari text-sm font-semibold text-[#1E3A8A] dark:text-[#7BA4FF]">
                    {v.case}
                  </p>
                  <p className="text-xs font-medium text-[#1C1917] dark:text-[#F2EFE9]">
                    {v.role} · <span className="italic text-[#78716C] dark:text-[#A4A097]">{v.question}</span>
                  </p>
                  <p className="font-devanagari text-xs text-[#44403C] dark:text-[#D5D1C8]">
                    {v.example}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
