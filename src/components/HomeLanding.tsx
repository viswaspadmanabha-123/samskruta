import React, {useEffect, useMemo, useState} from 'react';
import {
  BookMarked,
  BookOpen,
  Check,
  Copy,
  GraduationCap,
  Layers,
  MessageSquarePlus,
  Sparkles,
  Trash2,
  Trophy,
} from 'lucide-react';
import {groupCorpusTexts} from '../data/corpusOrder';
import type {ScriptureText} from '../types/sanskrit';
import HighlightedSelect from './HighlightedSelect';

interface HomeLandingProps {
  texts: ScriptureText[];
  onSelectView: (view: 'reader' | 'learn' | 'flashcards' | 'grammar' | 'wordbank') => void;
  onSelectText: (textId: string) => void;
  completedModuleCount: number;
  totalFlashcards: number;
}

type FeedbackCategory =
  | 'Content Correction / Typo'
  | 'Translation or Mantra Review'
  | 'Feature Suggestion'
  | 'Complaint / Issue';

interface FeedbackDraft {
  id: string;
  category: FeedbackCategory;
  reference: string;
  message: string;
  createdAt: string;
}

const FEEDBACK_STORAGE_KEY = 'prajna_feedback_drafts_v1';

export default function HomeLanding({
  texts,
  onSelectView,
  onSelectText,
  completedModuleCount,
  totalFlashcards,
}: HomeLandingProps) {
  const groupedSections = useMemo(() => groupCorpusTexts(texts), [texts]);

  const [feedbackCategory, setFeedbackCategory] = useState<FeedbackCategory>(
    'Content Correction / Typo',
  );
  const [feedbackRef, setFeedbackRef] = useState('');
  const [feedbackMessage, setFeedbackMessage] = useState('');
  const [feedbackSavedNotice, setFeedbackSavedNotice] = useState<string | null>(null);
  const [copiedReport, setCopiedReport] = useState(false);
  const [savedDrafts, setSavedDrafts] = useState<FeedbackDraft[]>(() => {
    try {
      const raw = localStorage.getItem(FEEDBACK_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as FeedbackDraft[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(FEEDBACK_STORAGE_KEY, JSON.stringify(savedDrafts));
    } catch {
      // ignore storage quota errors
    }
  }, [savedDrafts]);

  const handleSaveFeedbackDraft = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = feedbackMessage.trim();
    if (!trimmed) return;
    const entry: FeedbackDraft = {
      id: `fb-${Date.now()}`,
      category: feedbackCategory,
      reference: feedbackRef.trim(),
      message: trimmed,
      createdAt: new Date().toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      }),
    };
    setSavedDrafts((prev) => [entry, ...prev].slice(0, 20));
    setFeedbackRef('');
    setFeedbackMessage('');
    setFeedbackSavedNotice('Saved to your local feedback log below.');
    setTimeout(() => setFeedbackSavedNotice(null), 4000);
  };

  const handleCopyFeedbackReport = async () => {
    const trimmed = feedbackMessage.trim();
    if (!trimmed) return;
    const report = [
      `[Prajñā Feedback · ${feedbackCategory}]`,
      feedbackRef.trim() ? `Text / Section: ${feedbackRef.trim()}` : null,
      `Note: ${trimmed}`,
    ]
      .filter(Boolean)
      .join('\n');
    try {
      await navigator.clipboard.writeText(report);
      setCopiedReport(true);
      setTimeout(() => setCopiedReport(false), 2500);
    } catch {
      // Fallback: save locally if clipboard permission is unavailable
      setFeedbackSavedNotice('Clipboard unavailable; please save locally or copy text manually.');
      setTimeout(() => setFeedbackSavedNotice(null), 4000);
    }
  };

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
              <span>Read Texts Library ({texts.length})</span>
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
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <button
          type="button"
          onClick={() => onSelectView('learn')}
          className="text-left bg-white dark:bg-[#16181D] border border-[#E6E1D6] dark:border-white/10 rounded-2xl p-5 hover:border-[#1E3A8A] dark:hover:border-[#4F7DF3] transition-all group"
        >
          <div className="w-10 h-10 rounded-xl bg-[#1E3A8A]/10 dark:bg-[#6B96FF]/10 text-[#1E3A8A] dark:text-[#6B96FF] flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
            <GraduationCap className="w-5 h-5" />
          </div>
          <h3 className="font-display font-semibold text-base text-[#1C1917] dark:text-[#F2EFE9]">Learn</h3>
          <p className="text-xs text-[#57534E] dark:text-[#A4A097] mt-1 leading-relaxed">
            Beginner start: step-by-step curriculum uniting grammar, vocabulary, and conversation.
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
          <h3 className="font-display font-semibold text-base text-[#1C1917] dark:text-[#F2EFE9]">Read Texts</h3>
          <p className="text-xs text-[#57534E] dark:text-[#A4A097] mt-1 leading-relaxed">
            Reader hub: fables, Kāvya, Bhagavad Gītā, and Upaniṣads with word-by-word parsing.
          </p>
        </button>

        <button
          type="button"
          onClick={() => onSelectView('wordbank')}
          className="text-left bg-white dark:bg-[#16181D] border border-[#E6E1D6] dark:border-white/10 rounded-2xl p-5 hover:border-[#1E3A8A] dark:hover:border-[#4F7DF3] transition-all group"
        >
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 dark:bg-amber-400/10 text-amber-700 dark:text-amber-400 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
            <BookMarked className="w-5 h-5" />
          </div>
          <h3 className="font-display font-semibold text-base text-[#1C1917] dark:text-[#F2EFE9]">Word Bank</h3>
          <p className="text-xs text-[#57534E] dark:text-[#A4A097] mt-1 leading-relaxed">
            Themed vocabulary packs spanning everyday Sanskrit and classical texts with roots and stems.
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
          <h3 className="font-display font-semibold text-base text-[#1C1917] dark:text-[#F2EFE9]">Grammar</h3>
          <p className="text-xs text-[#57534E] dark:text-[#A4A097] mt-1 leading-relaxed">
            Companion drills for sandhi and samāsa, 10-lakāra tables, declensions, and Chandas meter.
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
          <h3 className="font-display font-semibold text-base text-[#1C1917] dark:text-[#F2EFE9]">Flashcards</h3>
          <p className="text-xs text-[#57534E] dark:text-[#A4A097] mt-1 leading-relaxed">
            Spaced-repetition review deck synced with words saved from Read Texts and Word Bank.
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
                    <span>
                      {t.isPlaceholder
                        ? 'Placeholder · In preparation'
                        : `${t.verseCount ?? t.verses.length} sections / verses`}
                    </span>
                    <span className="font-medium text-[#1E3A8A] dark:text-[#6B96FF] group-hover:translate-x-0.5 transition-transform inline-flex items-center gap-1">
                      {t.isPlaceholder ? 'Preview →' : 'Read Text →'}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </section>
        ))}
      </div>

      {/* Study Guide, Disclaimer, Attributions & Feedback Placeholder */}
      <section className="pt-8 border-t border-[#E6E1D6] dark:border-white/[0.08] space-y-6">
        <div>
          <h2 className="font-display text-xl font-bold text-[#1C1917] dark:text-[#F2EFE9]">
            About This App, Study Note &amp; Attributions
          </h2>
          <p className="text-xs text-[#57534E] dark:text-[#A4A097] mt-0.5">
            How to approach systematic Sanskrit study with Prajñā, its scope, traditional acknowledgements, and content feedback.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="bg-white dark:bg-[#16181D] border border-[#E6E1D6] dark:border-white/10 rounded-2xl p-5 sm:p-6 space-y-3">
            <h3 className="font-display text-base font-semibold text-[#1C1917] dark:text-[#F2EFE9]">
              How to Use Prajñā for Systematic Study
            </h3>
            <p className="text-xs sm:text-sm text-[#44403C] dark:text-[#C9C4BA] leading-relaxed">
              Sanskrit rewards steady daily method over rushing. Prajñā connects structured grammar, living vocabulary, and primary literature in one place:
            </p>
            <ul className="space-y-2 text-xs text-[#57534E] dark:text-[#A4A097] leading-relaxed list-disc pl-4">
              <li>
                <strong className="text-[#1C1917] dark:text-[#F2EFE9]">Complete Beginners:</strong>{' '}
                Start in <strong>Learn</strong> (Levels 01–10) to build Devanāgarī reading, basic <em>vibhakti</em> cases, verb conjugations, and everyday conversation. Add thematic packs from <strong>Word Bank</strong> to <strong>Flashcards</strong>, then transition into <em>Hitopadeśa</em> and <em>Pañcatantra</em> in <strong>Read Texts</strong>.
              </li>
              <li>
                <strong className="text-[#1C1917] dark:text-[#F2EFE9]">Intermediate &amp; Advanced Readers:</strong>{' '}
                Go straight to <strong>Read Texts</strong> to read verses with clickable Padapāṭha word parsing, Anvaya prose order, Kāraka syntax, and traditional commentaries—using <strong>Grammar</strong> (10-lakāra tables, Chandas prosody, drills) and <strong>Word Bank</strong> as active reference aids.
              </li>
            </ul>
          </div>

          <div className="bg-white dark:bg-[#16181D] border border-[#E6E1D6] dark:border-white/10 rounded-2xl p-5 sm:p-6 space-y-3">
            <h3 className="font-display text-base font-semibold text-[#1C1917] dark:text-[#F2EFE9]">
              Important Note on Formal Learning &amp; Books
            </h3>
            <p className="text-xs sm:text-sm text-[#44403C] dark:text-[#C9C4BA] leading-relaxed">
              Prajñā is built as a structured self-study and reference companion. <strong>It is not a substitute for formal schooling, learning directly from a qualified teacher (Ācārya / Guru), or studying printed Sanskrit books and critical editions.</strong>
            </p>
            <p className="text-xs text-[#57534E] dark:text-[#A4A097] leading-relaxed">
              Nuances of oral pronunciation, Vedic <em>svara</em> chanting, classical <em>vyākaraṇa</em> reasoning, and philosophical commentary are best received through live instruction and authoritative printed texts. Please treat digital glosses and automated verse analyses as helpful scaffolding rather than final śāstric authority.
            </p>
          </div>
        </div>

        {/* Attributions */}
        <div className="bg-white dark:bg-[#16181D] border border-[#E6E1D6] dark:border-white/10 rounded-2xl p-5 sm:p-6 space-y-3">
          <h3 className="font-display text-base font-semibold text-[#1C1917] dark:text-[#F2EFE9]">
            Attributions &amp; Traditional Foundations
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-[#57534E] dark:text-[#A4A097] leading-relaxed">
            <div>
              <p className="font-semibold text-[#1C1917] dark:text-[#F2EFE9] mb-1">
                Vedic &amp; Liturgical Sources
              </p>
              <p>
                Traditional <em>Śākhā</em> recensions of the Ṛgveda, Śukla &amp; Kṛṣṇa Yajurveda (Taittirīya Saṃhitā &amp; Āraṇyaka), Sāmaveda, Atharvaveda, Principal Upaniṣads, and Smārta/Purāṇokta <em>Ṣoḍaśopacāra Pūjāvidhi</em> lineages.
              </p>
            </div>
            <div>
              <p className="font-semibold text-[#1C1917] dark:text-[#F2EFE9] mb-1">
                Classical Authors &amp; Bhāṣyas
              </p>
              <p>
                Vyāsa (<em>Bhagavad Gītā</em>, <em>Viṣṇu Sahasranāma</em>), Vālmīki, Viṣṇuśarman (<em>Pañcatantra</em>), Nārāyaṇa (<em>Hitopadeśa</em>), Kālidāsa, Bhāsa, Gauḍapāda, and traditional commentaries following Ādi Śaṅkarācārya, Rāmānujācārya, and Madhvācārya.
              </p>
            </div>
            <div>
              <p className="font-semibold text-[#1C1917] dark:text-[#F2EFE9] mb-1">
                Grammar, Prosody &amp; Lexicons
              </p>
              <p>
                Pāṇini’s <em>Aṣṭādhyāyī</em> grammatical framework, Piṅgala’s <em>Chandasśāstra</em> for <em>laghu–guru</em> meter scansion, traditional <em>Dhātupāṭha</em> &amp; <em>Śabdarūpa</em> tables, and open Sanskrit scholarly editions.
              </p>
            </div>
          </div>
        </div>

        {/* Feedback / Complaints / Suggestions Placeholder */}
        <div className="bg-white dark:bg-[#16181D] border border-[#E6E1D6] dark:border-white/10 rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="inline-flex items-center gap-2 text-sm font-display font-semibold text-[#1C1917] dark:text-[#F2EFE9]">
                <MessageSquarePlus className="w-4 h-4 text-[#1E3A8A] dark:text-[#6B96FF]" />
                <h3>Feedback, Content Corrections &amp; Suggestions</h3>
              </div>
              <p className="text-xs text-[#57534E] dark:text-[#A4A097] mt-1">
                Placeholder intake box: spot a sandhi typo, translation discrepancy, missing text, or have a complaint or suggestion? Draft it here to save locally or copy a formatted report to send to the maintainers.
              </p>
            </div>
          </div>

          <form onSubmit={handleSaveFeedbackDraft} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-medium text-[#57534E] dark:text-[#A4A097] mb-1">
                  Feedback Type
                </label>
                <HighlightedSelect
                  ariaLabel="Feedback type"
                  value={feedbackCategory}
                  onChange={(val) => setFeedbackCategory(val as FeedbackCategory)}
                  selectClassName="w-full py-2 text-xs"
                >
                  <option value="Content Correction / Typo">Content Correction / Typo</option>
                  <option value="Translation or Mantra Review">Translation or Mantra Review</option>
                  <option value="Feature Suggestion">Feature Suggestion</option>
                  <option value="Complaint / Issue">Complaint / Issue</option>
                </HighlightedSelect>
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#57534E] dark:text-[#A4A097] mb-1">
                  Text, Verse, or Section (optional)
                </label>
                <input
                  type="text"
                  value={feedbackRef}
                  onChange={(e) => setFeedbackRef(e.target.value)}
                  placeholder="e.g., Śoḍaśopacāra 6, Word Bank · Fruits, Grammar Chandas"
                  className="w-full rounded-xl border border-[#E6E1D6] dark:border-white/12 bg-[#F6F4EF] dark:bg-[#111317] px-3 py-2 text-xs text-[#1C1917] dark:text-[#F2EFE9] placeholder:text-[#78716C] dark:placeholder:text-[#8C877E] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A] dark:focus:ring-[#6B96FF]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-[#57534E] dark:text-[#A4A097] mb-1">
                Details, Suggestion, or Complaint
              </label>
              <textarea
                rows={3}
                value={feedbackMessage}
                onChange={(e) => setFeedbackMessage(e.target.value)}
                placeholder="Share a correction, mantra/translation note, complaint, or suggestion..."
                className="w-full rounded-xl border border-[#E6E1D6] dark:border-white/12 bg-[#F6F4EF] dark:bg-[#111317] px-3.5 py-2.5 text-xs text-[#1C1917] dark:text-[#F2EFE9] placeholder:text-[#78716C] dark:placeholder:text-[#8C877E] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A] dark:focus:ring-[#6B96FF]"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="submit"
                  disabled={!feedbackMessage.trim()}
                  className="px-4 py-2 rounded-xl bg-[#1E3A8A] hover:bg-[#172D6B] dark:bg-[#2D4D9A] dark:hover:bg-[#3B6FD9] text-white text-xs font-medium disabled:opacity-45 transition-colors"
                >
                  Save Note Locally
                </button>
                <button
                  type="button"
                  disabled={!feedbackMessage.trim()}
                  onClick={handleCopyFeedbackReport}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#E6E1D6] dark:border-white/12 text-xs font-medium text-[#1C1917] dark:text-[#F2EFE9] hover:bg-[#F1EEE6] dark:hover:bg-[#1D2026] disabled:opacity-45 transition-colors"
                >
                  {copiedReport ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                      <span>Copied Report</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy Formatted Report</span>
                    </>
                  )}
                </button>
              </div>
              {feedbackSavedNotice && (
                <p className="text-xs text-emerald-700 dark:text-emerald-400">{feedbackSavedNotice}</p>
              )}
            </div>
          </form>

          {savedDrafts.length > 0 && (
            <div className="pt-3 border-t border-[#E6E1D6]/80 dark:border-white/[0.08] space-y-2">
              <p className="text-[11px] font-semibold text-[#78716C] dark:text-[#8C877E] tabular-nums">
                Saved Local Notes ({savedDrafts.length})
              </p>
              <div className="space-y-2">
                {savedDrafts.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-start justify-between gap-3 rounded-xl bg-[#F6F4EF] dark:bg-[#111317] border border-[#E6E1D6]/80 dark:border-white/[0.06] px-3 py-2.5 text-xs"
                  >
                    <div className="space-y-0.5 min-w-0">
                      <p className="font-medium text-[#1C1917] dark:text-[#F2EFE9]">
                        {item.category}
                        {item.reference ? ` · ${item.reference}` : ''}{' '}
                        <span className="font-normal text-[#78716C] dark:text-[#8C877E]">
                          ({item.createdAt})
                        </span>
                      </p>
                      <p className="text-[#57534E] dark:text-[#B8B3AA] break-words">
                        {item.message}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setSavedDrafts((prev) => prev.filter((d) => d.id !== item.id))
                      }
                      className="p-1 rounded-lg text-[#78716C] hover:text-red-600 dark:text-[#8C877E] dark:hover:text-red-400 shrink-0"
                      aria-label="Delete saved feedback note"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
