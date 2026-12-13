import {useEffect, useMemo, useState} from 'react';
import {
  BookMarked,
  Check,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Plus,
  Search,
  Volume2,
  X,
} from 'lucide-react';
import HighlightedSelect from './HighlightedSelect';
import {fetchVocabularyBank} from '../data/learningLoader';
import type {WordBankBundle, WordBankEntry} from '../types/learning';
import type {FlashcardItem} from '../types/sanskrit';

interface WordBankProps {
  flashcards: FlashcardItem[];
  onAddWordBankCard: (entry: WordBankEntry) => void;
  onAddWordBankPack: (entries: WordBankEntry[]) => number;
  onOpenFlashcards: () => void;
}

const WORDS_PER_PAGE = 24;

function speakWord(text: string) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    const clean = text.replace(/[\u0951-\u0954\u1CD0-\u1CFF]/g, '').replace(/[।॥|]+/g, ', ').trim();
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
    // Ignore browser speech synthesis failures
  }
}

export default function WordBank({
  flashcards,
  onAddWordBankCard,
  onAddWordBankPack,
  onOpenFlashcards,
}: WordBankProps) {
  const [bundle, setBundle] = useState<WordBankBundle | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [selectedPackId, setSelectedPackId] = useState<string>('fruits');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [selectedWord, setSelectedWord] = useState<WordBankEntry | null>(null);
  const [isMobileExplorerOpen, setIsMobileExplorerOpen] = useState(false);
  const [packAddedBanner, setPackAddedBanner] = useState<string | null>(null);

  const loadBank = () => {
    setIsLoading(true);
    setLoadError(null);
    fetchVocabularyBank()
      .then((data) => {
        setBundle(data);
        if (data.packs.length > 0) {
          setSelectedPackId((prev) =>
            data.packs.some((p) => p.id === prev) ? prev : data.packs[0].id,
          );
          if (data.packs[0].words[0]) {
            setSelectedWord((prev) => prev ?? data.packs[0].words[0]);
          }
        }
      })
      .catch((err) => {
        setLoadError(err instanceof Error ? err.message : 'Unable to load Word Bank.');
      })
      .finally(() => setIsLoading(false));
  };

  useEffect(() => {
    loadBank();
  }, []);

  const flashcardWordsSet = useMemo(
    () => new Set(flashcards.map((fc) => fc.devanagari.trim())),
    [flashcards],
  );

  const everydayPacks = useMemo(
    () => bundle?.packs.filter((p) => p.group === 'everyday') ?? [],
    [bundle],
  );

  const classicalPacks = useMemo(
    () => bundle?.packs.filter((p) => p.group === 'classical') ?? [],
    [bundle],
  );

  const activePack = useMemo(() => {
    if (!bundle || bundle.packs.length === 0) return null;
    return bundle.packs.find((p) => p.id === selectedPackId) ?? bundle.packs[0];
  }, [bundle, selectedPackId]);

  const activePackIndex = useMemo(() => {
    if (!bundle || !activePack) return -1;
    return bundle.packs.findIndex((p) => p.id === activePack.id);
  }, [bundle, activePack]);

  const prevPack =
    bundle && activePackIndex > 0 ? bundle.packs[activePackIndex - 1] : null;
  const nextPack =
    bundle && activePackIndex >= 0 && activePackIndex < bundle.packs.length - 1
      ? bundle.packs[activePackIndex + 1]
      : null;

  const handleSelectPack = (nextId: string, scrollToTop = false) => {
    setSelectedPackId(nextId);
    setSearchQuery('');
    setPage(1);
    setPackAddedBanner(null);
    setIsMobileExplorerOpen(false);
    const targetPack = bundle?.packs.find((p) => p.id === nextId);
    if (targetPack?.words[0]) setSelectedWord(targetPack.words[0]);
    if (scrollToTop && typeof window !== 'undefined') {
      window.scrollTo({top: 0, behavior: 'smooth'});
    }
  };

  const matchingWords = useMemo(() => {
    if (!bundle) return [];
    const q = searchQuery.trim().toLowerCase();
    if (q) {
      const pool = bundle.packs.flatMap((p) => p.words);
      return pool.filter(
        (w) =>
          w.word.toLowerCase().includes(q) ||
          w.iast.toLowerCase().includes(q) ||
          w.meaning.toLowerCase().includes(q) ||
          w.rootOrStem.toLowerCase().includes(q) ||
          w.padavibhaga.toLowerCase().includes(q),
      );
    }
    return activePack?.words ?? [];
  }, [bundle, activePack, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(matchingWords.length / WORDS_PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const pagedWords = useMemo(() => {
    const start = (safePage - 1) * WORDS_PER_PAGE;
    return matchingWords.slice(start, start + WORDS_PER_PAGE);
  }, [matchingWords, safePage]);

  const unaddedInCurrentScope = useMemo(
    () => matchingWords.filter((w) => !flashcardWordsSet.has(w.word.trim())).length,
    [matchingWords, flashcardWordsSet],
  );

  const selectedWordIndex = useMemo(() => {
    if (!selectedWord) return -1;
    return matchingWords.findIndex((w) => w.id === selectedWord.id);
  }, [matchingWords, selectedWord]);

  const prevWordEntry =
    selectedWordIndex > 0 ? matchingWords[selectedWordIndex - 1] : null;
  const nextWordEntry =
    selectedWordIndex >= 0 && selectedWordIndex < matchingWords.length - 1
      ? matchingWords[selectedWordIndex + 1]
      : null;

  const handleInspectWord = (entry: WordBankEntry) => {
    setSelectedWord(entry);
    setIsMobileExplorerOpen(true);
  };

  // Close mobile/tablet Word Explorer on Escape and lock body scroll only on < lg viewports
  useEffect(() => {
    if (!isMobileExplorerOpen || typeof window === 'undefined') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsMobileExplorerOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);

    const isMobileOrTablet = window.matchMedia('(max-width: 1023px)').matches;
    const prevOverflow = document.body.style.overflow;
    if (isMobileOrTablet) {
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      if (isMobileOrTablet) {
        document.body.style.overflow = prevOverflow;
      }
    };
  }, [isMobileExplorerOpen]);

  const handleAddPack = () => {
    const added = onAddWordBankPack(matchingWords);
    setPackAddedBanner(
      added > 0
        ? `Added ${added} new ${added === 1 ? 'word' : 'words'} to your Flashcards deck.`
        : 'All words in this selection are already in your Flashcards deck.',
    );
  };

  if (isLoading) {
    return (
      <div className="bg-white dark:bg-[#16181D] border border-[#E6E1D6] dark:border-white/[0.09] rounded-2xl p-10 flex items-center justify-center gap-3 text-sm text-[#57534E] dark:text-[#A4A097]">
        <Loader2 className="w-4 h-4 animate-spin" />
        <span>Loading Sanskrit Word Bank (शब्दकोशः)…</span>
      </div>
    );
  }

  if (loadError || !bundle) {
    return (
      <div className="bg-white dark:bg-[#16181D] border border-[#E6E1D6] dark:border-white/[0.09] rounded-2xl p-8 text-center space-y-3">
        <p className="text-sm text-red-600 dark:text-red-400">
          {loadError || 'Unable to load vocabulary bank.'}
        </p>
        <button
          type="button"
          onClick={loadBank}
          className="px-4 py-2 text-xs font-medium rounded-xl bg-[#1E3A8A] text-white"
        >
          Retry
        </button>
      </div>
    );
  }

  const isSearching = searchQuery.trim().length > 0;

  return (
    <div className="space-y-6">
      {/* Header & Single-Row Pack/Search Controls */}
      <section className="bg-white dark:bg-[#16181D] border border-[#E6E1D6] dark:border-white/[0.09] rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-medium text-[#78716C] dark:text-[#A4A097] tabular-nums">
              {bundle.packs.length} themed packs · {bundle.distinctWords} distinct words
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#1C1917] dark:text-[#F2EFE9]">
              Word Bank{' '}
              <span className="font-devanagari font-normal text-xl sm:text-2xl text-[#57534E] dark:text-[#A4A097]">
                · शब्दकोशः
              </span>
            </h1>
            <p className="font-reading text-sm text-[#57534E] dark:text-[#B8B3AA] max-w-3xl">
              {bundle.description}
            </p>
          </div>

          <button
            type="button"
            onClick={handleAddPack}
            disabled={matchingWords.length === 0}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-xl bg-[#1E3A8A] hover:bg-[#172D6B] dark:bg-[#2D4D9A] dark:hover:bg-[#3B6FD9] text-white disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 self-start lg:self-auto tabular-nums"
          >
            {unaddedInCurrentScope === 0 && matchingWords.length > 0 ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>All {matchingWords.length} in Flashcards</span>
              </>
            ) : (
              <>
                <Plus className="w-3.5 h-3.5" />
                <span>
                  Add {isSearching ? 'Results' : 'Pack'} to Flashcards ({unaddedInCurrentScope})
                </span>
              </>
            )}
          </button>
        </div>

        {packAddedBanner && (
          <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-[#EEF2FA] dark:bg-[#1A243B] border border-[#1E3A8A]/20 dark:border-[#6B96FF]/30 text-xs text-[#1E3A8A] dark:text-[#93B4FF]">
            <div className="flex flex-wrap items-center gap-3">
              <span>{packAddedBanner}</span>
              <button
                type="button"
                onClick={onOpenFlashcards}
                className="font-semibold underline underline-offset-2 hover:opacity-80"
              >
                Open Flashcards
              </button>
            </div>
            <button
              type="button"
              onClick={() => setPackAddedBanner(null)}
              className="p-0.5 hover:opacity-75"
              aria-label="Dismiss notification"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Pack Selector + Search */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 pt-3 border-t border-[#E6E1D6]/80 dark:border-white/[0.08] items-end">
          <HighlightedSelect
            id="wordbank-pack-select"
            label="Theme Pack"
            countHint={activePack ? `${activePack.words.length} words` : undefined}
            value={activePack?.id ?? selectedPackId}
            onChange={(nextId) => handleSelectPack(nextId)}
            className="md:col-span-6 lg:col-span-5"
          >
            {everydayPacks.length > 0 && (
              <optgroup label={`Everyday Themes (${everydayPacks.length})`}>
                {everydayPacks.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title} · {p.sanskritTitle} ({p.words.length})
                  </option>
                ))}
              </optgroup>
            )}
            {classicalPacks.length > 0 && (
              <optgroup label={`Classical Texts (${classicalPacks.length})`}>
                {classicalPacks.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title} · {p.sanskritTitle} ({p.words.length})
                  </option>
                ))}
              </optgroup>
            )}
          </HighlightedSelect>

          <div className="md:col-span-6 lg:col-span-7">
            <div className="flex items-center justify-between gap-2 mb-1 px-0.5">
              <label
                htmlFor="wordbank-search"
                className="text-[11px] font-medium text-[#57534E] dark:text-[#A4A097]"
              >
                Search All Words
              </label>
              {isSearching && (
                <span className="text-[11px] text-[#1E3A8A] dark:text-[#8FB0FF] tabular-nums">
                  {matchingWords.length} {matchingWords.length === 1 ? 'match' : 'matches'} across
                  all packs
                </span>
              )}
            </div>
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#78716C] dark:text-[#8C877E]" />
              <input
                id="wordbank-search"
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setPage(1);
                  setPackAddedBanner(null);
                }}
                placeholder="Search Sanskrit, IAST, root, or meaning…"
                className="w-full pl-8 pr-8 py-2 text-xs sm:text-sm rounded-xl border border-[#E6E1D6] dark:border-white/12 bg-[#F6F4EF] dark:bg-[#111317] text-[#1C1917] dark:text-[#F2EFE9] placeholder:text-[#78716C] dark:placeholder:text-[#8C877E] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A] dark:focus:ring-[#6B96FF]"
              />
              {isSearching && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setPage(1);
                  }}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 text-[#78716C] hover:text-[#1C1917] dark:text-[#A4A097] dark:hover:text-[#F2EFE9]"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Main Content: Word Grid + Śabda-Vimarśa Word Explorer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 xl:col-span-8 space-y-4 min-w-0">
          {!isSearching && activePack && (
            <div className="space-y-2.5 px-1">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <h2 className="font-display text-lg font-semibold text-[#1C1917] dark:text-[#F2EFE9]">
                    {activePack.title}{' '}
                    <span className="font-devanagari font-normal text-base text-[#78716C] dark:text-[#A4A097]">
                      · {activePack.sanskritTitle}
                    </span>
                  </h2>
                  <p className="text-xs text-[#57534E] dark:text-[#B8B3AA]">
                    {activePack.description}
                  </p>
                </div>
                <span className="text-xs font-medium text-[#78716C] dark:text-[#8C877E] tabular-nums">
                  Pack {activePackIndex + 1} of {bundle.packs.length} · {activePack.words.length}{' '}
                  words
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  disabled={!prevPack}
                  onClick={() => prevPack && handleSelectPack(prevPack.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-xl border border-[#E6E1D6] dark:border-white/12 bg-white dark:bg-[#16181D] text-[#1C1917] dark:text-[#F2EFE9] hover:bg-[#F1EEE6] dark:hover:bg-[#1D2026] disabled:opacity-35 transition-colors max-w-[48%] min-w-0"
                  title={prevPack ? `Previous Pack: ${prevPack.title}` : 'At first pack'}
                >
                  <ChevronLeft className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">
                    {prevPack ? `Prev: ${prevPack.title}` : 'Previous Pack'}
                  </span>
                </button>
                <button
                  type="button"
                  disabled={!nextPack}
                  onClick={() => nextPack && handleSelectPack(nextPack.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-xl border border-[#E6E1D6] dark:border-white/12 bg-white dark:bg-[#16181D] text-[#1C1917] dark:text-[#F2EFE9] hover:bg-[#F1EEE6] dark:hover:bg-[#1D2026] disabled:opacity-35 transition-colors max-w-[48%] min-w-0"
                  title={nextPack ? `Next Pack: ${nextPack.title}` : 'At last pack'}
                >
                  <span className="truncate">
                    {nextPack ? `Next: ${nextPack.title}` : 'Next Pack'}
                  </span>
                  <ChevronRight className="w-3.5 h-3.5 shrink-0" />
                </button>
              </div>
            </div>
          )}

          <p className="lg:hidden px-1 text-xs text-[#78716C] dark:text-[#A4A097]">
            Tap any word card to open Śabda-Vimarśa · Word Explorer.
          </p>

          {pagedWords.length === 0 ? (
            <div className="bg-white dark:bg-[#16181D] border border-[#E6E1D6] dark:border-white/[0.09] rounded-2xl p-8 text-center text-sm text-[#78716C] dark:text-[#A4A097]">
              No matching words found for &ldquo;{searchQuery}&rdquo;.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {pagedWords.map((entry) => {
                const isSelected = selectedWord?.id === entry.id;
                const isSaved = flashcardWordsSet.has(entry.word.trim());
                return (
                  <div
                    key={entry.id}
                    onClick={() => handleInspectWord(entry)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleInspectWord(entry);
                      }
                    }}
                    className={`text-left rounded-2xl border p-4 transition-colors cursor-pointer space-y-2.5 ${
                      isSelected
                        ? 'bg-[#EEF2FA]/60 dark:bg-[#1A243B] border-[#1E3A8A] dark:border-[#6B96FF]'
                        : 'bg-white dark:bg-[#16181D] border-[#E6E1D6] dark:border-white/[0.09] hover:border-[#1E3A8A]/50 dark:hover:border-[#6B96FF]/50'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-devanagari text-xl font-medium text-[#1C1917] dark:text-[#F2EFE9] leading-snug">
                          {entry.word}
                        </p>
                        <p className="text-xs italic text-[#78716C] dark:text-[#A4A097]">
                          {entry.iast}
                        </p>
                      </div>
                      <div className="flex items-center gap-0.5 shrink-0">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            speakWord(entry.word);
                          }}
                          className="min-w-[38px] min-h-[38px] sm:min-w-0 sm:min-h-0 p-1.5 inline-flex items-center justify-center rounded-lg text-[#78716C] dark:text-[#A4A097] hover:text-[#1C1917] dark:hover:text-[#F2EFE9] hover:bg-[#F1EEE6] dark:hover:bg-[#22252C]"
                          title="Pronounce Sanskrit word"
                          aria-label={`Pronounce ${entry.word}`}
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onAddWordBankCard(entry);
                          }}
                          disabled={isSaved}
                          className={`min-w-[38px] min-h-[38px] sm:min-w-0 sm:min-h-0 p-1.5 inline-flex items-center justify-center rounded-lg transition-colors ${
                            isSaved
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-[#1E3A8A] dark:text-[#93B4FF] hover:bg-[#EEF2FA] dark:hover:bg-[#1A243B]'
                          }`}
                          title={isSaved ? 'Saved in Flashcards' : 'Add to Flashcards'}
                          aria-label={isSaved ? `${entry.word} saved in flashcards` : `Add ${entry.word} to flashcards`}
                        >
                          {isSaved ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    </div>

                    <p className="text-xs sm:text-sm font-medium text-[#1C1917] dark:text-[#F2EFE9] leading-snug">
                      {entry.meaning}
                    </p>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E6E1D6]/60 dark:border-white/[0.06] text-[11px] text-[#78716C] dark:text-[#A4A097]">
                      <span>
                        Root / Stem:{' '}
                        <span className="font-devanagari text-xs text-[#1E3A8A] dark:text-[#93B4FF]">
                          {entry.rootOrStem}
                        </span>
                      </span>
                      <span className="font-devanagari">{entry.genderOrClass}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-2">
              <p className="text-xs text-[#78716C] dark:text-[#A4A097] tabular-nums">
                Page {safePage} of {totalPages} · {matchingWords.length} words
              </p>
              <div className="inline-flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg border border-[#E6E1D6] dark:border-white/12 text-[#1C1917] dark:text-[#F2EFE9] disabled:opacity-40"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>Prev</span>
                </button>
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg border border-[#E6E1D6] dark:border-white/12 text-[#1C1917] dark:text-[#F2EFE9] disabled:opacity-40"
                >
                  <span>Next</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* End-of-Pack Navigation */}
          {!isSearching && activePack && (
            <div className="pt-3 border-t border-[#E6E1D6] dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-2.5">
              <button
                type="button"
                disabled={!prevPack}
                onClick={() => prevPack && handleSelectPack(prevPack.id, true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-xl border border-[#E6E1D6] dark:border-white/12 bg-white dark:bg-[#16181D] text-[#1C1917] dark:text-[#F2EFE9] hover:bg-[#F1EEE6] dark:hover:bg-[#1D2026] disabled:opacity-35 transition-colors max-w-[48%] min-w-0"
              >
                <ChevronLeft className="w-4 h-4 shrink-0" />
                <span className="truncate">
                  {prevPack ? `Previous Pack: ${prevPack.title}` : 'First Pack'}
                </span>
              </button>

              <button
                type="button"
                disabled={!nextPack}
                onClick={() => nextPack && handleSelectPack(nextPack.id, true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-xl bg-[#1E3A8A] hover:bg-[#172D6B] dark:bg-[#2D4D9A] dark:hover:bg-[#3B6FD9] text-white disabled:opacity-35 transition-colors max-w-[48%] min-w-0"
              >
                <span className="truncate">
                  {nextPack ? `Next Pack: ${nextPack.title}` : 'Last Pack'}
                </span>
                <ChevronRight className="w-4 h-4 shrink-0" />
              </button>
            </div>
          )}
        </div>

        {/* Desktop Sticky Word Explorer (Śabda-Vimarśa) */}
        <aside className="hidden lg:block lg:col-span-5 xl:col-span-4 lg:sticky lg:top-20 bg-white dark:bg-[#16181D] border border-[#E6E1D6] dark:border-white/[0.09] rounded-2xl p-5 space-y-4">
          {selectedWord ? (
            <>
              <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#E6E1D6] dark:border-white/[0.08]">
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold text-[#B45309] dark:text-[#F59E0B]">
                    Śabda-Vimarśa · Word Explorer
                  </p>
                  <h2 className="font-devanagari text-3xl font-semibold text-[#1C1917] dark:text-[#F2EFE9] mt-1 break-words">
                    {selectedWord.word}
                  </h2>
                  <p className="text-sm italic text-[#78716C] dark:text-[#A4A097]">
                    {selectedWord.iast}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => speakWord(selectedWord.word)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-[#E6E1D6] dark:border-white/12 text-[#57534E] dark:text-[#B8B3AA] hover:bg-[#F1EEE6] dark:hover:bg-[#1D2026] whitespace-nowrap shrink-0"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>Listen</span>
                </button>
              </div>

              <div className="space-y-1">
                <p className="text-[11px] font-semibold text-[#78716C] dark:text-[#8C877E]">
                  Artha · Meaning
                </p>
                <p className="text-sm font-medium text-[#1C1917] dark:text-[#F2EFE9] leading-relaxed">
                  {selectedWord.meaning}
                </p>
              </div>

              <div className="space-y-1.5 pt-2 border-t border-[#E6E1D6]/70 dark:border-white/[0.06]">
                <p className="text-[11px] font-semibold text-[#78716C] dark:text-[#8C877E]">
                  Category · Padavibhāga
                </p>
                <div className="flex flex-wrap gap-1.5">
                  <span className="font-devanagari px-2.5 py-1 text-xs font-medium rounded-md bg-[#F6F4EF] dark:bg-[#111317] border border-[#E6E1D6] dark:border-white/10 text-[#1E3A8A] dark:text-[#93B4FF]">
                    {selectedWord.padavibhaga}
                  </span>
                  <span className="font-devanagari px-2.5 py-1 text-xs font-medium rounded-md bg-[#F6F4EF] dark:bg-[#111317] border border-[#E6E1D6] dark:border-white/10 text-[#57534E] dark:text-[#B8B3AA]">
                    {selectedWord.genderOrClass}
                  </span>
                </div>
              </div>

              <div className="space-y-1 pt-2 border-t border-[#E6E1D6]/70 dark:border-white/[0.06]">
                <p className="text-[11px] font-semibold text-[#78716C] dark:text-[#8C877E]">
                  Analysis · Rūpa
                </p>
                <p className="font-devanagari text-sm font-medium text-[#1C1917] dark:text-[#F2EFE9]">
                  प्रातिपदिक / धातुः:{' '}
                  <span className="text-[#1E3A8A] dark:text-[#93B4FF]">
                    {selectedWord.rootOrStem}
                  </span>
                </p>
                <p className="text-xs text-[#57534E] dark:text-[#B8B3AA]">{selectedWord.analysis}</p>
              </div>

              {selectedWord.morphology && (
                <div className="space-y-1 pt-2 border-t border-[#E6E1D6]/70 dark:border-white/[0.06]">
                  <p className="text-[11px] font-semibold text-[#78716C] dark:text-[#8C877E]">
                    Morphology · Prakṛti + Pratyaya
                  </p>
                  <p className="font-devanagari text-sm text-[#1C1917] dark:text-[#F2EFE9] bg-[#FAF9F6] dark:bg-[#111317] border border-[#E6E1D6] dark:border-white/[0.08] rounded-xl px-3 py-2">
                    {selectedWord.morphology}
                  </p>
                </div>
              )}

              {selectedWord.relatedForms && selectedWord.relatedForms.length > 0 && (
                <div className="space-y-1.5 pt-2 border-t border-[#E6E1D6]/70 dark:border-white/[0.06]">
                  <p className="text-[11px] font-semibold text-[#78716C] dark:text-[#8C877E]">
                    Related Forms
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedWord.relatedForms.map((rf, idx) => (
                      <span
                        key={idx}
                        className="font-devanagari px-2.5 py-1 text-xs rounded-md bg-[#F6F4EF] dark:bg-[#111317] border border-[#E6E1D6] dark:border-white/10 text-[#1C1917] dark:text-[#F2EFE9]"
                      >
                        {rf}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {selectedWord.example && selectedWord.example.sa && (
                <div className="space-y-1 pt-2 border-t border-[#E6E1D6]/70 dark:border-white/[0.06]">
                  <p className="text-[11px] font-semibold text-[#78716C] dark:text-[#8C877E]">
                    Prayoga · Example Usage
                  </p>
                  <p className="font-devanagari text-base text-[#1C1917] dark:text-[#F2EFE9] leading-relaxed">
                    {selectedWord.example.sa}
                  </p>
                  {selectedWord.example.en && (
                    <p className="font-reading text-xs text-[#57534E] dark:text-[#B8B3AA]">
                      {selectedWord.example.en}
                    </p>
                  )}
                  {selectedWord.example.iast && (
                    <p className="text-[11px] italic text-[#78716C] dark:text-[#A4A097]">
                      {selectedWord.example.iast}
                    </p>
                  )}
                </div>
              )}

              <div className="pt-2 flex items-center justify-between gap-2 border-t border-[#E6E1D6]/70 dark:border-white/[0.06]">
                <span className="text-[11px] text-[#78716C] dark:text-[#8C877E]">
                  {selectedWord.source}
                </span>
                <button
                  type="button"
                  onClick={() => onAddWordBankCard(selectedWord)}
                  disabled={flashcardWordsSet.has(selectedWord.word.trim())}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-xl bg-[#1E3A8A] dark:bg-[#2D4D9A] text-white disabled:opacity-50 whitespace-nowrap shrink-0"
                >
                  {flashcardWordsSet.has(selectedWord.word.trim()) ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>In Flashcards</span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add to Flashcards</span>
                    </>
                  )}
                </button>
              </div>
            </>
          ) : (
            <div className="py-10 text-center space-y-2 text-xs text-[#78716C] dark:text-[#A4A097]">
              <BookMarked className="w-6 h-6 mx-auto opacity-60" />
              <p>Select any word to inspect its root, morphology, related forms, and usage.</p>
            </div>
          )}
        </aside>
      </div>

      {/* Mobile & Tablet Slide-Up Word Explorer Sheet (< lg) */}
      {isMobileExplorerOpen && selectedWord && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex items-end sm:items-center justify-center sm:p-4 bg-black/50 backdrop-blur-xs"
          onClick={() => setIsMobileExplorerOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label={`Śabda-Vimarśa Word Explorer for ${selectedWord.word}`}
        >
          <div
            className="w-full sm:max-w-lg rounded-t-3xl sm:rounded-2xl max-h-[86vh] flex flex-col bg-white dark:bg-[#16181D] border-t sm:border border-[#E6E1D6] dark:border-white/12 shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Mobile grab handle */}
            <div className="sm:hidden pt-2.5 pb-1 flex justify-center shrink-0">
              <div className="w-10 h-1 rounded-full bg-[#D6D0C4] dark:bg-white/20" />
            </div>

            {/* Sheet Header */}
            <div className="px-5 pt-2 sm:pt-4 pb-3 border-b border-[#E6E1D6] dark:border-white/[0.08] flex items-start justify-between gap-3 shrink-0">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold text-[#B45309] dark:text-[#F59E0B]">
                  Śabda-Vimarśa · Word Explorer
                  {selectedWordIndex >= 0 && matchingWords.length > 0 && (
                    <span className="text-[#78716C] dark:text-[#A4A097] font-normal tabular-nums">
                      {' '}
                      · {selectedWordIndex + 1} / {matchingWords.length}
                    </span>
                  )}
                </p>
                <h2 className="font-devanagari text-2xl sm:text-3xl font-semibold text-[#1C1917] dark:text-[#F2EFE9] mt-0.5 break-words">
                  {selectedWord.word}
                </h2>
                <p className="text-sm italic text-[#78716C] dark:text-[#A4A097]">
                  {selectedWord.iast}
                </p>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => speakWord(selectedWord.word)}
                  className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-xl border border-[#E6E1D6] dark:border-white/12 text-[#57534E] dark:text-[#B8B3AA] hover:bg-[#F1EEE6] dark:hover:bg-[#1D2026] whitespace-nowrap shrink-0"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>Listen</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsMobileExplorerOpen(false)}
                  className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-xl text-[#78716C] dark:text-[#A4A097] hover:bg-[#F1EEE6] dark:hover:bg-[#1D2026]"
                  aria-label="Close word explorer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Scrollable Body */}
            <div className="overflow-y-auto px-5 py-4 space-y-4">
              <div className="space-y-1">
                <p className="text-[11px] font-semibold text-[#78716C] dark:text-[#8C877E]">
                  Artha · Meaning
                </p>
                <p className="text-sm sm:text-[15px] font-medium text-[#1C1917] dark:text-[#F2EFE9] leading-relaxed">
                  {selectedWord.meaning}
                </p>
              </div>

              <div className="space-y-1.5 pt-2.5 border-t border-[#E6E1D6]/70 dark:border-white/[0.06]">
                <p className="text-[11px] font-semibold text-[#78716C] dark:text-[#8C877E]">
                  Category · Padavibhāga
                </p>
                <p className="font-devanagari text-xs sm:text-sm text-[#1C1917] dark:text-[#F2EFE9]">
                  <span className="font-medium text-[#1E3A8A] dark:text-[#93B4FF]">
                    {selectedWord.padavibhaga}
                  </span>
                  <span className="text-[#78716C] dark:text-[#8C877E]" aria-hidden="true">
                    {' · '}
                  </span>
                  <span className="text-[#57534E] dark:text-[#B8B3AA]">
                    {selectedWord.genderOrClass}
                  </span>
                </p>
              </div>

              <div className="space-y-1 pt-2.5 border-t border-[#E6E1D6]/70 dark:border-white/[0.06]">
                <p className="text-[11px] font-semibold text-[#78716C] dark:text-[#8C877E]">
                  Analysis · Rūpa
                </p>
                <p className="font-devanagari text-sm font-medium text-[#1C1917] dark:text-[#F2EFE9]">
                  प्रातिपदिक / धातुः:{' '}
                  <span className="text-[#1E3A8A] dark:text-[#93B4FF]">
                    {selectedWord.rootOrStem}
                  </span>
                </p>
                <p className="text-xs text-[#57534E] dark:text-[#B8B3AA]">{selectedWord.analysis}</p>
              </div>

              {selectedWord.morphology && (
                <div className="space-y-1 pt-2.5 border-t border-[#E6E1D6]/70 dark:border-white/[0.06]">
                  <p className="text-[11px] font-semibold text-[#78716C] dark:text-[#8C877E]">
                    Morphology · Prakṛti + Pratyaya
                  </p>
                  <p className="font-devanagari text-sm text-[#1C1917] dark:text-[#F2EFE9] bg-[#FAF9F6] dark:bg-[#111317] border border-[#E6E1D6] dark:border-white/[0.08] rounded-xl px-3 py-2">
                    {selectedWord.morphology}
                  </p>
                </div>
              )}

              {selectedWord.relatedForms && selectedWord.relatedForms.length > 0 && (
                <div className="space-y-1.5 pt-2.5 border-t border-[#E6E1D6]/70 dark:border-white/[0.06]">
                  <p className="text-[11px] font-semibold text-[#78716C] dark:text-[#8C877E]">
                    Related Forms
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedWord.relatedForms.map((rf, idx) => (
                      <span
                        key={idx}
                        className="font-devanagari px-2.5 py-1 text-xs rounded-md bg-[#F6F4EF] dark:bg-[#111317] border border-[#E6E1D6] dark:border-white/10 text-[#1C1917] dark:text-[#F2EFE9]"
                      >
                        {rf}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {selectedWord.example && selectedWord.example.sa && (
                <div className="space-y-1 pt-2.5 border-t border-[#E6E1D6]/70 dark:border-white/[0.06]">
                  <p className="text-[11px] font-semibold text-[#78716C] dark:text-[#8C877E]">
                    Prayoga · Example Usage
                  </p>
                  <p className="font-devanagari text-base text-[#1C1917] dark:text-[#F2EFE9] leading-relaxed">
                    {selectedWord.example.sa}
                  </p>
                  {selectedWord.example.en && (
                    <p className="font-reading text-xs text-[#57534E] dark:text-[#B8B3AA]">
                      {selectedWord.example.en}
                    </p>
                  )}
                  {selectedWord.example.iast && (
                    <p className="text-[11px] italic text-[#78716C] dark:text-[#A4A097]">
                      {selectedWord.example.iast}
                    </p>
                  )}
                </div>
              )}

              <p className="text-[11px] text-[#78716C] dark:text-[#8C877E] pt-1">
                {selectedWord.source}
              </p>
            </div>

            {/* Pinned Sheet Action Bar */}
            <div className="shrink-0 px-5 py-3 border-t border-[#E6E1D6] dark:border-white/[0.08] bg-[#FAF9F6] dark:bg-[#111317] flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={!prevWordEntry}
                  onClick={() => prevWordEntry && setSelectedWord(prevWordEntry)}
                  className="min-h-[40px] inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-xl border border-[#E6E1D6] dark:border-white/12 bg-white dark:bg-[#16181D] text-[#1C1917] dark:text-[#F2EFE9] disabled:opacity-35 whitespace-nowrap shrink-0"
                  aria-label="Previous word"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Prev</span>
                </button>
                <button
                  type="button"
                  disabled={!nextWordEntry}
                  onClick={() => nextWordEntry && setSelectedWord(nextWordEntry)}
                  className="min-h-[40px] inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-xl border border-[#E6E1D6] dark:border-white/12 bg-white dark:bg-[#16181D] text-[#1C1917] dark:text-[#F2EFE9] disabled:opacity-35 whitespace-nowrap shrink-0"
                  aria-label="Next word"
                >
                  <span>Next</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => onAddWordBankCard(selectedWord)}
                disabled={flashcardWordsSet.has(selectedWord.word.trim())}
                className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-xl bg-[#1E3A8A] hover:bg-[#172D6B] dark:bg-[#2D4D9A] dark:hover:bg-[#3B6FD9] text-white disabled:opacity-50 whitespace-nowrap shrink-0"
              >
                {flashcardWordsSet.has(selectedWord.word.trim()) ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>In Flashcards</span>
                  </>
                ) : (
                  <>
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add to Flashcards</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
