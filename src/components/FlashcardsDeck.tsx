import {useCallback, useEffect, useMemo, useState} from 'react';
import {ChevronLeft, ChevronRight, Plus, RotateCw, Trash2, X} from 'lucide-react';
import type {FlashcardItem} from '../types/sanskrit';

interface FlashcardsDeckProps {
  cards: FlashcardItem[];
  onRateCard: (cardId: string, quality: 1 | 3 | 4 | 5) => void;
  onAddCustomCard: (
    card: Omit<FlashcardItem, 'id' | 'intervalDays' | 'easeFactor' | 'repetitions' | 'dueAt'>,
  ) => void;
  onDeleteCard: (cardId: string) => void;
}

const VOCAB_PAGE_SIZE = 8;

export default function FlashcardsDeck({
  cards,
  onRateCard,
  onAddCustomCard,
  onDeleteCard,
}: FlashcardsDeckProps) {
  const [filterMode, setFilterMode] = useState<'due' | 'all'>('all');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [vocabPage, setVocabPage] = useState(1);

  const [devanagari, setDevanagari] = useState('');
  const [iast, setIast] = useState('');
  const [rootOrStem, setRootOrStem] = useState('');
  const [grammarTag, setGrammarTag] = useState('');
  const [meaning, setMeaning] = useState('');
  const [sourceRef, setSourceRef] = useState('');

  const now = Date.now();
  const dueCount = useMemo(() => cards.filter((c) => c.dueAt <= now).length, [cards, now]);

  const activeDeck = useMemo(() => {
    if (filterMode === 'due') {
      const due = cards.filter((c) => c.dueAt <= now);
      return due.length > 0 ? due : [];
    }
    return cards;
  }, [cards, filterMode, now]);

  const safeIndex = activeDeck.length > 0 ? currentIndex % activeDeck.length : 0;
  const activeCard = activeDeck[safeIndex] ?? null;

  const totalVocabPages = Math.max(1, Math.ceil(activeDeck.length / VOCAB_PAGE_SIZE));
  const safeVocabPage = Math.min(vocabPage, totalVocabPages);
  const pagedVocab = useMemo(() => {
    const start = (safeVocabPage - 1) * VOCAB_PAGE_SIZE;
    return activeDeck.slice(start, start + VOCAB_PAGE_SIZE);
  }, [activeDeck, safeVocabPage]);

  const handleRate = useCallback(
    (quality: 1 | 3 | 4 | 5) => {
      if (!activeCard) return;
      onRateCard(activeCard.id, quality);
      setIsFlipped(false);
      setCurrentIndex((prev) => (activeDeck.length > 1 ? (prev + 1) % activeDeck.length : 0));
    },
    [activeCard, activeDeck.length, onRateCard],
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.code === 'Space' && activeCard) {
        e.preventDefault();
        setIsFlipped((f) => !f);
      } else if (isFlipped && activeCard) {
        if (e.key === '1') handleRate(1);
        if (e.key === '2') handleRate(3);
        if (e.key === '3') handleRate(4);
        if (e.key === '4') handleRate(5);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeCard, isFlipped, handleRate]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!devanagari.trim() || !meaning.trim()) return;
    onAddCustomCard({
      devanagari: devanagari.trim(),
      iast: iast.trim() || '—',
      rootOrStem: rootOrStem.trim() || '—',
      grammarTag: grammarTag.trim() || 'Vocabulary',
      meaning: meaning.trim(),
      sourceRef: sourceRef.trim() || 'Personal Deck',
    });
    setDevanagari('');
    setIast('');
    setRootOrStem('');
    setGrammarTag('');
    setMeaning('');
    setSourceRef('');
    setShowAddForm(false);
  };

  return (
    <div className="space-y-6">
      {/* Header & Deck Stats */}
      <section className="bg-white dark:bg-[#16181D] border border-[#E6E1D6] dark:border-white/[0.09] rounded-2xl p-6 md:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-[#78716C] dark:text-[#A4A097] tabular-nums">
            {cards.length} total cards · {dueCount} due for review
          </p>
          <h1 className="font-display text-2xl md:text-3xl font-semibold text-[#1C1917] dark:text-[#F2EFE9]">
            Interactive Sanskrit Flashcards
          </h1>
          <p className="font-reading text-sm text-[#57534E] dark:text-[#B8B3AA]">
            Spaced-repetition study deck synced with words saved from Read Texts and Word Bank.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center p-1 bg-[#F1EEE6] dark:bg-[#111317] rounded-xl">
            <button
              type="button"
              onClick={() => {
                setFilterMode('all');
                setCurrentIndex(0);
                setVocabPage(1);
                setIsFlipped(false);
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                filterMode === 'all'
                  ? 'bg-white dark:bg-[#22252C] text-[#1C1917] dark:text-[#F2EFE9] shadow-xs'
                  : 'text-[#57534E] dark:text-[#A4A097]'
              }`}
            >
              All Cards ({cards.length})
            </button>
            <button
              type="button"
              onClick={() => {
                setFilterMode('due');
                setCurrentIndex(0);
                setVocabPage(1);
                setIsFlipped(false);
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                filterMode === 'due'
                  ? 'bg-white dark:bg-[#22252C] text-[#1C1917] dark:text-[#F2EFE9] shadow-xs'
                  : 'text-[#57534E] dark:text-[#A4A097]'
              }`}
            >
              Due Now ({dueCount})
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowAddForm((p) => !p)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-xl bg-[#1E3A8A] hover:bg-[#172D6B] dark:bg-[#2D4D9A] dark:hover:bg-[#3B6FD9] text-white transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Card</span>
          </button>
        </div>
      </section>

      {/* Add Card Form */}
      {showAddForm && (
        <form
          onSubmit={handleCreate}
          className="bg-white dark:bg-[#16181D] border border-[#E6E1D6] dark:border-white/[0.09] rounded-2xl p-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-[#1C1917] dark:text-[#F2EFE9]">
              Create Flashcard
            </h2>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="p-1.5 rounded-lg text-[#78716C] dark:text-[#A4A097] hover:bg-[#F1EEE6] dark:hover:bg-[#1D2026]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <input
              required
              value={devanagari}
              onChange={(e) => setDevanagari(e.target.value)}
              placeholder="Devanāgarī word (e.g., धीतिः)"
              className="rounded-xl border border-[#E6E1D6] dark:border-white/12 bg-[#F6F4EF] dark:bg-[#111317] px-3 py-2 text-sm font-devanagari text-[#1C1917] dark:text-[#F2EFE9]"
            />
            <input
              value={iast}
              onChange={(e) => setIast(e.target.value)}
              placeholder="IAST (e.g., dhītiḥ)"
              className="rounded-xl border border-[#E6E1D6] dark:border-white/12 bg-[#F6F4EF] dark:bg-[#111317] px-3 py-2 text-sm text-[#1C1917] dark:text-[#F2EFE9]"
            />
            <input
              value={rootOrStem}
              onChange={(e) => setRootOrStem(e.target.value)}
              placeholder="Root / Stem (e.g., ध्यै + क्तिन्)"
              className="rounded-xl border border-[#E6E1D6] dark:border-white/12 bg-[#F6F4EF] dark:bg-[#111317] px-3 py-2 text-sm text-[#1C1917] dark:text-[#F2EFE9]"
            />
            <input
              value={grammarTag}
              onChange={(e) => setGrammarTag(e.target.value)}
              placeholder="Grammar tag (e.g., Prathamā Sg. F.)"
              className="rounded-xl border border-[#E6E1D6] dark:border-white/12 bg-[#F6F4EF] dark:bg-[#111317] px-3 py-2 text-sm text-[#1C1917] dark:text-[#F2EFE9]"
            />
            <input
              required
              value={meaning}
              onChange={(e) => setMeaning(e.target.value)}
              placeholder="English meaning"
              className="rounded-xl border border-[#E6E1D6] dark:border-white/12 bg-[#F6F4EF] dark:bg-[#111317] px-3 py-2 text-sm text-[#1C1917] dark:text-[#F2EFE9]"
            />
            <input
              value={sourceRef}
              onChange={(e) => setSourceRef(e.target.value)}
              placeholder="Source verse (e.g., Chamakam 1.1)"
              className="rounded-xl border border-[#E6E1D6] dark:border-white/12 bg-[#F6F4EF] dark:bg-[#111317] px-3 py-2 text-sm text-[#1C1917] dark:text-[#F2EFE9]"
            />
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              className="px-4 py-2 text-xs font-medium rounded-xl bg-[#1E3A8A] hover:bg-[#172D6B] dark:bg-[#2D4D9A] dark:hover:bg-[#3B6FD9] text-white"
            >
              Add to Deck
            </button>
          </div>
        </form>
      )}

      {/* Main Study Stage + Queue List */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 min-w-0">
          {activeCard ? (
            <div className="bg-white dark:bg-[#16181D] border border-[#E6E1D6] dark:border-white/[0.09] rounded-2xl p-6 sm:p-8 md:p-10 min-h-[360px] flex flex-col justify-between space-y-8">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#78716C] dark:text-[#A4A097] tabular-nums">
                <span>
                  Card {safeIndex + 1} of {activeDeck.length} · {activeCard.sourceRef}
                </span>
                <span>
                  Interval: {activeCard.intervalDays}d · Reps: {activeCard.repetitions}
                </span>
              </div>

              {/* Card Body */}
              <div
                onClick={() => setIsFlipped((f) => !f)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') setIsFlipped((f) => !f);
                }}
                className="flex-1 flex flex-col items-center justify-center text-center py-6 cursor-pointer select-none space-y-4"
              >
                <p className="font-devanagari text-4xl md:text-5xl text-[#1C1917] dark:text-[#F2EFE9] break-words">
                  {activeCard.devanagari}
                </p>
                <p className="font-reading text-base italic text-[#57534E] dark:text-[#B8B3AA]">
                  {activeCard.iast}
                </p>

                {isFlipped ? (
                  <div className="pt-6 mt-2 border-t border-[#E6E1D6] dark:border-white/[0.08] w-full max-w-lg space-y-2 transition-opacity duration-150">
                    <p className="font-reading text-lg font-medium text-[#1C1917] dark:text-[#F2EFE9]">
                      {activeCard.meaning}
                    </p>
                    <p className="text-xs text-[#57534E] dark:text-[#A4A097]">
                      <span className="font-devanagari">{activeCard.rootOrStem}</span> ·{' '}
                      {activeCard.grammarTag}
                    </p>
                    {activeCard.exampleLine && (
                      <p className="font-devanagari text-sm text-[#78716C] dark:text-[#A4A097] pt-2">
                        “{activeCard.exampleLine}”
                      </p>
                    )}
                  </div>
                ) : (
                  <p className="text-xs text-[#78716C] dark:text-[#8C877E] pt-4">
                    Click card or press Space to reveal meaning and morphology
                  </p>
                )}
              </div>

              {/* Controls */}
              <div className="pt-4 border-t border-[#E6E1D6] dark:border-white/[0.08]">
                {!isFlipped ? (
                  <button
                    type="button"
                    onClick={() => setIsFlipped(true)}
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-medium rounded-xl bg-[#1E3A8A] hover:bg-[#172D6B] dark:bg-[#2D4D9A] dark:hover:bg-[#3B6FD9] text-white transition-colors"
                  >
                    <RotateCw className="w-4 h-4" />
                    <span>Reveal Answer</span>
                  </button>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    <button
                      type="button"
                      onClick={() => handleRate(1)}
                      className="px-3 py-2.5 text-xs font-medium rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50/70 dark:bg-red-950/35 text-red-700 dark:text-red-300 hover:bg-red-100/80 dark:hover:bg-red-950/50"
                    >
                      1 · Again (Today)
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRate(3)}
                      className="px-3 py-2.5 text-xs font-medium rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/35 text-amber-800 dark:text-amber-300 hover:bg-amber-100/80 dark:hover:bg-amber-950/50"
                    >
                      2 · Hard (1d)
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRate(4)}
                      className="px-3 py-2.5 text-xs font-medium rounded-xl border border-[#1E3A8A]/25 dark:border-[#6B96FF]/35 bg-[#EEF2FA] dark:bg-[#1A243B] text-[#1E3A8A] dark:text-[#93B4FF] hover:bg-[#E2E9F7] dark:hover:bg-[#22304D]"
                    >
                      3 · Good ({Math.max(1, Math.round(activeCard.intervalDays * activeCard.easeFactor) || 3)}d)
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRate(5)}
                      className="px-3 py-2.5 text-xs font-medium rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/70 dark:bg-emerald-950/35 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100/80 dark:hover:bg-emerald-950/50"
                    >
                      4 · Easy ({Math.max(4, Math.round((activeCard.intervalDays || 2) * 2.2))}d)
                    </button>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="bg-white dark:bg-[#16181D] border border-[#E6E1D6] dark:border-white/[0.09] rounded-2xl p-10 text-center space-y-3">
              <p className="text-base font-medium text-[#1C1917] dark:text-[#F2EFE9]">
                All due cards reviewed for today.
              </p>
              <button
                type="button"
                onClick={() => setFilterMode('all')}
                className="px-4 py-2 text-xs font-medium rounded-xl bg-[#1E3A8A] dark:bg-[#2D4D9A] text-white"
              >
                Review Full Deck
              </button>
            </div>
          )}
        </div>

        {/* Deck Roster — clean paginated list with zero internal scrollbars */}
        <div className="lg:col-span-5 bg-white dark:bg-[#16181D] border border-[#E6E1D6] dark:border-white/[0.09] rounded-2xl p-5 space-y-3 min-w-0">
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#E6E1D6] dark:border-white/[0.08]">
            <h2 className="font-display text-lg font-semibold text-[#1C1917] dark:text-[#F2EFE9]">
              Deck Vocabulary ({activeDeck.length})
            </h2>

            {totalVocabPages > 1 && (
              <div className="inline-flex items-center gap-1.5 text-xs text-[#78716C] dark:text-[#A4A097] tabular-nums">
                <button
                  type="button"
                  disabled={safeVocabPage <= 1}
                  onClick={() => setVocabPage((p) => Math.max(1, p - 1))}
                  className="p-1 rounded-lg border border-[#E6E1D6] dark:border-white/12 disabled:opacity-35 hover:bg-[#F1EEE6] dark:hover:bg-[#1D2026]"
                  aria-label="Previous vocabulary page"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <span>
                  {safeVocabPage} / {totalVocabPages}
                </span>
                <button
                  type="button"
                  disabled={safeVocabPage >= totalVocabPages}
                  onClick={() => setVocabPage((p) => Math.min(totalVocabPages, p + 1))}
                  className="p-1 rounded-lg border border-[#E6E1D6] dark:border-white/12 disabled:opacity-35 hover:bg-[#F1EEE6] dark:hover:bg-[#1D2026]"
                  aria-label="Next vocabulary page"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          <div className="divide-y divide-[#E6E1D6]/80 dark:divide-white/[0.07]">
            {pagedVocab.map((card, localIdx) => {
              const globalIdx = (safeVocabPage - 1) * VOCAB_PAGE_SIZE + localIdx;
              const isSelected = globalIdx === safeIndex;
              return (
                <div
                  key={card.id}
                  className={`py-2.5 px-2.5 flex items-center justify-between gap-3 rounded-xl transition-colors min-w-0 ${
                    isSelected ? 'bg-[#EEF2FA] dark:bg-[#1A243B]' : ''
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setCurrentIndex(globalIdx);
                      setIsFlipped(false);
                    }}
                    className="text-left min-w-0 flex-1"
                  >
                    <div className="flex flex-wrap items-baseline gap-2 min-w-0">
                      <span className="font-devanagari text-[15px] text-[#1C1917] dark:text-[#F2EFE9] break-words">
                        {card.devanagari}
                      </span>
                      <span className="font-reading text-xs italic text-[#78716C] dark:text-[#A4A097] truncate">
                        {card.iast}
                      </span>
                    </div>
                    <p className="text-xs text-[#57534E] dark:text-[#B8B3AA] truncate">
                      {card.meaning} · {card.sourceRef}
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteCard(card.id)}
                    className="p-1.5 text-[#78716C] dark:text-[#8C877E] hover:text-red-600 dark:hover:text-red-400 rounded-lg shrink-0"
                    aria-label={`Remove ${card.iast} from deck`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
