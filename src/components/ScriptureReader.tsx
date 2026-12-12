import {useCallback, useEffect, useMemo, useState} from 'react';
import {
  BookOpenText,
  Bookmark,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  GitBranch,
  Grid2x2,
  Library,
  Loader2,
  Plus,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import {stripVedicAccents} from '../data/corpus';
import {groupCorpusTexts} from '../data/corpusOrder';
import type {
  FlashcardItem,
  ScriptDisplayMode,
  ScriptureText,
  VerseEntry,
  WordBreakdown,
} from '../types/sanskrit';
import HighlightedSelect from './HighlightedSelect';

interface ScriptureReaderProps {
  texts: ScriptureText[];
  selectedTextId: string;
  onSelectText: (id: string) => void;
  isLoadingText?: boolean;
  loadError?: string | null;
  bookmarks: string[];
  onToggleBookmark: (verseId: string) => void;
  flashcards: FlashcardItem[];
  onAddFlashcard: (word: WordBreakdown, verse: VerseEntry) => void;
  onAddCustomVerse: (textId: string, verse: VerseEntry) => void;
  scriptMode: ScriptDisplayMode;
  fontScaleRem: number;
  showPadaccheda: boolean;
  showAnvaya: boolean;
  showAdvaitaSynthesis: boolean;
  showVedicAccents: boolean;
  openCustomVerseSignal: number;
}

type ReaderLayoutMode = 'focus' | 'list';
type ExtraPanel = 'bhashya' | 'karaka' | null;
type CommentarySource = 'shankara' | 'ramanuja' | 'madhva';

const LIST_PAGE_SIZE = 15;

function getVerseChapter(v: VerseEntry): string {
  return v.chapter || (v.shortRef?.includes('.') ? v.shortRef.split('.')[0] : '1');
}

function hasVerseCommentaries(v: VerseEntry): boolean {
  const c = v.commentaries;
  return Boolean(c?.shankara || c?.ramanuja || c?.madhva);
}

export default function ScriptureReader({
  texts,
  selectedTextId,
  onSelectText,
  isLoadingText = false,
  loadError = null,
  bookmarks,
  onToggleBookmark,
  flashcards,
  onAddFlashcard,
  onAddCustomVerse,
  scriptMode,
  fontScaleRem,
  showPadaccheda,
  showAnvaya,
  showAdvaitaSynthesis,
  showVedicAccents,
  openCustomVerseSignal,
}: ScriptureReaderProps) {
  const [layoutMode, setLayoutMode] = useState<ReaderLayoutMode>('focus');
  const [showLibraryDrawer, setShowLibraryDrawer] = useState(false);
  const [showVersePicker, setShowVersePicker] = useState(false);

  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);
  const [selectedChapter, setSelectedChapter] = useState<string>('all');

  const [focusIndex, setFocusIndex] = useState(0);
  const [listPage, setListPage] = useState(1);

  // Expanded panel below Summary ("Commentaries" or "Kāraka Syntax") per verse
  const [openExtraByVerse, setOpenExtraByVerse] = useState<Record<string, ExtraPanel>>({});
  const [activeCommentarySource, setActiveCommentarySource] =
    useState<CommentarySource>('shankara');
  const [showEarlierChapterTrace, setShowEarlierChapterTrace] = useState<
    Record<string, boolean>
  >({});

  // Dynamic Word Inspector (null by default until a Padapāṭha word is tapped)
  const [selectedWordState, setSelectedWordState] = useState<{
    word: WordBreakdown;
    verse: VerseEntry;
  } | null>(null);

  // Custom verse analyzer drawer state
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [customSanskrit, setCustomSanskrit] = useState('');
  const [customTranslation, setCustomTranslation] = useState('');
  const [customRef, setCustomRef] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analyzeError, setAnalyzeError] = useState<string | null>(null);

  const activeText = useMemo(
    () => texts.find((t) => t.id === selectedTextId) ?? texts[0],
    [texts, selectedTextId],
  );

  // Open custom verse form when triggered from top-right Display menu
  useEffect(() => {
    if (openCustomVerseSignal > 0) {
      setShowCustomForm(true);
    }
  }, [openCustomVerseSignal]);

  // Reset per-text navigation when switching texts
  useEffect(() => {
    setSelectedChapter('all');
    setFocusIndex(0);
    setListPage(1);
    setSearchQuery('');
    setOnlyBookmarked(false);
    setSelectedWordState(null);
    setShowVersePicker(false);
    setOpenExtraByVerse({});
    setShowEarlierChapterTrace({});
  }, [selectedTextId]);

  const allGroupedCatalogTexts = useMemo(() => groupCorpusTexts(texts), [texts]);

  const groupedCatalogTexts = useMemo(
    () =>
      selectedCategory === 'all'
        ? allGroupedCatalogTexts
        : allGroupedCatalogTexts.filter((g) => g.category === selectedCategory),
    [allGroupedCatalogTexts, selectedCategory],
  );

  const availableChapters = useMemo(() => {
    if (activeText.chapters && activeText.chapters.length > 0) {
      return activeText.chapters;
    }
    const derived: string[] = [];
    for (const v of activeText.verses) {
      const ch = getVerseChapter(v);
      if (ch && !derived.includes(ch)) derived.push(ch);
    }
    return derived;
  }, [activeText]);

  const filteredVerses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return activeText.verses.filter((v) => {
      if (onlyBookmarked && !bookmarks.includes(v.id)) {
        return false;
      }
      if (selectedChapter !== 'all' && getVerseChapter(v) !== selectedChapter) {
        return false;
      }
      if (!q) return true;
      return (
        v.ref.toLowerCase().includes(q) ||
        v.sectionTitle.toLowerCase().includes(q) ||
        v.devanagari.toLowerCase().includes(q) ||
        v.iast.toLowerCase().includes(q) ||
        v.translation.toLowerCase().includes(q) ||
        (v.anvayartha?.toLowerCase().includes(q) ?? false) ||
        (v.philologicalNote?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [activeText.verses, searchQuery, onlyBookmarked, bookmarks, selectedChapter]);

  // Clamp focusIndex whenever filteredVerses changes
  const safeFocusIndex = Math.min(focusIndex, Math.max(0, filteredVerses.length - 1));
  const focusedVerse = filteredVerses[safeFocusIndex] ?? null;

  // Cross-chapter boundary detection for Previous / Next buttons
  const canCrossChapters =
    availableChapters.length > 1 && !searchQuery.trim() && !onlyBookmarked;
  const currentChapterIdx =
    selectedChapter !== 'all' ? availableChapters.indexOf(selectedChapter) : -1;

  const prevNavInfo = useMemo(() => {
    if (filteredVerses.length === 0) {
      return {disabled: true, label: 'Previous', targetChapter: null as string | null, targetIndex: 0};
    }
    if (safeFocusIndex > 0) {
      const prevVerse = filteredVerses[safeFocusIndex - 1];
      const crossesChapter =
        selectedChapter === 'all' &&
        Boolean(
          focusedVerse &&
            prevVerse &&
            getVerseChapter(prevVerse) !== getVerseChapter(focusedVerse),
        );
      return {
        disabled: false,
        label: crossesChapter ? 'Previous Chapter' : 'Previous',
        targetChapter: null as string | null,
        targetIndex: safeFocusIndex - 1,
      };
    }
    if (canCrossChapters && selectedChapter !== 'all' && currentChapterIdx > 0) {
      const prevChapter = availableChapters[currentChapterIdx - 1];
      const prevChapterCount = activeText.verses.filter(
        (v) => getVerseChapter(v) === prevChapter,
      ).length;
      return {
        disabled: false,
        label: 'Previous Chapter',
        targetChapter: prevChapter,
        targetIndex: Math.max(0, prevChapterCount - 1),
      };
    }
    return {disabled: true, label: 'Previous', targetChapter: null as string | null, targetIndex: 0};
  }, [
    filteredVerses,
    safeFocusIndex,
    selectedChapter,
    focusedVerse,
    canCrossChapters,
    currentChapterIdx,
    availableChapters,
    activeText.verses,
  ]);

  const nextNavInfo = useMemo(() => {
    if (filteredVerses.length === 0) {
      return {disabled: true, label: 'Next Verse', targetChapter: null as string | null, targetIndex: 0};
    }
    if (safeFocusIndex < filteredVerses.length - 1) {
      const nextVerse = filteredVerses[safeFocusIndex + 1];
      const crossesChapter =
        selectedChapter === 'all' &&
        Boolean(
          focusedVerse &&
            nextVerse &&
            getVerseChapter(nextVerse) !== getVerseChapter(focusedVerse),
        );
      return {
        disabled: false,
        label: crossesChapter ? 'Next Chapter' : 'Next Verse',
        targetChapter: null as string | null,
        targetIndex: safeFocusIndex + 1,
      };
    }
    if (
      canCrossChapters &&
      selectedChapter !== 'all' &&
      currentChapterIdx >= 0 &&
      currentChapterIdx < availableChapters.length - 1
    ) {
      const nextChapter = availableChapters[currentChapterIdx + 1];
      return {
        disabled: false,
        label: 'Next Chapter',
        targetChapter: nextChapter,
        targetIndex: 0,
      };
    }
    return {disabled: true, label: 'Next Verse', targetChapter: null as string | null, targetIndex: 0};
  }, [
    filteredVerses,
    safeFocusIndex,
    selectedChapter,
    focusedVerse,
    canCrossChapters,
    currentChapterIdx,
    availableChapters,
  ]);

  const handleGoPrev = useCallback(() => {
    if (prevNavInfo.disabled) return;
    if (prevNavInfo.targetChapter !== null) {
      setSelectedChapter(prevNavInfo.targetChapter);
    }
    setFocusIndex(prevNavInfo.targetIndex);
    setSelectedWordState(null);
    setShowVersePicker(false);
  }, [prevNavInfo]);

  const handleGoNext = useCallback(() => {
    if (nextNavInfo.disabled) return;
    if (nextNavInfo.targetChapter !== null) {
      setSelectedChapter(nextNavInfo.targetChapter);
    }
    setFocusIndex(nextNavInfo.targetIndex);
    setSelectedWordState(null);
    setShowVersePicker(false);
  }, [nextNavInfo]);

  // Keep active commentary source valid for the focused verse
  useEffect(() => {
    if (!focusedVerse?.commentaries) return;
    const c = focusedVerse.commentaries;
    const hasCurrent =
      (activeCommentarySource === 'shankara' && Boolean(c.shankara)) ||
      (activeCommentarySource === 'ramanuja' && Boolean(c.ramanuja)) ||
      (activeCommentarySource === 'madhva' && Boolean(c.madhva));
    if (!hasCurrent) {
      if (c.shankara) setActiveCommentarySource('shankara');
      else if (c.ramanuja) setActiveCommentarySource('ramanuja');
      else if (c.madhva) setActiveCommentarySource('madhva');
    }
  }, [focusedVerse, activeCommentarySource]);

  // Keyboard arrow stepping in Focus Mode
  useEffect(() => {
    if (layoutMode !== 'focus') return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.key === 'ArrowLeft') {
        handleGoPrev();
      } else if (e.key === 'ArrowRight') {
        handleGoNext();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [layoutMode, handleGoPrev, handleGoNext]);

  const totalListPages = Math.max(1, Math.ceil(filteredVerses.length / LIST_PAGE_SIZE));
  const safeListPage = Math.min(listPage, totalListPages);
  const pagedListVerses = useMemo(() => {
    const start = (safeListPage - 1) * LIST_PAGE_SIZE;
    return filteredVerses.slice(start, start + LIST_PAGE_SIZE);
  }, [filteredVerses, safeListPage]);

  const isWordInDeck = (word: WordBreakdown, verse: VerseEntry) =>
    flashcards.some((fc) => fc.devanagari === word.word && fc.sourceRef === verse.ref);

  const handleToggleWord = (word: WordBreakdown, verse: VerseEntry) => {
    setSelectedWordState((prev) => {
      if (
        prev &&
        prev.verse.id === verse.id &&
        prev.word.word === word.word &&
        prev.word.iast === word.iast
      ) {
        return null;
      }
      return {word, verse};
    });
  };

  const handleAnalyzeCustomVerse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customSanskrit.trim()) return;
    setIsAnalyzing(true);
    setAnalyzeError(null);
    try {
      const res = await fetch('/api/analyze-verse', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          sanskrit: customSanskrit.trim(),
          translation: customTranslation.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to analyze verse.');
      }
      const newVerse: VerseEntry = {
        id: `custom-${Date.now()}`,
        ref: customRef.trim() || 'Custom Verse',
        sectionTitle: `Added to ${activeText.title}`,
        devanagari: data.devanagari || customSanskrit.trim(),
        iast: data.iast || '',
        padaccheda: data.padaccheda || '',
        anvaya: data.anvaya || '',
        meter: data.meter || undefined,
        translation: data.translation || customTranslation.trim(),
        words: Array.isArray(data.words) ? data.words : [],
      };
      onAddCustomVerse(activeText.id, newVerse);
      if (newVerse.words.length > 0) {
        setSelectedWordState({word: newVerse.words[0], verse: newVerse});
      }
      setCustomSanskrit('');
      setCustomTranslation('');
      setCustomRef('');
      setShowCustomForm(false);
    } catch (err) {
      setAnalyzeError(err instanceof Error ? err.message : 'Unable to parse Sanskrit verse.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const formatDevanagari = (text: string) =>
    !showVedicAccents ? stripVedicAccents(text) : text;

  const hasChapterContinuity =
    activeText.category === 'Upaniṣad' ||
    activeText.category === 'Advaita' ||
    activeText.id === 'bhagavad_gita';

  const isVedicMantraText =
    /veda|vedic/i.test(activeText.category) || activeText.id === 'shodashopachara-mantras';

  const getChapterArcInfo = useCallback(
    (verse: VerseEntry) => {
      const ch = getVerseChapter(verse);
      const chapterVerses = activeText.verses.filter((v) => getVerseChapter(v) === ch);
      const idxInChapter = chapterVerses.findIndex((v) => v.id === verse.id);
      const pos = idxInChapter >= 0 ? idxInChapter + 1 : 1;
      const earlierVerses = idxInChapter > 0 ? chapterVerses.slice(0, idxInChapter) : [];

      const summaryText =
        verse.philologicalNote ||
        verse.anvayartha ||
        (verse.translation ? `${verse.sectionTitle} — ${verse.translation}` : verse.sectionTitle);

      return {
        chapter: ch,
        position: pos,
        totalInChapter: chapterVerses.length,
        summaryText,
        earlierVerses,
      };
    },
    [activeText.verses],
  );

  const totalCountLabel = activeText.verseCount ?? activeText.verses.length;
  const totalCorpusVerses = useMemo(
    () => texts.reduce((sum, t) => sum + (t.verseCount ?? t.verses.length), 0),
    [texts],
  );

  // Reusable renderer for dynamic inline Word Inspector right below Padapāṭha
  const renderDynamicWordInspector = (verse: VerseEntry) => {
    if (!selectedWordState || selectedWordState.verse.id !== verse.id) {
      return null;
    }
    const {word} = selectedWordState;
    const saved = isWordInDeck(word, verse);
    return (
      <div className="mt-3 rounded-xl border border-[#1E3A8A]/25 dark:border-[#6B96FF]/35 bg-[#F6F4EF] dark:bg-[#111317] p-4 space-y-3 min-w-0">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold text-[#1E3A8A] dark:text-[#7BA4FF]">
              Word Inspector
            </p>
            <div className="flex flex-wrap items-baseline gap-2.5 mt-0.5">
              <span className="font-devanagari text-2xl text-[#1C1917] dark:text-[#F2EFE9] break-words">
                {word.word}
              </span>
              <span className="font-reading text-sm italic text-[#57534E] dark:text-[#A4A097] break-words">
                {word.iast}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setSelectedWordState(null)}
            className="p-1.5 rounded-lg text-[#78716C] dark:text-[#A4A097] hover:text-[#1C1917] dark:hover:text-[#F2EFE9] hover:bg-black/5 dark:hover:bg-white/10 shrink-0"
            aria-label="Close word inspector"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="font-reading text-[15px] text-[#1C1917] dark:text-[#F2EFE9] leading-relaxed">
          {word.meaning}
        </p>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#E6E1D6] dark:border-white/[0.08]">
          <p className="text-xs text-[#57534E] dark:text-[#A4A097] min-w-0">
            <span>{word.grammarTag}</span>
            {word.rootOrStem && word.rootOrStem !== 'Padapāṭha' && (
              <>
                <span aria-hidden="true"> · </span>
                <span className="font-devanagari">{word.rootOrStem}</span>
              </>
            )}
            {word.sandhiNote && (
              <>
                <span aria-hidden="true"> · </span>
                <span>{word.sandhiNote}</span>
              </>
            )}
          </p>

          <button
            type="button"
            disabled={saved}
            onClick={() => onAddFlashcard(word, verse)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              saved
                ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 cursor-default'
                : 'bg-[#1E3A8A] hover:bg-[#172D6B] dark:bg-[#2D4D9A] dark:hover:bg-[#3B6FD9] text-white'
            }`}
          >
            {saved ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Saved in Flashcards</span>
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
    );
  };

  // Reusable renderer for Commentaries & Kāraka Syntax option buttons + expanded panel
  const renderCommentariesAndKaraka = (verse: VerseEntry) => {
    const hasComm = hasVerseCommentaries(verse);
    const hasWheels = Boolean(verse.wheels && verse.wheels.length > 0);
    if (!hasComm && !hasWheels) return null;

    const activeExtra = openExtraByVerse[verse.id] ?? null;

    const toggleExtra = (panel: Exclude<ExtraPanel, null>) => {
      setOpenExtraByVerse((prev) => ({
        ...prev,
        [verse.id]: prev[verse.id] === panel ? null : panel,
      }));
    };

    const c = verse.commentaries;
    const effectiveSource: CommentarySource =
      activeCommentarySource === 'shankara' && c?.shankara
        ? 'shankara'
        : activeCommentarySource === 'ramanuja' && c?.ramanuja
          ? 'ramanuja'
          : activeCommentarySource === 'madhva' && c?.madhva
            ? 'madhva'
            : c?.shankara
              ? 'shankara'
              : c?.ramanuja
                ? 'ramanuja'
                : 'madhva';

    return (
      <div className="pt-3.5 border-t border-[#E6E1D6] dark:border-white/[0.08] space-y-3 min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          {hasComm && (
            <button
              type="button"
              onClick={() => toggleExtra('bhashya')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-xl border transition-colors whitespace-nowrap shrink-0 ${
                activeExtra === 'bhashya'
                  ? 'border-[#1E3A8A] dark:border-[#6B96FF] bg-[#EEF2FA] dark:bg-[#1A243B] text-[#1E3A8A] dark:text-[#93B4FF]'
                  : 'border-[#E6E1D6] dark:border-white/12 text-[#44403C] dark:text-[#D5D1C8] hover:bg-[#F1EEE6] dark:hover:bg-[#1D2026]'
              }`}
            >
              <BookOpenText className="w-3.5 h-3.5" />
              <span>Commentaries</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform ${
                  activeExtra === 'bhashya' ? 'rotate-180' : ''
                }`}
              />
            </button>
          )}

          {hasWheels && (
            <button
              type="button"
              onClick={() => toggleExtra('karaka')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-xl border transition-colors whitespace-nowrap shrink-0 ${
                activeExtra === 'karaka'
                  ? 'border-[#1E3A8A] dark:border-[#6B96FF] bg-[#EEF2FA] dark:bg-[#1A243B] text-[#1E3A8A] dark:text-[#93B4FF]'
                  : 'border-[#E6E1D6] dark:border-white/12 text-[#44403C] dark:text-[#D5D1C8] hover:bg-[#F1EEE6] dark:hover:bg-[#1D2026]'
              }`}
            >
              <GitBranch className="w-3.5 h-3.5" />
              <span>Kāraka Syntax</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform ${
                  activeExtra === 'karaka' ? 'rotate-180' : ''
                }`}
              />
            </button>
          )}
        </div>

        {activeExtra === 'bhashya' && c && (
          <div className="space-y-3 pt-1 min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              {c.shankara && (
                <button
                  type="button"
                  onClick={() => setActiveCommentarySource('shankara')}
                  className={`px-2.5 py-1 text-xs font-medium rounded-lg border transition-colors ${
                    effectiveSource === 'shankara'
                      ? 'border-[#1E3A8A] dark:border-[#6B96FF] bg-[#EEF2FA] dark:bg-[#1A243B] text-[#1E3A8A] dark:text-[#93B4FF]'
                      : 'border-[#E6E1D6] dark:border-white/12 text-[#57534E] dark:text-[#A4A097]'
                  }`}
                >
                  Śaṅkara
                </button>
              )}
              {c.ramanuja && (
                <button
                  type="button"
                  onClick={() => setActiveCommentarySource('ramanuja')}
                  className={`px-2.5 py-1 text-xs font-medium rounded-lg border transition-colors ${
                    effectiveSource === 'ramanuja'
                      ? 'border-[#1E3A8A] dark:border-[#6B96FF] bg-[#EEF2FA] dark:bg-[#1A243B] text-[#1E3A8A] dark:text-[#93B4FF]'
                      : 'border-[#E6E1D6] dark:border-white/12 text-[#57534E] dark:text-[#A4A097]'
                  }`}
                >
                  Rāmānuja
                </button>
              )}
              {c.madhva && (
                <button
                  type="button"
                  onClick={() => setActiveCommentarySource('madhva')}
                  className={`px-2.5 py-1 text-xs font-medium rounded-lg border transition-colors ${
                    effectiveSource === 'madhva'
                      ? 'border-[#1E3A8A] dark:border-[#6B96FF] bg-[#EEF2FA] dark:bg-[#1A243B] text-[#1E3A8A] dark:text-[#93B4FF]'
                      : 'border-[#E6E1D6] dark:border-white/12 text-[#57534E] dark:text-[#A4A097]'
                  }`}
                >
                  Madhva
                </button>
              )}
            </div>

            <div className="font-reading text-[15px] sm:text-[16px] leading-[1.8] text-[#44403C] dark:text-[#D5D1C8] max-w-[68ch] space-y-2">
              {effectiveSource === 'shankara' && c.shankara && <p>{c.shankara}</p>}
              {effectiveSource === 'ramanuja' && c.ramanuja && <p>{c.ramanuja}</p>}
              {effectiveSource === 'madhva' && c.madhva && <p>{c.madhva}</p>}
            </div>
          </div>
        )}

        {activeExtra === 'karaka' && verse.wheels && (
          <div className="space-y-4 pt-1 min-w-0">
            {verse.wheels.map((wh, wIdx) => {
              const entries = (
                [
                  ['Kriyā (Action)', wh.kriya],
                  ['Kartṛ (Agent)', wh.kartr],
                  ['Karma (Object)', wh.karma],
                  ['Karaṇa (Instrument)', wh.karana],
                  ['Sampradāna (Dative)', wh.sampradana],
                  ['Apādāna (Ablative)', wh.apadana],
                  ['Adhikaraṇa (Locative)', wh.adhikarana],
                ] as const
              ).filter(([, val]) => Boolean(val && val.trim()));

              return (
                <div key={`${verse.id}-wh-${wIdx}`} className="space-y-2">
                  <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5 text-xs">
                    {entries.map(([role, val]) => (
                      <div
                        key={role}
                        className="flex items-baseline justify-between gap-3 py-1.5 border-b border-[#E6E1D6] dark:border-white/[0.08]"
                      >
                        <dt className="font-medium text-[#78716C] dark:text-[#A4A097] shrink-0">
                          {role}
                        </dt>
                        <dd className="font-devanagari text-sm text-[#1C1917] dark:text-[#F2EFE9] text-right break-words">
                          {val}
                        </dd>
                      </div>
                    ))}
                  </dl>
                  {wh.note && (
                    <p className="text-xs font-devanagari text-[#78716C] dark:text-[#A4A097]">
                      {wh.note}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  // Reusable renderer for Anvaya -> Translation -> Advaita Synthesis -> Chapter Summary / Mantra Explanation -> Commentaries/Karaka
  const renderOrderedStudySections = (verse: VerseEntry) => {
    const arc = hasChapterContinuity ? getChapterArcInfo(verse) : null;
    const traceExpanded = Boolean(showEarlierChapterTrace[verse.id]);
    const advaitaSynthesis = verse.commentaries?.advaitaDeep;
    const wheelNotes = (verse.wheels ?? [])
      .map((w) => w.note?.trim())
      .filter((n): n is string => Boolean(n));
    const hasDistinctAnvayartha = Boolean(
      verse.anvayartha &&
        verse.anvayartha.trim() !== '' &&
        (!showAnvaya || verse.anvayartha.trim() !== verse.translation.trim()),
    );
    const mantraExplanationParts: string[] = [];
    if (isVedicMantraText) {
      if (!showAnvaya && verse.anvayartha?.trim()) {
        mantraExplanationParts.push(verse.anvayartha.trim());
      }
      if (verse.philologicalNote?.trim()) {
        mantraExplanationParts.push(verse.philologicalNote.trim());
      } else if (hasDistinctAnvayartha && showAnvaya && verse.anvayartha?.trim()) {
        mantraExplanationParts.push(verse.anvayartha.trim());
      }
      if (mantraExplanationParts.length === 0 && wheelNotes.length > 0) {
        mantraExplanationParts.push(wheelNotes.join(' '));
      }
    }

    return (
      <>
        {/* 4. Anvaya (Prose Order) directly below Padapāṭha (+ dynamic Word Inspector) */}
        {showAnvaya && verse.anvaya && (
          <div className="pt-3.5 border-t border-[#E6E1D6] dark:border-white/[0.08] space-y-1.5 min-w-0">
            <h2 className="text-xs font-semibold text-[#78716C] dark:text-[#A4A097]">
              Anvaya (Prose Order)
            </h2>
            <p className="font-devanagari text-[16px] sm:text-[17px] text-[#1C1917] dark:text-[#F2EFE9] leading-[1.85] break-words">
              {verse.anvaya}
            </p>
            {verse.anvayartha && (
              <p className="font-reading text-[14.5px] text-[#57534E] dark:text-[#B8B3AA] leading-relaxed">
                {verse.anvayartha}
              </p>
            )}
          </div>
        )}

        {/* 5. Translation directly after Anvaya with explicit 'Translation' header */}
        {verse.translation.trim() && (
          <div className="pt-3.5 border-t border-[#E6E1D6] dark:border-white/[0.08] space-y-1.5 min-w-0">
            <h2 className="text-xs font-semibold text-[#78716C] dark:text-[#A4A097]">Translation</h2>
            <p className="font-reading text-[16px] sm:text-[18px] leading-[1.75] text-[#1C1917] dark:text-[#F2EFE9]">
              {verse.translation}
            </p>
          </div>
        )}

        {/* 6. Advaita Synthesis directly below Translation (optional via Display Settings) */}
        {showAdvaitaSynthesis && advaitaSynthesis && (
          <div className="pt-3.5 border-t border-[#E6E1D6] dark:border-white/[0.08] space-y-1.5 min-w-0">
            <h2 className="text-xs font-semibold text-[#1E3A8A] dark:text-[#7BA4FF]">
              Advaita Synthesis
            </h2>
            <p className="font-reading text-[15px] sm:text-[16px] leading-[1.78] text-[#292524] dark:text-[#E5E1D8]">
              {advaitaSynthesis}
            </p>
          </div>
        )}

        {/* 7a. Summary of the Chapter So Far — strictly for continuous texts (Upaniṣads, Advaita, Bhagavad Gītā) */}
        {hasChapterContinuity && arc && (
          <div className="pt-3.5 border-t border-[#E6E1D6] dark:border-white/[0.08] space-y-2 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xs font-semibold text-[#78716C] dark:text-[#A4A097]">
                Summary of the Chapter So Far
              </h2>
              <span className="text-[11px] text-[#78716C] dark:text-[#8C877E] tabular-nums">
                Section {arc.chapter} · {arc.position} of {arc.totalInChapter}
              </span>
            </div>
            <p className="font-reading text-[15px] leading-[1.75] text-[#44403C] dark:text-[#C9C4BA]">
              {arc.summaryText}
            </p>

            {arc.earlierVerses.length > 0 && (
              <div>
                <button
                  type="button"
                  onClick={() =>
                    setShowEarlierChapterTrace((prev) => ({
                      ...prev,
                      [verse.id]: !prev[verse.id],
                    }))
                  }
                  className="text-xs font-medium text-[#1E3A8A] dark:text-[#7BA4FF] hover:underline"
                >
                  {traceExpanded
                    ? 'Hide earlier verses in this chapter'
                    : `Trace earlier verses in Section ${arc.chapter} (1–${arc.position - 1})`}
                </button>

                {traceExpanded && (
                  <ol className="mt-2.5 space-y-1.5 text-xs text-[#57534E] dark:text-[#B8B3AA] border-t border-[#E6E1D6]/80 dark:border-white/[0.06] pt-2.5">
                    {arc.earlierVerses.map((ev) => (
                      <li key={ev.id} className="leading-relaxed">
                        <span className="font-medium text-[#1C1917] dark:text-[#F2EFE9] tabular-nums mr-1.5">
                          {ev.shortRef || ev.ref}:
                        </span>
                        <span className="font-reading">
                          {ev.philologicalNote || ev.anvayartha || ev.translation}
                        </span>
                      </li>
                    ))}
                  </ol>
                )}
              </div>
            )}
          </div>
        )}

        {/* 7b. Mantra Meaning & Explanation — for Ṣoḍaśopacāra and Vedic mantras */}
        {isVedicMantraText && mantraExplanationParts.length > 0 && (
          <div className="pt-3.5 border-t border-[#E6E1D6] dark:border-white/[0.08] space-y-1.5 min-w-0">
            <h2 className="text-xs font-semibold text-[#78716C] dark:text-[#A4A097]">
              Mantra Meaning &amp; Explanation
            </h2>
            {mantraExplanationParts.map((part, idx) => (
              <p
                key={`${verse.id}-mexp-${idx}`}
                className="font-reading text-[15px] leading-[1.75] text-[#44403C] dark:text-[#C9C4BA]"
              >
                {part}
              </p>
            ))}
          </div>
        )}

        {/* 7c. Quiet Context & Grammar Note — only if a non-continuous, non-Vedic text supplies a philologicalNote */}
        {!hasChapterContinuity && !isVedicMantraText && verse.philologicalNote?.trim() && (
          <div className="pt-3.5 border-t border-[#E6E1D6] dark:border-white/[0.08] space-y-1.5 min-w-0">
            <h2 className="text-xs font-semibold text-[#78716C] dark:text-[#A4A097]">
              Context &amp; Grammar Note
            </h2>
            <p className="font-reading text-[15px] leading-[1.75] text-[#44403C] dark:text-[#C9C4BA]">
              {verse.philologicalNote}
            </p>
          </div>
        )}

        {/* 8. Commentaries & Kāraka Syntax options */}
        {renderCommentariesAndKaraka(verse)}
      </>
    );
  };

  return (
    <div className="max-w-[840px] mx-auto w-full space-y-4 sm:space-y-5 min-w-0">
      {/* Highlighted Scripture Selector & Navigation Bar */}
      <section className="bg-white dark:bg-[#16181D] border border-[#E6E1D6] dark:border-white/[0.09] rounded-2xl p-3 sm:px-4 space-y-3 min-w-0">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2.5 min-w-0">
          <div className="flex flex-wrap items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setShowLibraryDrawer((prev) => !prev)}
              className={`inline-flex items-center justify-between gap-2.5 px-3.5 py-2 text-sm font-medium rounded-xl border transition-colors min-w-0 max-w-full ${
                showLibraryDrawer
                  ? 'border-[#1E3A8A] dark:border-[#4F7DF3] bg-[#1E3A8A] dark:bg-[#2D4D9A] text-white'
                  : 'border-[#1E3A8A]/40 dark:border-[#6B96FF]/45 bg-[#EEF2FA]/85 dark:bg-[#1A243B] text-[#1E3A8A] dark:text-[#93B4FF] hover:border-[#1E3A8A]/70 dark:hover:border-[#6B96FF]/75 hover:bg-[#E2E9F7] dark:hover:bg-[#202D49]'
              }`}
            >
              <span className="inline-flex items-center gap-2 min-w-0">
                <Library className="w-4 h-4 shrink-0" />
                <span className="font-semibold truncate">{activeText.title}</span>
                <span className="font-devanagari font-normal opacity-80 hidden sm:inline truncate">
                  {activeText.sanskritTitle}
                </span>
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-semibold shrink-0 tabular-nums">
                <span>All {texts.length} Texts</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform ${
                    showLibraryDrawer ? 'rotate-180' : ''
                  }`}
                />
              </span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2 min-w-0">
            {availableChapters.length > 1 && (
              <HighlightedSelect
                ariaLabel="Filter by chapter or section"
                value={selectedChapter}
                onChange={(val) => {
                  setSelectedChapter(val);
                  setFocusIndex(0);
                  setListPage(1);
                  setSelectedWordState(null);
                }}
                selectClassName="py-1.5 text-xs"
              >
                <option value="all">All {availableChapters.length} sections</option>
                {availableChapters.map((ch) => (
                  <option key={ch} value={ch}>
                    Section {ch}
                  </option>
                ))}
              </HighlightedSelect>
            )}

            <div className="inline-flex items-center p-0.5 bg-[#F1EEE6] dark:bg-[#111317] rounded-xl shrink-0">
              <button
                type="button"
                onClick={() => setLayoutMode('focus')}
                className={`px-2.5 py-1 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  layoutMode === 'focus'
                    ? 'bg-white dark:bg-[#22252C] text-[#1C1917] dark:text-[#F2EFE9] shadow-xs'
                    : 'text-[#57534E] dark:text-[#A4A097] hover:text-[#1C1917] dark:hover:text-[#F2EFE9]'
                }`}
              >
                Focus
              </button>
              <button
                type="button"
                onClick={() => setLayoutMode('list')}
                className={`px-2.5 py-1 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  layoutMode === 'list'
                    ? 'bg-white dark:bg-[#22252C] text-[#1C1917] dark:text-[#F2EFE9] shadow-xs'
                    : 'text-[#57534E] dark:text-[#A4A097] hover:text-[#1C1917] dark:hover:text-[#F2EFE9]'
                }`}
              >
                List
              </button>
            </div>

            <div className="relative flex-1 sm:flex-initial min-w-[140px]">
              <Search className="w-3.5 h-3.5 text-[#78716C] dark:text-[#8C877E] absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setFocusIndex(0);
                  setListPage(1);
                }}
                placeholder="Find verse or word..."
                className="w-full sm:w-44 pl-8 pr-2.5 py-1.5 text-xs rounded-xl border border-[#E6E1D6] dark:border-white/12 bg-[#F6F4EF] dark:bg-[#111317] text-[#1C1917] dark:text-[#F2EFE9] placeholder:text-[#78716C] dark:placeholder:text-[#8C877E] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A] dark:focus:ring-[#6B96FF]"
              />
            </div>

            <button
              type="button"
              onClick={() => {
                setOnlyBookmarked((p) => !p);
                setFocusIndex(0);
                setListPage(1);
              }}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-xl border transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                onlyBookmarked
                  ? 'border-[#1E3A8A] dark:border-[#6B96FF] bg-[#EEF2FA] dark:bg-[#1A243B] text-[#1E3A8A] dark:text-[#93B4FF]'
                  : 'border-[#E6E1D6] dark:border-white/12 text-[#57534E] dark:text-[#A4A097] hover:bg-[#F1EEE6] dark:hover:bg-[#1D2026]'
              }`}
              title="Filter saved bookmarks"
            >
              <Bookmark className="w-3.5 h-3.5" fill={onlyBookmarked ? 'currentColor' : 'none'} />
              <span>{bookmarks.length}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Collapsible Scripture Library Drawer — Grouped & Ordered identically to Home */}
      {showLibraryDrawer && (
        <section className="bg-white dark:bg-[#16181D] border border-[#E6E1D6] dark:border-white/[0.09] rounded-2xl p-4 sm:p-5 space-y-4 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#E6E1D6] dark:border-white/[0.08]">
            <div className="flex flex-wrap items-center gap-1 p-1 bg-[#F1EEE6] dark:bg-[#111317] rounded-xl">
              <button
                type="button"
                onClick={() => setSelectedCategory('all')}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                  selectedCategory === 'all'
                    ? 'bg-white dark:bg-[#22252C] text-[#1C1917] dark:text-[#F2EFE9] shadow-xs'
                    : 'text-[#57534E] dark:text-[#A4A097] hover:text-[#1C1917] dark:hover:text-[#F2EFE9]'
                }`}
              >
                All ({texts.length})
              </button>
              {allGroupedCatalogTexts.map((group) => (
                <button
                  key={group.category}
                  type="button"
                  onClick={() => setSelectedCategory(group.category)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                    selectedCategory === group.category
                      ? 'bg-white dark:bg-[#22252C] text-[#1C1917] dark:text-[#F2EFE9] shadow-xs'
                      : 'text-[#57534E] dark:text-[#A4A097] hover:text-[#1C1917] dark:hover:text-[#F2EFE9]'
                  }`}
                >
                  {group.heading} ({group.items.length})
                </button>
              ))}
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs text-[#78716C] dark:text-[#8C877E] tabular-nums">
                {totalCorpusVerses.toLocaleString()} verses across {texts.length} texts
              </span>
              <button
                type="button"
                onClick={() => setShowLibraryDrawer(false)}
                className="p-1.5 rounded-lg text-[#78716C] dark:text-[#A4A097] hover:bg-[#F1EEE6] dark:hover:bg-[#1D2026]"
                aria-label="Close library picker"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {groupedCatalogTexts.length === 0 ? (
            <p className="py-6 text-center text-xs text-[#78716C] dark:text-[#A4A097]">
              No texts added to this category yet.
            </p>
          ) : (
            <div className="space-y-5 max-h-[65vh] overflow-y-auto pr-1">
              {groupedCatalogTexts.map((group) => (
                <div key={group.category} className="space-y-2.5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 pb-1.5 border-b border-[#E6E1D6]/70 dark:border-white/[0.06]">
                    <h3 className="font-display text-sm font-semibold text-[#1C1917] dark:text-[#F2EFE9]">
                      {group.heading}
                    </h3>
                    <span className="text-[11px] text-[#78716C] dark:text-[#8C877E] tabular-nums">
                      {group.levelHint} · {group.items.length}{' '}
                      {group.items.length === 1 ? 'work' : 'works'}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    {group.items.map((text) => {
                      const isSelected = text.id === activeText.id;
                      const count = text.verseCount ?? text.verses.length;
                      return (
                        <button
                          key={text.id}
                          type="button"
                          onClick={() => {
                            onSelectText(text.id);
                            setShowLibraryDrawer(false);
                          }}
                          className={`text-left p-3.5 rounded-xl border transition-colors min-w-0 ${
                            isSelected
                              ? 'border-[#1E3A8A] dark:border-[#6B96FF] bg-[#EEF2FA]/80 dark:bg-[#1A243B]'
                              : 'border-[#E6E1D6] dark:border-white/[0.08] hover:bg-[#F6F4EF] dark:hover:bg-[#1D2026]'
                          }`}
                        >
                          <div className="flex items-baseline justify-between gap-2">
                            <span className="font-display text-base font-semibold text-[#1C1917] dark:text-[#F2EFE9] truncate">
                              {text.title}
                            </span>
                            <span className="text-xs text-[#78716C] dark:text-[#8C877E] tabular-nums shrink-0">
                              {text.isPlaceholder ? 'Soon' : count}
                            </span>
                          </div>
                          <p className="font-devanagari text-sm text-[#57534E] dark:text-[#B8B3AA] mt-0.5 truncate">
                            {text.sanskritTitle}
                          </p>
                          <p className="text-[11px] text-[#78716C] dark:text-[#8C877E] mt-1 truncate">
                            {text.vedaTradition || text.category}
                            {text.subTitle ? ` · ${text.subTitle}` : ''}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Śānti Pāṭha (Default whenever the scripture has an opening peace invocation) */}
      {activeText.shanti && (
        <section className="bg-white dark:bg-[#16181D] border border-[#E6E1D6] dark:border-white/[0.09] rounded-2xl px-4 py-3.5 sm:px-6 text-center space-y-1 min-w-0">
          <p className="text-[11px] font-semibold text-[#78716C] dark:text-[#8C877E]">
            Śānti Pāṭha · {activeText.title}
          </p>
          <p className="font-devanagari text-base sm:text-[17px] whitespace-pre-line text-[#1C1917] dark:text-[#F2EFE9] leading-relaxed break-words">
            {formatDevanagari(activeText.shanti)}
          </p>
        </section>
      )}

      {/* Optional Custom Verse Parser Drawer */}
      {showCustomForm && (
        <form
          onSubmit={handleAnalyzeCustomVerse}
          className="bg-white dark:bg-[#16181D] border border-[#E6E1D6] dark:border-white/[0.09] rounded-2xl p-5 sm:p-6 space-y-4"
        >
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-xl font-semibold text-[#1C1917] dark:text-[#F2EFE9]">
                Add &amp; Parse Verse into {activeText.title}
              </h2>
              <p className="text-xs text-[#78716C] dark:text-[#A4A097] mt-0.5">
                Paste a śloka or mantra to generate padaccheda, anvaya, and word-by-word grammar tags.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowCustomForm(false)}
              className="p-2 rounded-lg text-[#78716C] dark:text-[#A4A097] hover:bg-[#F1EEE6] dark:hover:bg-[#1D2026]"
              aria-label="Close custom verse form"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-[#44403C] dark:text-[#D5D1C8] mb-1.5">
                Sanskrit Text (Devanāgarī or IAST)
              </label>
              <textarea
                rows={3}
                value={customSanskrit}
                onChange={(e) => setCustomSanskrit(e.target.value)}
                placeholder="e.g., योगस्थः कुरु कर्माणि सङ्गं त्यक्त्वा धनञ्जय ।"
                className="w-full rounded-xl border border-[#E6E1D6] dark:border-white/12 bg-[#F6F4EF] dark:bg-[#111317] px-3.5 py-2.5 text-sm font-devanagari text-[#1C1917] dark:text-[#F2EFE9] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A] dark:focus:ring-[#6B96FF]"
              />
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-[#44403C] dark:text-[#D5D1C8] mb-1.5">
                  Verse Reference
                </label>
                <input
                  type="text"
                  value={customRef}
                  onChange={(e) => setCustomRef(e.target.value)}
                  placeholder="e.g., Bhagavad Gītā 2.48"
                  className="w-full rounded-xl border border-[#E6E1D6] dark:border-white/12 bg-[#F6F4EF] dark:bg-[#111317] px-3.5 py-2 text-sm text-[#1C1917] dark:text-[#F2EFE9] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A] dark:focus:ring-[#6B96FF]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#44403C] dark:text-[#D5D1C8] mb-1.5">
                  Existing Translation (optional)
                </label>
                <input
                  type="text"
                  value={customTranslation}
                  onChange={(e) => setCustomTranslation(e.target.value)}
                  placeholder="Optional English translation"
                  className="w-full rounded-xl border border-[#E6E1D6] dark:border-white/12 bg-[#F6F4EF] dark:bg-[#111317] px-3.5 py-2 text-sm text-[#1C1917] dark:text-[#F2EFE9] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A] dark:focus:ring-[#6B96FF]"
                />
              </div>
            </div>
          </div>

          {analyzeError && (
            <p className="text-xs font-medium text-red-600 dark:text-red-400">{analyzeError}</p>
          )}

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setShowCustomForm(false)}
              className="px-4 py-2 text-xs font-medium rounded-xl border border-[#E6E1D6] dark:border-white/12 text-[#44403C] dark:text-[#D5D1C8] hover:bg-[#F1EEE6] dark:hover:bg-[#1D2026]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isAnalyzing || !customSanskrit.trim()}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-xl bg-[#1E3A8A] hover:bg-[#172D6B] dark:bg-[#2D4D9A] dark:hover:bg-[#3B6FD9] text-white disabled:opacity-50"
            >
              {isAnalyzing ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Sparkles className="w-3.5 h-3.5" />
              )}
              <span>{isAnalyzing ? 'Parsing Grammar...' : 'Analyze & Add to Reader'}</span>
            </button>
          </div>
        </form>
      )}

      {/* Centered Single-Column Verse Reading Stage */}
      <div className="space-y-4 min-w-0">
        {isLoadingText && activeText.verses.length === 0 ? (
          <div className="bg-white dark:bg-[#16181D] border border-[#E6E1D6] dark:border-white/[0.09] rounded-2xl p-12 text-center space-y-3">
            <Loader2 className="w-6 h-6 animate-spin text-[#1E3A8A] dark:text-[#6B96FF] mx-auto" />
            <p className="text-sm font-medium text-[#1C1917] dark:text-[#F2EFE9]">
              Loading {activeText.title} ({totalCountLabel} verses)...
            </p>
          </div>
        ) : loadError && activeText.verses.length === 0 ? (
          <div className="bg-white dark:bg-[#16181D] border border-red-200 dark:border-red-900/50 rounded-2xl p-10 text-center">
            <p className="text-sm font-medium text-red-700 dark:text-red-300">{loadError}</p>
          </div>
        ) : activeText.isPlaceholder && activeText.verses.length === 0 ? (
          <div className="bg-white dark:bg-[#16181D] border border-[#E6E1D6] dark:border-white/[0.09] rounded-2xl p-8 sm:p-10 text-center space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#1E3A8A] dark:text-[#7BA4FF]">
              Text in Preparation · Placeholder
            </p>
            <h2 className="font-display text-2xl font-semibold text-[#1C1917] dark:text-[#F2EFE9]">
              {activeText.title}{' '}
              <span className="font-devanagari font-normal text-[#57534E] dark:text-[#A4A097]">
                ({activeText.sanskritTitle})
              </span>
            </h2>
            <p className="font-reading text-sm text-[#57534E] dark:text-[#B8B3AA] max-w-xl mx-auto leading-relaxed">
              {activeText.placeholderNote || activeText.description}
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => setShowLibraryDrawer(true)}
                className="px-4 py-2 text-xs font-medium rounded-xl bg-[#1E3A8A] hover:bg-[#172D6B] dark:bg-[#2D4D9A] dark:hover:bg-[#3B6FD9] text-white transition-colors"
              >
                Choose Another Text from Library
              </button>
            </div>
          </div>
        ) : filteredVerses.length === 0 ? (
          <div className="bg-white dark:bg-[#16181D] border border-[#E6E1D6] dark:border-white/[0.09] rounded-2xl p-10 text-center space-y-2">
            <p className="text-sm font-medium text-[#1C1917] dark:text-[#F2EFE9]">
              No verses match your current filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setOnlyBookmarked(false);
                setSelectedChapter('all');
                setFocusIndex(0);
                setListPage(1);
              }}
              className="text-xs font-medium text-[#1E3A8A] dark:text-[#7BA4FF] hover:underline"
            >
              Reset reader filters
            </button>
          </div>
        ) : layoutMode === 'focus' && focusedVerse ? (
          /* ================= FOCUS MODE: SINGLE VERSE STAGE ================= */
          <article className="bg-white dark:bg-[#16181D] border border-[#E6E1D6] dark:border-white/[0.09] rounded-2xl p-4 sm:p-7 space-y-5 min-w-0 overflow-hidden">
            {/* 1. Header & Verse Stepper */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 border-b border-[#E6E1D6] dark:border-white/[0.08] min-w-0">
              <div className="min-w-0 flex-1">
                <p className="text-xs text-[#78716C] dark:text-[#A4A097] tabular-nums truncate">
                  {focusedVerse.ref}
                  {focusedVerse.speaker ? ` · ${focusedVerse.speaker}` : ''}
                  {focusedVerse.meter ? ` · ${focusedVerse.meter}` : ''}
                </p>
                <h1 className="font-display text-xl sm:text-2xl font-semibold text-[#1C1917] dark:text-[#F2EFE9] truncate">
                  {focusedVerse.sectionTitle}
                </h1>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setShowVersePicker((p) => !p)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-xl border transition-colors tabular-nums ${
                    showVersePicker
                      ? 'border-[#1E3A8A] dark:border-[#6B96FF] bg-[#1E3A8A] dark:bg-[#2D4D9A] text-white'
                      : 'border-[#1E3A8A]/35 dark:border-[#6B96FF]/40 bg-[#EEF2FA]/70 dark:bg-[#1A243B]/65 text-[#1E3A8A] dark:text-[#93B4FF] hover:border-[#1E3A8A]/65 dark:hover:border-[#6B96FF]/75'
                  }`}
                  title="Jump to any verse"
                >
                  <Grid2x2 className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {safeFocusIndex + 1} / {filteredVerses.length}
                  </span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 shrink-0 transition-transform ${
                      showVersePicker ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                <button
                  type="button"
                  onClick={() => onToggleBookmark(focusedVerse.id)}
                  className={`p-1.5 rounded-xl border transition-colors ${
                    bookmarks.includes(focusedVerse.id)
                      ? 'border-[#1E3A8A] dark:border-[#6B96FF] bg-[#EEF2FA] dark:bg-[#1A243B] text-[#1E3A8A] dark:text-[#93B4FF]'
                      : 'border-[#E6E1D6] dark:border-white/12 text-[#78716C] dark:text-[#A4A097] hover:text-[#1C1917] dark:hover:text-[#F2EFE9]'
                  }`}
                  aria-label="Toggle bookmark"
                >
                  <Bookmark
                    className="w-4 h-4"
                    fill={bookmarks.includes(focusedVerse.id) ? 'currentColor' : 'none'}
                  />
                </button>
              </div>
            </div>

            {/* Quick Verse Grid Popover */}
            {showVersePicker && (
              <div className="p-3 rounded-xl bg-[#F6F4EF] dark:bg-[#111317] border border-[#E6E1D6] dark:border-white/[0.08] max-h-48 overflow-y-auto">
                <div className="grid grid-cols-5 sm:grid-cols-9 gap-1.5">
                  {filteredVerses.map((v, idx) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => {
                        setFocusIndex(idx);
                        setSelectedWordState(null);
                        setShowVersePicker(false);
                      }}
                      className={`py-1.5 px-1 text-xs font-medium rounded-lg tabular-nums transition-colors truncate ${
                        idx === safeFocusIndex
                          ? 'bg-[#1E3A8A] dark:bg-[#2D4D9A] text-white'
                          : 'bg-white dark:bg-[#16181D] border border-[#E6E1D6] dark:border-white/10 text-[#44403C] dark:text-[#D5D1C8] hover:border-[#1E3A8A] dark:hover:border-[#6B96FF]'
                      }`}
                      title={v.ref}
                    >
                      {v.shortRef || idx + 1}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* 2. Primary Sanskrit & IAST Stage */}
            <div className="py-1 sm:py-2 text-center space-y-3 min-w-0">
              {(scriptMode === 'both' || scriptMode === 'devanagari') && (
                <p
                  className="font-devanagari whitespace-pre-line text-[#1C1917] dark:text-[#F2EFE9] leading-[2.0] break-words"
                  style={{fontSize: `${fontScaleRem}rem`}}
                >
                  {formatDevanagari(focusedVerse.devanagari)}
                </p>
              )}

              {(scriptMode === 'both' || scriptMode === 'iast') && (
                <p className="font-reading whitespace-pre-line text-[15px] sm:text-[17px] italic text-[#57534E] dark:text-[#B8B3AA] leading-relaxed max-w-2xl mx-auto break-words">
                  {focusedVerse.iast}
                </p>
              )}
            </div>

            {/* 3. Padapāṭha + Dynamic Word Inspector directly underneath */}
            {showPadaccheda && focusedVerse.words.length > 0 && (
              <div className="pt-3.5 border-t border-[#E6E1D6] dark:border-white/[0.08] space-y-2 min-w-0">
                <p className="text-[11px] font-medium text-[#78716C] dark:text-[#A4A097]">
                  Padapāṭha — tap any word to inspect
                </p>
                <div className="flex flex-wrap gap-1.5 min-w-0">
                  {focusedVerse.words.map((w, idx) => {
                    const isSelected =
                      selectedWordState?.verse.id === focusedVerse.id &&
                      selectedWordState?.word.word === w.word &&
                      selectedWordState?.word.iast === w.iast;
                    return (
                      <button
                        key={`${focusedVerse.id}-w-${idx}`}
                        type="button"
                        onClick={() => handleToggleWord(w, focusedVerse)}
                        className={`px-2.5 py-1 rounded-lg border text-left transition-colors max-w-full ${
                          isSelected
                            ? 'border-[#1E3A8A] dark:border-[#6B96FF] bg-[#EEF2FA] dark:bg-[#1A243B] text-[#1E3A8A] dark:text-[#93B4FF]'
                            : 'border-[#E6E1D6] dark:border-white/10 bg-[#F6F4EF] dark:bg-[#111317] text-[#1C1917] dark:text-[#F2EFE9] hover:border-[#1E3A8A]/40 dark:hover:border-white/25'
                        }`}
                        title={`${w.iast} — ${w.meaning}`}
                      >
                        <span className="font-devanagari text-sm sm:text-[15px] break-words">{w.word}</span>
                      </button>
                    );
                  })}
                </div>

                {renderDynamicWordInspector(focusedVerse)}
              </div>
            )}

            {/* 4–8. Anvaya -> Translation -> Advaita Synthesis -> Summary of Chapter So Far -> Commentaries & Kāraka Syntax */}
            {renderOrderedStudySections(focusedVerse)}

            {/* Cross-Chapter Previous / Next Footer Navigation */}
            <div className="pt-4 border-t border-[#E6E1D6] dark:border-white/[0.08] flex items-center justify-between gap-3">
              <button
                type="button"
                disabled={prevNavInfo.disabled}
                onClick={handleGoPrev}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-xl border border-[#E6E1D6] dark:border-white/12 text-[#1C1917] dark:text-[#F2EFE9] hover:bg-[#F1EEE6] dark:hover:bg-[#1D2026] disabled:opacity-35 transition-colors whitespace-nowrap shrink-0"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>{prevNavInfo.label}</span>
              </button>

              <span className="text-xs text-[#78716C] dark:text-[#8C877E] hidden sm:inline">
                ← / → keys to step
              </span>

              <button
                type="button"
                disabled={nextNavInfo.disabled}
                onClick={handleGoNext}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-xl bg-[#1E3A8A] hover:bg-[#172D6B] dark:bg-[#2D4D9A] dark:hover:bg-[#3B6FD9] text-white disabled:opacity-35 transition-colors whitespace-nowrap shrink-0"
              >
                <span>{nextNavInfo.label}</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </article>
        ) : (
          /* ================= LIST MODE: COMPACT STREAMLINED LIST ================= */
          <div className="space-y-4 min-w-0">
            {filteredVerses.length > LIST_PAGE_SIZE && (
              <div className="flex items-center justify-between gap-4 px-1 text-xs text-[#57534E] dark:text-[#A4A097] tabular-nums">
                <span>
                  Showing {(safeListPage - 1) * LIST_PAGE_SIZE + 1}–
                  {Math.min(safeListPage * LIST_PAGE_SIZE, filteredVerses.length)} of{' '}
                  {filteredVerses.length}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={safeListPage <= 1}
                    onClick={() => {
                      setListPage((p) => Math.max(1, p - 1));
                      window.scrollTo({top: 0, behavior: 'smooth'});
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[#E6E1D6] dark:border-white/12 bg-white dark:bg-[#16181D] disabled:opacity-40"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    <span>Prev</span>
                  </button>
                  <span className="font-medium text-[#1C1917] dark:text-[#F2EFE9]">
                    {safeListPage} / {totalListPages}
                  </span>
                  <button
                    type="button"
                    disabled={safeListPage >= totalListPages}
                    onClick={() => {
                      setListPage((p) => Math.min(totalListPages, p + 1));
                      window.scrollTo({top: 0, behavior: 'smooth'});
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[#E6E1D6] dark:border-white/12 bg-white dark:bg-[#16181D] disabled:opacity-40"
                  >
                    <span>Next</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}

            {pagedListVerses.map((verse, idx) => {
              const isBookmarked = bookmarks.includes(verse.id);
              return (
                <article
                  key={verse.id}
                  className="bg-white dark:bg-[#16181D] border border-[#E6E1D6] dark:border-white/[0.09] rounded-2xl p-4 sm:p-6 space-y-4 min-w-0 overflow-hidden"
                >
                  <div className="flex items-center justify-between gap-3 pb-2.5 border-b border-[#E6E1D6] dark:border-white/[0.08]">
                    <p className="text-xs text-[#78716C] dark:text-[#A4A097] tabular-nums truncate">
                      {verse.ref}
                      {verse.speaker ? ` · ${verse.speaker}` : ''}
                    </p>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          const globalIdx = (safeListPage - 1) * LIST_PAGE_SIZE + idx;
                          setFocusIndex(globalIdx);
                          setLayoutMode('focus');
                          window.scrollTo({top: 0, behavior: 'smooth'});
                        }}
                        className="px-2.5 py-1 text-xs font-medium rounded-lg border border-[#E6E1D6] dark:border-white/12 text-[#57534E] dark:text-[#D5D1C8] hover:bg-[#F1EEE6] dark:hover:bg-[#1D2026]"
                      >
                        Focus
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleBookmark(verse.id)}
                        className={`p-1.5 rounded-lg border transition-colors ${
                          isBookmarked
                            ? 'border-[#1E3A8A] dark:border-[#6B96FF] bg-[#EEF2FA] dark:bg-[#1A243B] text-[#1E3A8A] dark:text-[#93B4FF]'
                            : 'border-[#E6E1D6] dark:border-white/12 text-[#78716C] dark:text-[#A4A097] hover:text-[#1C1917] dark:hover:text-[#F2EFE9]'
                        }`}
                        aria-label="Bookmark verse"
                      >
                        <Bookmark
                          className="w-3.5 h-3.5"
                          fill={isBookmarked ? 'currentColor' : 'none'}
                        />
                      </button>
                    </div>
                  </div>

                  {/* Sanskrit + IAST */}
                  <div className="space-y-2">
                    {(scriptMode === 'both' || scriptMode === 'devanagari') && (
                      <p
                        className="font-devanagari whitespace-pre-line text-[#1C1917] dark:text-[#F2EFE9] leading-[1.95] break-words"
                        style={{fontSize: `${Math.max(1.2, fontScaleRem - 0.1)}rem`}}
                      >
                        {formatDevanagari(verse.devanagari)}
                      </p>
                    )}
                    {(scriptMode === 'both' || scriptMode === 'iast') && (
                      <p className="font-reading whitespace-pre-line text-sm italic text-[#57534E] dark:text-[#B8B3AA] leading-relaxed break-words">
                        {verse.iast}
                      </p>
                    )}
                  </div>

                  {/* Padapāṭha + Dynamic Word Inspector directly below */}
                  {showPadaccheda && verse.words.length > 0 && (
                    <div className="pt-2.5 border-t border-[#E6E1D6] dark:border-white/[0.08] space-y-2">
                      <div className="flex flex-wrap gap-1.5">
                        {verse.words.map((w, wIdx) => {
                          const isSelected =
                            selectedWordState?.verse.id === verse.id &&
                            selectedWordState?.word.word === w.word &&
                            selectedWordState?.word.iast === w.iast;
                          return (
                            <button
                              key={`${verse.id}-lw-${wIdx}`}
                              type="button"
                              onClick={() => handleToggleWord(w, verse)}
                              className={`px-2 py-0.5 rounded-lg border text-xs transition-colors ${
                                isSelected
                                  ? 'border-[#1E3A8A] dark:border-[#6B96FF] bg-[#EEF2FA] dark:bg-[#1A243B] text-[#1E3A8A] dark:text-[#93B4FF]'
                                  : 'border-[#E6E1D6] dark:border-white/10 text-[#1C1917] dark:text-[#F2EFE9] hover:border-[#1E3A8A]/40 dark:hover:border-white/25'
                              }`}
                            >
                              <span className="font-devanagari text-sm">{w.word}</span>
                            </button>
                          );
                        })}
                      </div>

                      {renderDynamicWordInspector(verse)}
                    </div>
                  )}

                  {/* Anvaya -> Translation -> Advaita Synthesis -> Chapter Summary -> Commentaries & Kāraka */}
                  {renderOrderedStudySections(verse)}
                </article>
              );
            })}

            {filteredVerses.length > LIST_PAGE_SIZE && (
              <div className="flex items-center justify-between gap-4 pt-2 text-xs text-[#57534E] dark:text-[#A4A097] tabular-nums">
                <span>
                  Page {safeListPage} of {totalListPages}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={safeListPage <= 1}
                    onClick={() => {
                      setListPage((p) => Math.max(1, p - 1));
                      window.scrollTo({top: 0, behavior: 'smooth'});
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-[#E6E1D6] dark:border-white/12 bg-white dark:bg-[#16181D] disabled:opacity-40"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    <span>Previous</span>
                  </button>
                  <button
                    type="button"
                    disabled={safeListPage >= totalListPages}
                    onClick={() => {
                      setListPage((p) => Math.min(totalListPages, p + 1));
                      window.scrollTo({top: 0, behavior: 'smooth'});
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-[#E6E1D6] dark:border-white/12 bg-white dark:bg-[#16181D] disabled:opacity-40"
                  >
                    <span>Next</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
