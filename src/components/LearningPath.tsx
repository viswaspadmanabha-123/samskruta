import {useMemo, useState} from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Layers,
  Sparkles,
  XCircle,
} from 'lucide-react';
import {CURRICULUM_MODULES} from '../data/curriculum';
import type {
  CurriculumModule,
  DifficultyLevel,
  ExerciseTopic,
  ScriptureText,
} from '../types/sanskrit';

interface LearningPathProps {
  texts: ScriptureText[];
  completedModuleIds: string[];
  onToggleCompleteModule: (moduleId: string, forceComplete?: boolean) => void;
  onOpenVerseInReader: (textId: string) => void;
  onPracticeTopic: (topic: ExerciseTopic, level: DifficultyLevel) => void;
}

const LEVEL_LABELS: Record<DifficultyLevel, {title: string; sanskrit: string; subtitle: string}> = {
  beginner: {
    title: 'Beginner',
    sanskrit: 'प्रारम्भिकः',
    subtitle: 'Simple imperatives, nominative vs. accusative nouns, Avyayas, and Caturthī with Namaḥ.',
  },
  intermediate: {
    title: 'Intermediate',
    sanskrit: 'मध्यमः',
    subtitle: 'Guṇa, Vṛddhi & Visarga Sandhi, Ktvā/Lyap gerunds, and Vidhiliṅ/Ātmanepada verbs.',
  },
  advanced: {
    title: 'Advanced',
    sanskrit: 'प्रौढः',
    subtitle: 'Multi-stem Samāsa dissolution, metrical Anvaya syntax, and Vedic Taittirīya Svara marks.',
  },
};

export default function LearningPath({
  texts,
  completedModuleIds,
  onToggleCompleteModule,
  onOpenVerseInReader,
  onPracticeTopic,
}: LearningPathProps) {
  const [selectedLevel, setSelectedLevel] = useState<DifficultyLevel>('beginner');
  const [selectedModuleId, setSelectedModuleId] = useState<string>(CURRICULUM_MODULES[0].id);
  const [pickedOption, setPickedOption] = useState<number | null>(null);
  const [showSplit, setShowSplit] = useState(true);

  const levelModules = useMemo(
    () => CURRICULUM_MODULES.filter((m) => m.level === selectedLevel),
    [selectedLevel],
  );

  const activeModule: CurriculumModule = useMemo(() => {
    return (
      levelModules.find((m) => m.id === selectedModuleId) ??
      levelModules[0] ??
      CURRICULUM_MODULES[0]
    );
  }, [levelModules, selectedModuleId]);

  const linkedVerse = useMemo(() => {
    const text = texts.find((t) => t.id === activeModule.sourceTextId);
    return text?.verses.find((v) => v.id === activeModule.sourceVerseId) ?? text?.verses[0] ?? null;
  }, [texts, activeModule]);

  const completedCount = completedModuleIds.length;
  const totalCount = CURRICULUM_MODULES.length;

  const handleSelectLevel = (level: DifficultyLevel) => {
    setSelectedLevel(level);
    const firstMod = CURRICULUM_MODULES.find((m) => m.level === level);
    if (firstMod) {
      setSelectedModuleId(firstMod.id);
    }
    setPickedOption(null);
  };

  const handleAnswerCheck = (idx: number) => {
    if (pickedOption !== null) return;
    setPickedOption(idx);
    if (idx === activeModule.checkQuestion.correctIndex) {
      onToggleCompleteModule(activeModule.id, true);
    }
  };

  const isCompleted = completedModuleIds.includes(activeModule.id);

  return (
    <div className="space-y-6 min-w-0">
      {/* Header & Progression Selector */}
      <section className="bg-white dark:bg-[#16181D] border border-[#E6E1D6] dark:border-white/[0.09] rounded-2xl p-4 sm:p-6 md:p-7 space-y-5 min-w-0 overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 min-w-0">
          <div className="space-y-2 max-w-3xl min-w-0">
            <p className="text-xs font-medium text-[#78716C] dark:text-[#A4A097] tabular-nums">
              Structured Curriculum · {completedCount} of {totalCount} lessons completed
            </p>
            <h1
              className="font-display text-2xl md:text-3xl font-semibold text-[#1C1917] dark:text-[#F2EFE9]"
              style={{textWrap: 'balance'}}
            >
              Learn Sanskrit Through Upaniṣads, Gītā &amp; Vedic Hymns
            </h1>
            <p className="font-reading text-sm text-[#57534E] dark:text-[#B8B3AA] leading-relaxed">
              Progress from two-word Upaniṣadic imperatives to full Samāsa analysis and Vedic pitch accentuation using the exact verses in your library.
            </p>
          </div>

          {/* 3-Tier Level Tabs (wraps cleanly on narrow mobile viewports) */}
          <div className="flex flex-wrap items-center gap-1 p-1 bg-[#F1EEE6] dark:bg-[#111317] rounded-xl self-start lg:self-auto max-w-full">
            {(['beginner', 'intermediate', 'advanced'] as const).map((lvl) => {
              const info = LEVEL_LABELS[lvl];
              const lvlDone = CURRICULUM_MODULES.filter(
                (m) => m.level === lvl && completedModuleIds.includes(m.id),
              ).length;
              const lvlTotal = CURRICULUM_MODULES.filter((m) => m.level === lvl).length;
              const isActive = selectedLevel === lvl;
              return (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => handleSelectLevel(lvl)}
                  className={`px-3 sm:px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                    isActive
                      ? 'bg-white dark:bg-[#22252C] text-[#1C1917] dark:text-[#F2EFE9] shadow-xs'
                      : 'text-[#57534E] dark:text-[#A4A097] hover:text-[#1C1917] dark:hover:text-[#F2EFE9]'
                  }`}
                >
                  {info.title} ({lvlDone}/{lvlTotal})
                </button>
              );
            })}
          </div>
        </div>

        {/* Tier Description */}
        <div className="pt-4 border-t border-[#E6E1D6] dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-[#57534E] dark:text-[#B8B3AA]">
            <span className="font-devanagari text-sm text-[#1C1917] dark:text-[#F2EFE9] mr-2">
              {LEVEL_LABELS[selectedLevel].sanskrit}
            </span>
            {LEVEL_LABELS[selectedLevel].subtitle}
          </p>
        </div>
      </section>

      {/* Two-Zone Curriculum Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start min-w-0">
        {/* Module List */}
        <div className="lg:col-span-4 space-y-3 min-w-0">
          {levelModules.map((mod) => {
            const active = mod.id === activeModule.id;
            const done = completedModuleIds.includes(mod.id);
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => {
                  setSelectedModuleId(mod.id);
                  setPickedOption(null);
                }}
                className={`w-full text-left p-5 rounded-2xl border transition-colors space-y-1.5 ${
                  active
                    ? 'bg-white dark:bg-[#16181D] border-[#1E3A8A] dark:border-[#6B96FF]'
                    : 'bg-white dark:bg-[#16181D] border-[#E6E1D6] dark:border-white/[0.09] hover:bg-[#FAF9F6] dark:hover:bg-[#1D2026]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-medium text-[#78716C] dark:text-[#A4A097] tabular-nums">
                    Lesson 0{mod.order} · {mod.sourceRef}
                  </span>
                  {done && (
                    <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-medium">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Done</span>
                    </span>
                  )}
                </div>
                <h2 className="font-display text-lg font-semibold text-[#1C1917] dark:text-[#F2EFE9]">
                  {mod.title}
                </h2>
                <p className="font-devanagari text-xs text-[#78716C] dark:text-[#A4A097]">
                  {mod.sanskritTopic}
                </p>
              </button>
            );
          })}
        </div>

        {/* Active Lesson Workspace */}
        <div className="lg:col-span-8 bg-white dark:bg-[#16181D] border border-[#E6E1D6] dark:border-white/[0.09] rounded-2xl p-4 sm:p-6 md:p-8 space-y-6 min-w-0 overflow-hidden">
          {/* Lesson Header */}
          <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-[#E6E1D6] dark:border-white/[0.08]">
            <div className="space-y-1">
              <p className="text-xs font-medium text-[#78716C] dark:text-[#A4A097] tabular-nums">
                Lesson 0{activeModule.order} · {LEVEL_LABELS[activeModule.level].title} ·{' '}
                {activeModule.sourceRef}
              </p>
              <h2 className="font-display text-2xl font-semibold text-[#1C1917] dark:text-[#F2EFE9]">
                {activeModule.title}
              </h2>
              <p className="font-devanagari text-sm text-[#57534E] dark:text-[#B8B3AA]">
                {activeModule.sanskritTopic}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onToggleCompleteModule(activeModule.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-xl border transition-colors whitespace-nowrap shrink-0 ${
                isCompleted
                  ? 'border-emerald-200 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/35 text-emerald-700 dark:text-emerald-300'
                  : 'border-[#E6E1D6] dark:border-white/12 text-[#44403C] dark:text-[#D5D1C8] hover:bg-[#F1EEE6] dark:hover:bg-[#1D2026]'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{isCompleted ? 'Completed' : 'Mark Complete'}</span>
            </button>
          </div>

          {/* Summary & Core Rule */}
          <p className="font-reading text-[15px] text-[#44403C] dark:text-[#D5D1C8] leading-relaxed">
            {activeModule.summary}
          </p>

          <div className="p-5 rounded-xl bg-[#F6F4EF] dark:bg-[#111317] border border-[#E6E1D6] dark:border-white/[0.08] space-y-2">
            <h3 className="text-xs font-semibold text-[#1E3A8A] dark:text-[#7BA4FF]">
              {activeModule.keyRuleTitle}
            </h3>
            <p className="font-reading text-sm text-[#1C1917] dark:text-[#F2EFE9] leading-relaxed">
              {activeModule.keyRuleExplanation}
            </p>
          </div>

          {/* Interactive Examples from Corpus */}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <h3 className="font-display text-lg font-semibold text-[#1C1917] dark:text-[#F2EFE9]">
                Scripture Examples
              </h3>
              <button
                type="button"
                onClick={() => setShowSplit((s) => !s)}
                className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-medium rounded-lg border border-[#E6E1D6] dark:border-white/12 text-[#57534E] dark:text-[#D5D1C8] hover:bg-[#F1EEE6] dark:hover:bg-[#1D2026]"
              >
                <Layers className="w-3.5 h-3.5" />
                <span>{showSplit ? 'Hide Breakdown' : 'Show Breakdown'}</span>
              </button>
            </div>

            <div className="divide-y divide-[#E6E1D6] dark:divide-white/[0.08] border border-[#E6E1D6] dark:border-white/[0.08] rounded-xl">
              {activeModule.examples.map((ex, idx) => (
                <div key={idx} className="p-4 space-y-1.5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="font-devanagari text-lg text-[#1C1917] dark:text-[#F2EFE9]">
                      {ex.devanagari}
                    </p>
                    <p className="font-reading text-xs italic text-[#78716C] dark:text-[#A4A097]">
                      {ex.iast}
                    </p>
                  </div>
                  {showSplit && (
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

          {/* Anchor Verse Context */}
          {linkedVerse && (
            <div className="pt-4 border-t border-[#E6E1D6] dark:border-white/[0.08] space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-medium text-[#78716C] dark:text-[#A4A097]">
                  Full Verse Context · {linkedVerse.ref}
                </p>
                <button
                  type="button"
                  onClick={() => onOpenVerseInReader(activeModule.sourceTextId)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#1E3A8A] dark:text-[#7BA4FF] hover:underline"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Explore all words in Reader</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
              <p className="font-devanagari text-base text-[#1C1917] dark:text-[#F2EFE9] whitespace-pre-line leading-relaxed">
                {linkedVerse.devanagari}
              </p>
              <p className="font-reading text-xs text-[#57534E] dark:text-[#B8B3AA]">
                {linkedVerse.translation}
              </p>
            </div>
          )}

          {/* Quick Mastery Check */}
          <div className="pt-5 border-t border-[#E6E1D6] dark:border-white/[0.08] space-y-3">
            <h3 className="font-display text-lg font-semibold text-[#1C1917] dark:text-[#F2EFE9]">
              Lesson Check
            </h3>
            <p className="font-reading text-sm font-medium text-[#1C1917] dark:text-[#F2EFE9]">
              {activeModule.checkQuestion.prompt}
            </p>
            <div className="space-y-2">
              {activeModule.checkQuestion.options.map((opt, idx) => {
                const answered = pickedOption !== null;
                const isCorrect = idx === activeModule.checkQuestion.correctIndex;
                const isPicked = idx === pickedOption;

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
                    onClick={() => handleAnswerCheck(idx)}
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
                        <span>Try Review</span>
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {pickedOption !== null && (
              <p className="font-reading text-xs text-[#57534E] dark:text-[#B8B3AA] leading-relaxed pt-1">
                {activeModule.checkQuestion.explanation}
              </p>
            )}
          </div>

          {/* Action Footer */}
          <div className="pt-4 border-t border-[#E6E1D6] dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => onPracticeTopic(activeModule.practiceTopic, activeModule.level)}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-xl bg-[#1E3A8A] hover:bg-[#172D6B] dark:bg-[#2D4D9A] dark:hover:bg-[#3B6FD9] text-white transition-colors text-left max-w-full"
            >
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span>
                Practice {activeModule.practiceTopic} Drills ({LEVEL_LABELS[activeModule.level].title})
              </span>
            </button>

            {activeModule.order < CURRICULUM_MODULES.length && (
              <button
                type="button"
                onClick={() => {
                  const nextMod = CURRICULUM_MODULES.find((m) => m.order === activeModule.order + 1);
                  if (nextMod) {
                    setSelectedLevel(nextMod.level);
                    setSelectedModuleId(nextMod.id);
                    setPickedOption(null);
                  }
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-xl border border-[#E6E1D6] dark:border-white/12 text-[#44403C] dark:text-[#D5D1C8] hover:bg-[#F1EEE6] dark:hover:bg-[#1D2026]"
              >
                <span>Next Lesson</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
