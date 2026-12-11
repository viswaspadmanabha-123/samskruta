import {useEffect, useMemo, useState} from 'react';
import {
  BookMarked,
  Check,
  ChevronLeft,
  ChevronRight,
  Layers,
  Loader2,
  Plus,
  Search,
  Volume2,
  X,
} from 'lucide-react';
import {fetchVocabularyBank} from '../data/learningLoader';
import type {WordBankBundle, WordBankEntry, WordBankPack} from '../types/learning';
import type {FlashcardItem} from '../types/sanskrit';

interface WordBankProps {
  flashcards: FlashcardItem[];
  onAddWordBankCard: (entry: WordBankEntry) => void;
  onAddWordBankPack: (entries: WordBankEntry[]) => number;
  onOpenFlashcards: () => void;
}

type PackGroupFilter = 'all' | 'everyday' | 'classical';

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

  const [groupFilter, setGroupFilter] = useState<PackGroupFilter>('all');
  const [selectedPackId, setSelectedPackId] = useState<string>('fruits');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [selectedWord, setSelectedWord] = useState<WordBankEntry | null>(null);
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

  const visiblePacks: WordBankPack[] = useMemo(() => {
    if (!bundle) return [];
    if (groupFilter === 'all') return bundle.packs;
    return bundle.packs.filter((p) => p.group === groupFilter);
  }, [bundle, groupFilter]);

  const activePack = useMemo(() => {
    if (visiblePacks.length === 0) return null;
    return visiblePacks.find((p) => p.id === selectedPackId) ?? visiblePacks[0];
  }, [visiblePacks, selectedPackId]);

  const matchingWords = useMemo(() => {
    if (!bundle) return [];
    const q = searchQuery.trim().toLowerCase();
    if (q) {
      const pool = visiblePacks.flatMap((p) => p.words);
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
  }, [bundle, visiblePacks, activePack, searchQuery]);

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

  const everydayCount = bundle.packs.filter((p) => p.group === 'everyday').length;
  const classicalCount = bundle.packs.filter((p) => p.group === 'classical').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="bg-white dark:bg-[#16181D] border border-[#E6E1D6] dark:border-white/[0.09] rounded-2xl p-5 sm:p-6 space-y-5">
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

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleAddPack}
              disabled={matchingWords.length === 0}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-xl bg-[#1E3A8A] hover:bg-[#172D6B] dark:bg-[#2D4D9A] dark:hover:bg-[#3B6FD9] text-white disabled:opacity-50 transition-colors tabular-nums"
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
                    Add {searchQuery.trim() ? 'Results' : 'Pack'} to Flashcards (
                    {unaddedInCurrentScope})
                  </span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onOpenFlashcards}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-xl border border-[#E6E1D6] dark:border-white/12 text-[#1C1917] dark:text-[#F2EFE9] hover:bg-[#F1EEE6] dark:hover:bg-[#1D2026] transition-colors"
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Open Flashcards</span>
            </button>
          </div>
        </div>

        {packAddedBanner && (
          <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-[#EEF2FA] dark:bg-[#1A243B] border border-[#1E3A8A]/20 dark:border-[#6B96FF]/30 text-xs text-[#1E3A8A] dark:text-[#93B4FF]">
            <span>{packAddedBanner}</span>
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

        {/* Group Filter + Search */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-3 border-t border-[#E6E1D6]/80 dark:border-white/[0.08]">
          <div className="inline-flex p-1 bg-[#F1EEE6] dark:bg-[#111317] rounded-xl self-start">
            {(
              [
                ['all', `All Packs (${bundle.packs.length})`],
                ['everyday', `Everyday Themes (${everydayCount})`],
                ['classical', `Classical Texts (${classicalCount})`],
              ] as const
            ).map(([gId, label]) => (
              <button
                key={gId}
                type="button"
                onClick={() => {
                  setGroupFilter(gId);
                  setPage(1);
                  setPackAddedBanner(null);
                  const first =
                    gId === 'all'
                      ? bundle.packs[0]
                      : bundle.packs.find((p) => p.group === gId);
                  if (first) {
                    setSelectedPackId(first.id);
                    if (first.words[0]) setSelectedWord(first.words[0]);
                  }
                }}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap tabular-nums ${
                  groupFilter === gId
                    ? 'bg-white dark:bg-[#22252C] text-[#1C1917] dark:text-[#F2EFE9] shadow-xs'
                    : 'text-[#57534E] dark:text-[#A4A097] hover:text-[#1C1917] dark:hover:text-[#F2EFE9]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-80">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#78716C] dark:text-[#8C877E]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
                setPackAddedBanner(null);
              }}
              placeholder="Search Sanskrit, IAST, root, or meaning…"
              className="w-full pl-8 pr-3 py-2 text-xs rounded-xl border border-[#E6E1D6] dark:border-white/12 bg-[#F6F4EF] dark:bg-[#111317] text-[#1C1917] dark:text-[#F2EFE9] placeholder:text-[#78716C] dark:placeholder:text-[#8C877E] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A] dark:focus:ring-[#6B96FF]"
            />
          </div>
        </div>

        {/* Visible Themed Pack Browser */}
        {!searchQuery.trim() && visiblePacks.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 pt-1">
            {visiblePacks.map((p) => {
              const isSelected = activePack?.id === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setSelectedPackId(p.id);
                    setPage(1);
                    setPackAddedBanner(null);
                    if (p.words[0]) setSelectedWord(p.words[0]);
                  }}
                  className={`text-left px-3 py-2.5 rounded-xl border transition-colors ${
                    isSelected
                      ? 'bg-[#EEF2FA] dark:bg-[#1A243B] border-[#1E3A8A] dark:border-[#6B96FF]'
                      : 'bg-[#FAF9F6] dark:bg-[#111317] border-[#E6E1D6] dark:border-white/[0.08] hover:border-[#1E3A8A]/50 dark:hover:border-[#6B96FF]/50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="text-xs font-semibold text-[#1C1917] dark:text-[#F2EFE9] truncate">
                      {p.title}
                    </span>
                    <span className="text-[11px] font-medium text-[#1E3A8A] dark:text-[#8FB0FF] tabular-nums shrink-0">
                      {p.words.length}
                    </span>
                  </div>
                  <p className="font-devanagari text-[11px] text-[#78716C] dark:text-[#A4A097] truncate mt-0.5">
                    {p.sanskritTitle}
                  </p>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Main Content: Word Grid + Śabda-Vimarśa Word Explorer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 xl:col-span-8 space-y-4 min-w-0">
          {!searchQuery.trim() && activePack && (
            <div className="bg-white dark:bg-[#16181D] border border-[#E6E1D6] dark:border-white/[0.09] rounded-2xl px-4 py-3.5 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-lg font-semibold text-[#1C1917] dark:text-[#F2EFE9]">
                  {activePack.title}{' '}
                  <span className="font-devanagari font-normal text-base text-[#78716C] dark:text-[#A4A097]">
                    · {activePack.sanskritTitle}
                  </span>
                </h2>
                <p className="text-xs text-[#57534E] dark:text-[#B8B3AA]">{activePack.description}</p>
              </div>
              <span className="text-xs font-medium text-[#78716C] dark:text-[#8C877E] tabular-nums">
                {activePack.words.length} words
              </span>
            </div>
          )}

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
                    onClick={() => setSelectedWord(entry)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedWord(entry);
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
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            speakWord(entry.word);
                          }}
                          className="p-1.5 rounded-lg text-[#57534E] dark:text-[#A4A097] hover:bg-[#F1EEE6] dark:hover:bg-[#22252C]"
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
                          className={`inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded-lg border transition-colors ${
                            isSaved
                              ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                              : 'border-[#E6E1D6] dark:border-white/12 text-[#1E3A8A] dark:text-[#93B4FF] hover:bg-[#EEF2FA] dark:hover:bg-[#1A243B]'
                          }`}
                          title={isSaved ? 'Already in Flashcards' : 'Add to Flashcards'}
                        >
                          {isSaved ? <Check className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                          <span>{isSaved ? 'Saved' : 'Card'}</span>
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
        </div>

        {/* Sticky Word Explorer (Śabda-Vimarśa) */}
        <aside className="lg:col-span-5 xl:col-span-4 lg:sticky lg:top-20 bg-white dark:bg-[#16181D] border border-[#E6E1D6] dark:border-white/[0.09] rounded-2xl p-5 space-y-4">
          {selectedWord ? (
            <>
              <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#E6E1D6] dark:border-white/[0.08]">
                <div>
                  <p className="text-[11px] font-semibold tracking-wider uppercase text-[#B45309] dark:text-[#F59E0B]">
                    Śabda-Vimarśa · Word Explorer
                  </p>
                  <h2 className="font-devanagari text-3xl font-semibold text-[#1C1917] dark:text-[#F2EFE9] mt-1">
                    {selectedWord.word}
                  </h2>
                  <p className="text-sm italic text-[#78716C] dark:text-[#A4A097]">
                    {selectedWord.iast}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => speakWord(selectedWord.word)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-[#E6E1D6] dark:border-white/12 text-[#57534E] dark:text-[#B8B3AA] hover:bg-[#F1EEE6] dark:hover:bg-[#1D2026]"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>Listen</span>
                </button>
              </div>

              <div className="space-y-1">
                <p className="text-[11px] font-semibold tracking-wider uppercase text-[#78716C] dark:text-[#8C877E]">
                  Artha · Meaning
                </p>
                <p className="text-sm font-medium text-[#1C1917] dark:text-[#F2EFE9] leading-relaxed">
                  {selectedWord.meaning}
                </p>
              </div>

              <div className="space-y-1.5 pt-2 border-t border-[#E6E1D6]/70 dark:border-white/[0.06]">
                <p className="text-[11px] font-semibold tracking-wider uppercase text-[#78716C] dark:text-[#8C877E]">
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
                <p className="text-[11px] font-semibold tracking-wider uppercase text-[#78716C] dark:text-[#8C877E]">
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
                  <p className="text-[11px] font-semibold tracking-wider uppercase text-[#78716C] dark:text-[#8C877E]">
                    Morphology · Prakṛti + Pratyaya
                  </p>
                  <p className="font-devanagari text-sm text-[#1C1917] dark:text-[#F2EFE9] bg-[#FAF9F6] dark:bg-[#111317] border border-[#E6E1D6] dark:border-white/[0.08] rounded-xl px-3 py-2">
                    {selectedWord.morphology}
                  </p>
                </div>
              )}

              {selectedWord.relatedForms && selectedWord.relatedForms.length > 0 && (
                <div className="space-y-1.5 pt-2 border-t border-[#E6E1D6]/70 dark:border-white/[0.06]">
                  <p className="text-[11px] font-semibold tracking-wider uppercase text-[#78716C] dark:text-[#8C877E]">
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
                  <p className="text-[11px] font-semibold tracking-wider uppercase text-[#78716C] dark:text-[#8C877E]">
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
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-xl bg-[#1E3A8A] dark:bg-[#2D4D9A] text-white disabled:opacity-50"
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
    </div>
  );
}
