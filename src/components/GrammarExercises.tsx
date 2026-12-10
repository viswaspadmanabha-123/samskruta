import {useEffect, useMemo, useState} from 'react';
import {CheckCircle2, ChevronRight, Loader2, Sparkles, XCircle} from 'lucide-react';
import type {DifficultyLevel, ExerciseTopic, GrammarQuestion} from '../types/sanskrit';

interface GrammarExercisesProps {
  questions: GrammarQuestion[];
  onAddGeneratedQuestions: (newQuestions: GrammarQuestion[]) => void;
  stats: {attempted: number; correct: number; streak: number};
  onRecordAnswer: (isCorrect: boolean) => void;
  initialFilter?: {topic: 'All' | ExerciseTopic; level: 'All' | DifficultyLevel} | null;
}

export default function GrammarExercises({
  questions,
  onAddGeneratedQuestions,
  stats,
  onRecordAnswer,
  initialFilter,
}: GrammarExercisesProps) {
  const [topicFilter, setTopicFilter] = useState<'All' | ExerciseTopic>(
    initialFilter?.topic ?? 'All',
  );
  const [levelFilter, setLevelFilter] = useState<'All' | DifficultyLevel>(
    initialFilter?.level ?? 'All',
  );
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);

  const [genCorpus, setGenCorpus] = useState('Bhagavad Gītā & Mukhyopaniṣads');
  const [genDifficulty, setGenDifficulty] = useState<DifficultyLevel>('intermediate');
  const [isGenerating, setIsGenerating] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);

  useEffect(() => {
    if (initialFilter) {
      setTopicFilter(initialFilter.topic);
      setLevelFilter(initialFilter.level);
      setCurrentIdx(0);
      setSelectedOption(null);
    }
  }, [initialFilter]);

  const filteredQuestions = useMemo(() => {
    return questions.filter((q) => {
      if (topicFilter !== 'All' && q.topic !== topicFilter) return false;
      if (levelFilter !== 'All' && (q.level ?? 'intermediate') !== levelFilter) return false;
      return true;
    });
  }, [questions, topicFilter, levelFilter]);

  const safeIndex = filteredQuestions.length > 0 ? currentIdx % filteredQuestions.length : 0;
  const currentQuestion = filteredQuestions[safeIndex] ?? null;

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
    <div className="space-y-6">
      {/* Header & Practice Metrics */}
      <section className="bg-white dark:bg-[#16181D] border border-[#E6E1D6] dark:border-white/[0.09] rounded-2xl p-6 md:p-7 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-[#78716C] dark:text-[#A4A097] tabular-nums">
              {stats.attempted} answered · {accuracyPct}% accuracy · {stats.streak} current streak
            </p>
            <h1 className="font-display text-2xl md:text-3xl font-semibold text-[#1C1917] dark:text-[#F2EFE9]">
              Daily Vyākaraṇa Exercises
            </h1>
            <p className="font-reading text-sm text-[#57534E] dark:text-[#B8B3AA]">
              Practice Sandhi, Vibhakti, Lakāra, and Samāsa from Beginner to Advanced directly on your scripture corpus.
            </p>
          </div>

          {/* Level Filter Segmented Tabs */}
          <div className="inline-flex flex-wrap items-center p-1 bg-[#F1EEE6] dark:bg-[#111317] rounded-xl self-start lg:self-auto">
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

        {/* Topic Filter Bar */}
        <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[#E6E1D6] dark:border-white/[0.08]">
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
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Interactive Drill Stage */}
        <div className="lg:col-span-8">
          {currentQuestion ? (
            <div className="bg-white dark:bg-[#16181D] border border-[#E6E1D6] dark:border-white/[0.09] rounded-2xl p-6 md:p-8 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#78716C] dark:text-[#A4A097] tabular-nums pb-4 border-b border-[#E6E1D6] dark:border-white/[0.08]">
                <span className="capitalize">
                  Question {safeIndex + 1} of {filteredQuestions.length} · {currentQuestion.topic} ·{' '}
                  {currentQuestion.level ?? 'intermediate'}
                </span>
                <span>{currentQuestion.sourceRef}</span>
              </div>

              <div className="space-y-3">
                <p className="font-reading text-base font-medium text-[#1C1917] dark:text-[#F2EFE9] leading-relaxed">
                  {currentQuestion.prompt}
                </p>
                <div className="py-3.5 px-4 rounded-xl bg-[#F6F4EF] dark:bg-[#111317] border border-[#E6E1D6] dark:border-white/[0.08] space-y-1">
                  <p className="font-devanagari text-xl md:text-2xl text-[#1C1917] dark:text-[#F2EFE9]">
                    {currentQuestion.sanskritFocus}
                  </p>
                  <p className="font-reading text-xs italic text-[#78716C] dark:text-[#A4A097]">
                    {currentQuestion.iastFocus}
                  </p>
                </div>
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
                    <p className="text-xs font-semibold text-[#1E3A8A] dark:text-[#7BA4FF]">
                      Rule: {currentQuestion.ruleName}
                    </p>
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
                  setTopicFilter('All');
                  setLevelFilter('All');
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
            <div>
              <label className="block text-xs font-medium text-[#57534E] dark:text-[#A4A097] mb-1">
                Scripture Focus
              </label>
              <select
                value={genCorpus}
                onChange={(e) => setGenCorpus(e.target.value)}
                className="w-full rounded-xl border border-[#E6E1D6] dark:border-white/12 bg-[#F6F4EF] dark:bg-[#111317] px-3 py-2 text-xs text-[#1C1917] dark:text-[#F2EFE9]"
              >
                <option value="Bhagavad Gītā & Mukhyopaniṣads">Bhagavad Gītā &amp; Mukhyopaniṣads</option>
                <option value="Aṣṭāvakra Gītā">Aṣṭāvakra Gītā</option>
                <option value="Viṣṇu Sahasranāma">Viṣṇu Sahasranāma (Samāsa Focus)</option>
                <option value="Śrī Rudram & Chamakam">Śrī Rudram &amp; Chamakam (Caturthī / Vedic)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#57534E] dark:text-[#A4A097] mb-1">
                Level
              </label>
              <select
                value={genDifficulty}
                onChange={(e) => setGenDifficulty(e.target.value as DifficultyLevel)}
                className="w-full rounded-xl border border-[#E6E1D6] dark:border-white/12 bg-[#F6F4EF] dark:bg-[#111317] px-3 py-2 text-xs text-[#1C1917] dark:text-[#F2EFE9]"
              >
                <option value="beginner">Beginner (Foundational)</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced (Pāṇini Sūtra Level)</option>
              </select>
            </div>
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
            {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            <span>{isGenerating ? 'Generating 5 Drills...' : 'Generate 5 Fresh Drills'}</span>
          </button>
        </aside>
      </div>
    </div>
  );
}
