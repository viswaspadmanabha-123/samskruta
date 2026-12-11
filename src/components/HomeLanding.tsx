import React, {useMemo} from 'react';
import {BookOpen, GraduationCap, Layers, Sparkles, Trophy} from 'lucide-react';
import type {ScriptureText} from '../types/sanskrit';

interface HomeLandingProps {
  texts: ScriptureText[];
  onSelectView: (view: 'reader' | 'learn' | 'flashcards' | 'grammar') => void;
  onSelectText: (textId: string) => void;
  completedModuleCount: number;
  totalFlashcards: number;
}

interface CategoryGroupConfig {
  category: string;
  heading: string;
  levelHint: string;
  textOrder: string[];
}

const ORDERED_CATEGORY_GROUPS: CategoryGroupConfig[] = [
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
    textOrder: ['bhagavad_gita'],
  },
  {
    category: 'Stotra',
    heading: '03. Devotional Stotras',
    levelHint: 'Intermediate · Compound-rich epithets & meters',
    textOrder: ['vishnu_sahasranama'],
  },
  {
    category: 'Advaita',
    heading: '04. Advaita Philosophical Works',
    levelHint: 'Intermediate–Advanced · Direct non-dual dialogue & kārikās',
    textOrder: ['ashtavakra', 'mandukya_karika'],
  },
  {
    category: 'Upaniṣad',
    heading: '05. Principal Upaniṣads',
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
    heading: '06. Vedic Mantras (Sasvara)',
    levelHint: 'Advanced · Archaic Vedic Sanskrit with traditional Svara accents',
    textOrder: ['rudram_namakam', 'rudram_chamakam'],
  },
];

export default function HomeLanding({
  texts,
  onSelectView,
  onSelectText,
  completedModuleCount,
  totalFlashcards,
}: HomeLandingProps) {
  const groupedSections = useMemo(() => {
    const knownCategories = new Set(ORDERED_CATEGORY_GROUPS.map((g) => g.category));
    const sections = ORDERED_CATEGORY_GROUPS.map((group) => {
      const orderMap = new Map(group.textOrder.map((id, idx) => [id, idx]));
      const items = texts
        .filter((t) => t.category === group.category)
        .sort((a, b) => (orderMap.get(a.id) ?? 999) - (orderMap.get(b.id) ?? 999));
      return {
        ...group,
        items,
      };
    }).filter((g) => g.items.length > 0);

    const otherItems = texts.filter((t) => !knownCategories.has(t.category));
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
  }, [texts]);

  return (
    <div className="space-y-10 py-2">
      {/* Hero Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#1E3A8A]/10 via-[#F6F4EF] to-[#D97706]/10 dark:from-[#1E3A8A]/20 dark:via-[#16181D] dark:to-[#B45309]/20 border border-[#E6E1D6] dark:border-white/10 p-6 sm:p-10 shadow-sm">
        <div className="absolute top-0 right-0 -mt-8 -mr-8 w-64 h-64 rounded-full bg-[#1E3A8A]/5 dark:bg-[#6B96FF]/5 blur-3xl pointer-events-none" />
        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 text-xs font-medium text-[#1E3A8A] dark:text-[#93C5FD]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Classical Sanskrit Mastery · Beginner to Advanced</span>
          </div>
          <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#1C1917] dark:text-[#F2EFE9] leading-tight">
            Prajñā <span className="font-devanagari text-2xl sm:text-4xl font-normal text-[#57534E] dark:text-[#A4A097]">(प्रज्ञा)</span>
          </h1>
          <p className="text-sm sm:text-base text-[#57534E] dark:text-[#A4A097] leading-relaxed">
            Immerse yourself in authentic Sanskrit literature—starting with engaging Pañcatantra fables and day-to-day conversation for beginners, progressing through Bhagavad Gītā, to advanced Upaniṣads and classical poetry. Master Sanskrit grammar, spoken correspondence, and unassisted reading with precise word-by-word morphological parsing.
          </p>
          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onSelectView('learn')}
              className="px-5 py-2.5 rounded-xl bg-[#1E3A8A] dark:bg-[#2D4D9A] text-white font-medium text-sm hover:bg-[#1E3A8A]/90 transition-colors shadow-sm inline-flex items-center gap-2"
            >
              <GraduationCap className="w-4 h-4" />
              <span>Start Learning Curriculum</span>
            </button>
            <button
              type="button"
              onClick={() => onSelectView('reader')}
              className="px-5 py-2.5 rounded-xl bg-white dark:bg-[#22252C] border border-[#E6E1D6] dark:border-white/15 text-[#1C1917] dark:text-[#F2EFE9] font-medium text-sm hover:bg-[#F1EEE6] dark:hover:bg-[#1D2026] transition-colors inline-flex items-center gap-2"
            >
              <BookOpen className="w-4 h-4" />
              <span>Explore Text & Story Library ({texts.length})</span>
            </button>
          </div>
        </div>

        {/* Quick Stats Grid */}
        <div className="mt-8 pt-6 border-t border-[#E6E1D6] dark:border-white/10 grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-white/60 dark:bg-white/[0.03] p-3.5 rounded-2xl border border-[#E6E1D6]/60 dark:border-white/5">
            <p className="text-xs text-[#78716C] dark:text-[#8C877E]">Curriculum Levels</p>
            <p className="text-xl font-bold font-display text-[#1C1917] dark:text-[#F2EFE9] mt-0.5 tabular-nums">10 Levels</p>
          </div>
          <div className="bg-white/60 dark:bg-white/[0.03] p-3.5 rounded-2xl border border-[#E6E1D6]/60 dark:border-white/5">
            <p className="text-xs text-[#78716C] dark:text-[#8C877E]">Completed Lessons</p>
            <p className="text-xl font-bold font-display text-[#1E3A8A] dark:text-[#6B96FF] mt-0.5 tabular-nums">
              {completedModuleCount} modules
            </p>
          </div>
          <div className="bg-white/60 dark:bg-white/[0.03] p-3.5 rounded-2xl border border-[#E6E1D6]/60 dark:border-white/5">
            <p className="text-xs text-[#78716C] dark:text-[#8C877E]">Library Texts</p>
            <p className="text-xl font-bold font-display text-[#1C1917] dark:text-[#F2EFE9] mt-0.5 tabular-nums">{texts.length} Works</p>
          </div>
          <div className="bg-white/60 dark:bg-white/[0.03] p-3.5 rounded-2xl border border-[#E6E1D6]/60 dark:border-white/5">
            <p className="text-xs text-[#78716C] dark:text-[#8C877E]">Flashcards Active</p>
            <p className="text-xl font-bold font-display text-[#D97706] dark:text-[#F59E0B] mt-0.5 tabular-nums">{totalFlashcards}</p>
          </div>
        </div>
      </div>

      {/* Feature Navigation Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => onSelectView('learn')}
          className="text-left bg-white dark:bg-[#16181D] border border-[#E6E1D6] dark:border-white/10 rounded-2xl p-5 hover:border-[#1E3A8A] dark:hover:border-[#4F7DF3] transition-all group"
        >
          <div className="w-10 h-10 rounded-xl bg-[#1E3A8A]/10 dark:bg-[#6B96FF]/10 text-[#1E3A8A] dark:text-[#6B96FF] flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
            <GraduationCap className="w-5 h-5" />
          </div>
          <h3 className="font-display font-semibold text-base text-[#1C1917] dark:text-[#F2EFE9]">Learning Path</h3>
          <p className="text-xs text-[#57534E] dark:text-[#A4A097] mt-1 leading-relaxed">
            Step-by-step curriculum from alphabet to classical prose, conversational Sanskrit, and recitation.
          </p>
        </button>

        <button
          type="button"
          onClick={() => onSelectView('reader')}
          className="text-left bg-white dark:bg-[#16181D] border border-[#E6E1D6] dark:border-white/10 rounded-2xl p-5 hover:border-[#1E3A8A] dark:hover:border-[#4F7DF3] transition-all group"
        >
          <div className="w-10 h-10 rounded-xl bg-[#D97706]/10 dark:bg-[#F59E0B]/10 text-[#D97706] dark:text-[#F59E0B] flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
            <BookOpen className="w-5 h-5" />
          </div>
          <h3 className="font-display font-semibold text-base text-[#1C1917] dark:text-[#F2EFE9]">Scripture & Stories</h3>
          <p className="text-xs text-[#57534E] dark:text-[#A4A097] mt-1 leading-relaxed">
            Read complete verses, Pañcatantra fables, Hitopadeśa stories, and Upanishads with word parsing.
          </p>
        </button>

        <button
          type="button"
          onClick={() => onSelectView('flashcards')}
          className="text-left bg-white dark:bg-[#16181D] border border-[#E6E1D6] dark:border-white/10 rounded-2xl p-5 hover:border-[#1E3A8A] dark:hover:border-[#4F7DF3] transition-all group"
        >
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 dark:bg-emerald-400/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
            <Layers className="w-5 h-5" />
          </div>
          <h3 className="font-display font-semibold text-base text-[#1C1917] dark:text-[#F2EFE9]">Smart Flashcards</h3>
          <p className="text-xs text-[#57534E] dark:text-[#A4A097] mt-1 leading-relaxed">
            Spaced repetition deck for roots, declensions, vocabulary, and day-to-day conversational idioms.
          </p>
        </button>

        <button
          type="button"
          onClick={() => onSelectView('grammar')}
          className="text-left bg-white dark:bg-[#16181D] border border-[#E6E1D6] dark:border-white/10 rounded-2xl p-5 hover:border-[#1E3A8A] dark:hover:border-[#4F7DF3] transition-all group"
        >
          <div className="w-10 h-10 rounded-xl bg-purple-500/10 dark:bg-purple-400/10 text-purple-600 dark:text-purple-400 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
            <Trophy className="w-5 h-5" />
          </div>
          <h3 className="font-display font-semibold text-base text-[#1C1917] dark:text-[#F2EFE9]">Grammar Studio</h3>
          <p className="text-xs text-[#57534E] dark:text-[#A4A097] mt-1 leading-relaxed">
            Interactive exercises for sandhi resolution, samāsa identification, verb conjugations, and kṛt suffixes.
          </p>
        </button>
      </div>

      {/* Available Texts & Stories Directory — Ordered by Category from Simplest to Most Complex */}
      <div className="space-y-8">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-bold text-[#1C1917] dark:text-[#F2EFE9]">
              Available Texts &amp; Complete Stories
            </h2>
            <p className="text-xs text-[#57534E] dark:text-[#A4A097]">
              Ordered by category from simplest beginner reading to advanced Vedic and philosophical works.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onSelectView('reader')}
            className="text-xs font-medium text-[#1E3A8A] dark:text-[#6B96FF] hover:underline whitespace-nowrap shrink-0"
          >
            View All ({texts.length}) →
          </button>
        </div>

        {groupedSections.map((group) => (
          <section key={group.category} className="space-y-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2 pb-2 border-b border-[#E6E1D6]/80 dark:border-white/[0.08]">
              <h3 className="font-display text-lg font-semibold text-[#1C1917] dark:text-[#F2EFE9]">
                {group.heading}
              </h3>
              <p className="text-xs text-[#78716C] dark:text-[#A4A097]">
                {group.levelHint} · <span className="tabular-nums">{group.items.length}</span>{' '}
                {group.items.length === 1 ? 'work' : 'works'}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {group.items.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    onSelectText(t.id);
                    onSelectView('reader');
                  }}
                  className="text-left bg-white dark:bg-[#16181D] border border-[#E6E1D6] dark:border-white/10 rounded-2xl p-5 hover:border-[#1E3A8A] dark:hover:border-[#4F7DF3] transition-all flex flex-col justify-between group"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs text-[#78716C] dark:text-[#8C877E]">
                      <span className="truncate">{t.vedaTradition || t.category}</span>
                      <span className="font-devanagari shrink-0">{t.sanskritTitle}</span>
                    </div>
                    <div>
                      <h4 className="font-display font-semibold text-base text-[#1C1917] dark:text-[#F2EFE9] group-hover:text-[#1E3A8A] dark:group-hover:text-[#6B96FF] transition-colors">
                        {t.title}
                      </h4>
                      <p className="text-xs font-medium text-[#78716C] dark:text-[#8C877E] mt-0.5">
                        {t.subTitle}
                      </p>
                    </div>
                    <p className="text-xs text-[#57534E] dark:text-[#A4A097] line-clamp-2 leading-relaxed">
                      {t.description}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#E6E1D6]/60 dark:border-white/5 flex items-center justify-between text-xs text-[#78716C] dark:text-[#8C877E] tabular-nums">
                    <span>{t.verseCount ?? t.verses.length} sections / verses</span>
                    <span className="font-medium text-[#1E3A8A] dark:text-[#6B96FF] group-hover:translate-x-0.5 transition-transform inline-flex items-center gap-1">
                      Read Text →
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
