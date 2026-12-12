import {useEffect, useRef, useState} from 'react';
import {Download, Moon, Plus, Sun} from 'lucide-react';
import FlashcardsDeck from './components/FlashcardsDeck';
import GrammarExercises from './components/GrammarExercises';
import HomeLanding from './components/HomeLanding';
import LearningPath from './components/LearningPath';
import ScriptureReader from './components/ScriptureReader';
import WordBank from './components/WordBank';
import {CORPUS_TEXTS} from './data/corpus';
import {fetchCorpusCatalog, fetchScriptureText} from './data/corpusLoader';
import {INITIAL_GRAMMAR_QUESTIONS, SEED_FLASHCARDS} from './data/exercises';
import type {VocabWord, WordBankEntry} from './types/learning';
import type {
  DifficultyLevel,
  ExerciseTopic,
  FlashcardItem,
  GrammarQuestion,
  ScriptDisplayMode,
  ScriptureText,
  VerseEntry,
  WordBreakdown,
} from './types/sanskrit';

type ActiveView = 'home' | 'learn' | 'grammar' | 'reader' | 'wordbank' | 'flashcards';

const STORAGE_KEYS = {
  theme: 'vakya_theme_v1',
  bookmarks: 'vakya_bookmarks_v1',
  customVerses: 'vakya_custom_verses_v1',
  flashcards: 'vakya_flashcards_v1',
  grammarStats: 'vakya_grammar_stats_v1',
  generatedQuestions: 'vakya_generated_questions_v1',
  completedModules: 'vakya_completed_modules_v1',
  displayPrefs: 'vakya_display_prefs_v1',
};

interface DisplayPrefs {
  scriptMode: ScriptDisplayMode;
  fontScaleRem: number;
  showPadaccheda: boolean;
  showAnvaya: boolean;
  showAdvaitaSynthesis: boolean;
  showVedicAccents: boolean;
}

const DEFAULT_DISPLAY_PREFS: DisplayPrefs = {
  scriptMode: 'both',
  fontScaleRem: 1.45,
  showPadaccheda: true,
  showAnvaya: true,
  showAdvaitaSynthesis: true,
  showVedicAccents: true,
};

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeView, setActiveView] = useState<ActiveView>('home');
  const [theme, setTheme] = useState<'light' | 'dark'>(() =>
    loadJson<'light' | 'dark'>(STORAGE_KEYS.theme, 'light'),
  );
  const [displayPrefs, setDisplayPrefs] = useState<DisplayPrefs>(() => ({
    ...DEFAULT_DISPLAY_PREFS,
    ...loadJson<Partial<DisplayPrefs>>(STORAGE_KEYS.displayPrefs, {}),
  }));
  const [showDisplayMenu, setShowDisplayMenu] = useState(false);
  const [customVerseTrigger, setCustomVerseTrigger] = useState(0);
  const displayMenuRef = useRef<HTMLDivElement | null>(null);

  const [catalogTexts, setCatalogTexts] = useState<ScriptureText[]>(CORPUS_TEXTS);
  const [loadedVersesByText, setLoadedVersesByText] = useState<Record<string, VerseEntry[]>>({});
  const [selectedTextId, setSelectedTextId] = useState<string>('shanti-mantras');
  const [isLoadingCorpus, setIsLoadingCorpus] = useState<boolean>(false);
  const [corpusLoadError, setCorpusLoadError] = useState<string | null>(null);

  const [customVersesByText, setCustomVersesByText] = useState<Record<string, VerseEntry[]>>(() =>
    loadJson<Record<string, VerseEntry[]>>(STORAGE_KEYS.customVerses, {}),
  );
  const [bookmarks, setBookmarks] = useState<string[]>(() =>
    loadJson<string[]>(STORAGE_KEYS.bookmarks, []),
  );
  const [flashcards, setFlashcards] = useState<FlashcardItem[]>(() =>
    loadJson<FlashcardItem[]>(STORAGE_KEYS.flashcards, SEED_FLASHCARDS),
  );
  const [grammarStats, setGrammarStats] = useState<{
    attempted: number;
    correct: number;
    streak: number;
  }>(() => loadJson(STORAGE_KEYS.grammarStats, {attempted: 0, correct: 0, streak: 0}));

  const [generatedQuestions, setGeneratedQuestions] = useState<GrammarQuestion[]>(() =>
    loadJson<GrammarQuestion[]>(STORAGE_KEYS.generatedQuestions, []),
  );

  const [completedModuleIds, setCompletedModuleIds] = useState<string[]>(() =>
    loadJson<string[]>(STORAGE_KEYS.completedModules, []),
  );

  const [grammarFilterSeed, setGrammarFilterSeed] = useState<{
    topic: 'All' | ExerciseTopic;
    level: 'All' | DifficultyLevel;
  } | null>(null);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem(STORAGE_KEYS.theme, JSON.stringify(theme));
  }, [theme]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.displayPrefs, JSON.stringify(displayPrefs));
  }, [displayPrefs]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.bookmarks, JSON.stringify(bookmarks));
  }, [bookmarks]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.customVerses, JSON.stringify(customVersesByText));
  }, [customVersesByText]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.flashcards, JSON.stringify(flashcards));
  }, [flashcards]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.grammarStats, JSON.stringify(grammarStats));
  }, [grammarStats]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.generatedQuestions, JSON.stringify(generatedQuestions));
  }, [generatedQuestions]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.completedModules, JSON.stringify(completedModuleIds));
  }, [completedModuleIds]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (displayMenuRef.current && !displayMenuRef.current.contains(e.target as Node)) {
        setShowDisplayMenu(false);
      }
    };
    if (showDisplayMenu) {
      document.addEventListener('mousedown', handleOutside);
    }
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [showDisplayMenu]);

  useEffect(() => {
    let cancelled = false;
    fetchCorpusCatalog()
      .then((catalog) => {
        if (cancelled || catalog.length === 0) return;
        setCatalogTexts(catalog);
        setSelectedTextId((prev) =>
          catalog.some((t) => t.id === prev)
            ? prev
            : catalog.some((t) => t.id === 'shanti-mantras')
              ? 'shanti-mantras'
              : catalog[0].id,
        );
      })
      .catch(() => {
        // Keep built-in fallback texts if catalog JSON is unavailable
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const activeCatalogEntry = catalogTexts.find((t) => t.id === selectedTextId);
    if (!activeCatalogEntry) return;
    if (activeCatalogEntry.isPlaceholder) {
      setIsLoadingCorpus(false);
      setCorpusLoadError(null);
      return;
    }
    if (activeCatalogEntry.verses.length > 0 || loadedVersesByText[selectedTextId]) return;

    let cancelled = false;
    setIsLoadingCorpus(true);
    setCorpusLoadError(null);
    fetchScriptureText(selectedTextId)
      .then((fullText) => {
        if (cancelled) return;
        setLoadedVersesByText((prev) => ({...prev, [selectedTextId]: fullText.verses}));
      })
      .catch((err) => {
        if (cancelled) return;
        setCorpusLoadError(err instanceof Error ? err.message : 'Unable to load scripture text.');
      })
      .finally(() => {
        if (!cancelled) setIsLoadingCorpus(false);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedTextId, catalogTexts, loadedVersesByText]);

  const mergedTexts: ScriptureText[] = catalogTexts.map((t) => {
    const baseVerses = loadedVersesByText[t.id] ?? t.verses;
    return {
      ...t,
      verses: [...baseVerses, ...(customVersesByText[t.id] ?? [])],
    };
  });

  const activeText = mergedTexts.find((t) => t.id === selectedTextId) ?? mergedTexts[0];

  const handleExportActiveTextJson = () => {
    if (!activeText || activeText.verses.length === 0) return;
    const payload = JSON.stringify(activeText, null, 2);
    const blob = new Blob([payload], {type: 'application/json'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeText.id}-structured.json`;
    a.click();
    URL.revokeObjectURL(url);
    setShowDisplayMenu(false);
  };

  const handleToggleBookmark = (verseId: string) => {
    setBookmarks((prev) =>
      prev.includes(verseId) ? prev.filter((id) => id !== verseId) : [...prev, verseId],
    );
  };

  const handleAddFlashcard = (word: WordBreakdown, verse: VerseEntry) => {
    setFlashcards((prev) => {
      if (prev.some((fc) => fc.devanagari === word.word && fc.sourceRef === verse.ref)) {
        return prev;
      }
      const next: FlashcardItem = {
        id: `fc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        devanagari: word.word,
        iast: word.iast,
        rootOrStem: word.rootOrStem,
        grammarTag: word.grammarTag,
        meaning: word.meaning,
        sourceRef: verse.ref,
        exampleLine: verse.devanagari.split('\n')[0],
        intervalDays: 0,
        easeFactor: 2.5,
        repetitions: 0,
        dueAt: Date.now(),
      };
      return [next, ...prev];
    });
  };

  const handleRateCard = (cardId: string, quality: 1 | 3 | 4 | 5) => {
    setFlashcards((prev) =>
      prev.map((card) => {
        if (card.id !== cardId) return card;
        let {repetitions, intervalDays, easeFactor} = card;
        if (quality < 3) {
          repetitions = 0;
          intervalDays = 0;
        } else {
          if (repetitions === 0) {
            intervalDays = quality === 5 ? 4 : 1;
          } else if (repetitions === 1) {
            intervalDays = quality === 5 ? 6 : 3;
          } else {
            intervalDays = Math.round(intervalDays * easeFactor * (quality === 5 ? 1.25 : 1));
          }
          repetitions += 1;
        }
        easeFactor = Math.max(
          1.3,
          easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02)),
        );
        const dueAt = Date.now() + intervalDays * 24 * 60 * 60 * 1000;
        return {
          ...card,
          repetitions,
          intervalDays,
          easeFactor,
          dueAt,
          lastReviewedAt: Date.now(),
        };
      }),
    );
  };

  const handleAddCustomCard = (
    card: Omit<FlashcardItem, 'id' | 'intervalDays' | 'easeFactor' | 'repetitions' | 'dueAt'>,
  ) => {
    setFlashcards((prev) => [
      {
        ...card,
        id: `fc-custom-${Date.now()}`,
        intervalDays: 0,
        easeFactor: 2.5,
        repetitions: 0,
        dueAt: Date.now(),
      },
      ...prev,
    ]);
  };

  const handleDeleteCard = (cardId: string) => {
    setFlashcards((prev) => prev.filter((c) => c.id !== cardId));
  };

  const handleAddVocabFlashcard = (word: VocabWord) => {
    setFlashcards((prev) => {
      if (prev.some((fc) => fc.devanagari === word.dev)) {
        return prev;
      }
      const next: FlashcardItem = {
        id: `fc-vocab-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        devanagari: word.dev,
        iast: word.iast,
        rootOrStem: word.dev,
        grammarTag: word.type,
        meaning: word.meaning,
        sourceRef: 'Level 01 · Starter Vocabulary',
        exampleLine: word.note,
        intervalDays: 0,
        easeFactor: 2.5,
        repetitions: 0,
        dueAt: Date.now(),
      };
      return [next, ...prev];
    });
  };

  const toFlashcardFromWordBank = (entry: WordBankEntry): FlashcardItem => ({
    id: `fc-wb-${entry.id}-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    devanagari: entry.word,
    iast: entry.iast,
    rootOrStem: entry.rootOrStem,
    grammarTag: entry.analysis || entry.genderOrClass,
    meaning: entry.meaning,
    sourceRef: entry.source,
    exampleLine: entry.example?.sa,
    intervalDays: 0,
    easeFactor: 2.5,
    repetitions: 0,
    dueAt: Date.now(),
  });

  const handleAddWordBankCard = (entry: WordBankEntry) => {
    setFlashcards((prev) => {
      if (prev.some((fc) => fc.devanagari.trim() === entry.word.trim())) {
        return prev;
      }
      return [toFlashcardFromWordBank(entry), ...prev];
    });
  };

  const handleAddWordBankPack = (entries: WordBankEntry[]): number => {
    const existing = new Set(flashcards.map((fc) => fc.devanagari.trim()));
    const fresh: FlashcardItem[] = [];
    for (const entry of entries) {
      const key = entry.word.trim();
      if (!key || existing.has(key)) continue;
      existing.add(key);
      fresh.push(toFlashcardFromWordBank(entry));
    }
    if (fresh.length > 0) {
      setFlashcards((prev) => {
        const current = new Set(prev.map((fc) => fc.devanagari.trim()));
        const uniqueFresh = fresh.filter((c) => !current.has(c.devanagari.trim()));
        return uniqueFresh.length > 0 ? [...uniqueFresh, ...prev] : prev;
      });
    }
    return fresh.length;
  };

  const handleAddCustomVerse = (textId: string, verse: VerseEntry) => {
    setCustomVersesByText((prev) => ({
      ...prev,
      [textId]: [...(prev[textId] ?? []), verse],
    }));
  };

  const handleRecordAnswer = (isCorrect: boolean) => {
    setGrammarStats((prev) => ({
      attempted: prev.attempted + 1,
      correct: prev.correct + (isCorrect ? 1 : 0),
      streak: isCorrect ? prev.streak + 1 : 0,
    }));
  };

  const handleToggleCompleteModule = (moduleId: string, forceComplete?: boolean) => {
    setCompletedModuleIds((prev) => {
      const exists = prev.includes(moduleId);
      if (forceComplete === true) {
        return exists ? prev : [...prev, moduleId];
      }
      return exists ? prev.filter((id) => id !== moduleId) : [...prev, moduleId];
    });
  };

  const allQuestions = [...INITIAL_GRAMMAR_QUESTIONS, ...generatedQuestions];

  return (
    <div className="min-h-screen flex flex-col">
      {/* Apple-Clean 3-Zone Top Bar */}
      <header className="border-b border-[#E6E1D6] dark:border-white/[0.09] bg-[#F6F4EF]/90 dark:bg-[#0E0F12]/90 backdrop-blur-xl sticky top-0 z-30">
        <div className="max-w-[1280px] mx-auto px-3 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-2 sm:gap-8">
          {/* Zone 1: Single text element wordmark */}
          <button
            type="button"
            onClick={() => setActiveView('home')}
            className="font-display text-lg sm:text-2xl font-semibold text-[#1C1917] dark:text-[#F2EFE9] whitespace-nowrap shrink-0 text-left inline-flex items-baseline gap-1.5"
          >
            <span>Prajñā</span>
            <span className="font-devanagari text-sm sm:text-base font-normal text-[#57534E] dark:text-[#A4A097]">
              (प्रज्ञा)
            </span>
          </button>

          {/* Zone 2: Primary workspace navigation */}
          <nav
            aria-label="Primary workspace navigation"
            className="flex items-center gap-3 sm:gap-6 overflow-x-auto no-scrollbar min-w-0"
          >
            {(
              [
                ['home', 'Home'],
                ['learn', 'Learn'],
                ['reader', 'Read Texts'],
                ['wordbank', 'Word Bank'],
                ['grammar', 'Grammar'],
                ['flashcards', 'Flashcards'],
              ] as const
            ).map(([view, label]) => {
              const isActive = activeView === view;
              return (
                <button
                  key={view}
                  type="button"
                  onClick={() => setActiveView(view)}
                  className={`py-1 text-[11px] sm:text-sm font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'border-[#1E3A8A] dark:border-[#6B96FF] text-[#1C1917] dark:text-[#F2EFE9]'
                      : 'border-transparent text-[#57534E] dark:text-[#A4A097] hover:text-[#1C1917] dark:hover:text-[#F2EFE9]'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action — Top-Right Display Settings (Aa) */}
          <div className="relative shrink-0" ref={displayMenuRef}>
            <button
              type="button"
              onClick={() => setShowDisplayMenu((p) => !p)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                showDisplayMenu
                  ? 'border-[#1E3A8A] dark:border-[#4F7DF3] bg-[#1E3A8A] dark:bg-[#2D4D9A] text-white'
                  : 'border-[#E6E1D6] dark:border-white/12 bg-white dark:bg-[#16181D] text-[#1C1917] dark:text-[#F2EFE9] hover:bg-[#F1EEE6] dark:hover:bg-[#1D2026]'
              }`}
              aria-label="Display & typography settings"
            >
              Aa
            </button>

            {showDisplayMenu && (
              <div className="absolute right-0 mt-2 w-72 bg-white dark:bg-[#16181D] border border-[#E6E1D6] dark:border-white/12 rounded-2xl shadow-xl p-4 z-50 space-y-3.5">
                <div className="space-y-1.5">
                  <p className="text-[11px] font-medium text-[#78716C] dark:text-[#8C877E]">
                    Script Display
                  </p>
                  <div className="grid grid-cols-3 gap-1 p-1 bg-[#F1EEE6] dark:bg-[#111317] rounded-xl">
                    {(
                      [
                        ['both', 'Both'],
                        ['devanagari', 'Deva'],
                        ['iast', 'IAST'],
                      ] as const
                    ).map(([mode, label]) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() =>
                          setDisplayPrefs((p) => ({...p, scriptMode: mode}))
                        }
                        className={`py-1.5 text-xs font-medium rounded-lg transition-colors ${
                          displayPrefs.scriptMode === mode
                            ? 'bg-white dark:bg-[#22252C] text-[#1C1917] dark:text-[#F2EFE9] shadow-xs'
                            : 'text-[#57534E] dark:text-[#A4A097]'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-[#E6E1D6]/80 dark:border-white/[0.08]">
                  <span className="text-xs font-medium text-[#1C1917] dark:text-[#F2EFE9] tabular-nums">
                    Text Size ({displayPrefs.fontScaleRem.toFixed(2)}rem)
                  </span>
                  <div className="inline-flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() =>
                        setDisplayPrefs((p) => ({
                          ...p,
                          fontScaleRem: Math.max(1.15, +(p.fontScaleRem - 0.1).toFixed(2)),
                        }))
                      }
                      className="px-2.5 py-1 text-xs font-medium rounded-lg border border-[#E6E1D6] dark:border-white/12 text-[#1C1917] dark:text-[#F2EFE9] hover:bg-[#F1EEE6] dark:hover:bg-[#1D2026]"
                    >
                      A−
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setDisplayPrefs((p) => ({
                          ...p,
                          fontScaleRem: Math.min(2.05, +(p.fontScaleRem + 0.1).toFixed(2)),
                        }))
                      }
                      className="px-2.5 py-1 text-xs font-medium rounded-lg border border-[#E6E1D6] dark:border-white/12 text-[#1C1917] dark:text-[#F2EFE9] hover:bg-[#F1EEE6] dark:hover:bg-[#1D2026]"
                    >
                      A+
                    </button>
                  </div>
                </div>

                <div className="space-y-2.5 pt-2 border-t border-[#E6E1D6]/80 dark:border-white/[0.08] text-xs">
                  <label className="flex items-center justify-between cursor-pointer">
                    <span className="text-[#44403C] dark:text-[#D5D1C8]">Padapāṭha word break</span>
                    <input
                      type="checkbox"
                      checked={displayPrefs.showPadaccheda}
                      onChange={(e) =>
                        setDisplayPrefs((p) => ({...p, showPadaccheda: e.target.checked}))
                      }
                      className="accent-[#1E3A8A] dark:accent-[#6B96FF]"
                    />
                  </label>
                  <label className="flex items-center justify-between cursor-pointer">
                    <span className="text-[#44403C] dark:text-[#D5D1C8]">Anvaya prose order</span>
                    <input
                      type="checkbox"
                      checked={displayPrefs.showAnvaya}
                      onChange={(e) =>
                        setDisplayPrefs((p) => ({...p, showAnvaya: e.target.checked}))
                      }
                      className="accent-[#1E3A8A] dark:accent-[#6B96FF]"
                    />
                  </label>
                  <label className="flex items-center justify-between cursor-pointer">
                    <span className="text-[#44403C] dark:text-[#D5D1C8]">Advaita Synthesis</span>
                    <input
                      type="checkbox"
                      checked={displayPrefs.showAdvaitaSynthesis}
                      onChange={(e) =>
                        setDisplayPrefs((p) => ({...p, showAdvaitaSynthesis: e.target.checked}))
                      }
                      className="accent-[#1E3A8A] dark:accent-[#6B96FF]"
                    />
                  </label>
                  {(activeText?.hasVedicAccents ||
                    /[\u0951-\u0954\u1CD0-\u1CFF]/.test(activeText?.shanti ?? '')) && (
                    <label className="flex items-center justify-between cursor-pointer">
                      <span className="text-[#44403C] dark:text-[#D5D1C8]">Vedic Svara marks</span>
                      <input
                        type="checkbox"
                        checked={displayPrefs.showVedicAccents}
                        onChange={(e) =>
                          setDisplayPrefs((p) => ({...p, showVedicAccents: e.target.checked}))
                        }
                        className="accent-[#1E3A8A] dark:accent-[#6B96FF]"
                      />
                    </label>
                  )}
                </div>

                <div className="pt-2.5 border-t border-[#E6E1D6]/80 dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-[#E6E1D6] dark:border-white/12 text-[#1C1917] dark:text-[#F2EFE9] hover:bg-[#F1EEE6] dark:hover:bg-[#1D2026]"
                  >
                    {theme === 'dark' ? (
                      <Sun className="w-3.5 h-3.5" />
                    ) : (
                      <Moon className="w-3.5 h-3.5" />
                    )}
                    <span>{theme === 'dark' ? 'Paper Light' : 'Obsidian Dark'}</span>
                  </button>

                  {activeView === 'reader' && (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setCustomVerseTrigger((n) => n + 1);
                          setShowDisplayMenu(false);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-[#E6E1D6] dark:border-white/12 text-[#1C1917] dark:text-[#F2EFE9] hover:bg-[#F1EEE6] dark:hover:bg-[#1D2026]"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleExportActiveTextJson}
                        disabled={!activeText || activeText.verses.length === 0}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-[#E6E1D6] dark:border-white/12 text-[#1C1917] dark:text-[#F2EFE9] hover:bg-[#F1EEE6] dark:hover:bg-[#1D2026] disabled:opacity-40"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>JSON</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-[1280px] w-full mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 min-w-0">
        {activeView === 'home' && (
          <HomeLanding
            texts={mergedTexts}
            onSelectView={setActiveView}
            onSelectText={(id) => {
              setSelectedTextId(id);
              setActiveView('reader');
            }}
            completedModuleCount={completedModuleIds.length}
            totalFlashcards={flashcards.length}
          />
        )}

        {activeView === 'learn' && (
          <LearningPath
            texts={mergedTexts}
            completedModuleIds={completedModuleIds}
            onToggleCompleteModule={handleToggleCompleteModule}
            onOpenVerseInReader={(textId) => {
              setSelectedTextId(textId);
              setActiveView('reader');
              window.scrollTo({top: 0, behavior: 'smooth'});
            }}
            onPracticeTopic={(topic, level) => {
              setGrammarFilterSeed({topic, level});
              setActiveView('grammar');
              window.scrollTo({top: 0, behavior: 'smooth'});
            }}
            onRecordAnswer={handleRecordAnswer}
            flashcards={flashcards}
            onAddVocabFlashcard={handleAddVocabFlashcard}
          />
        )}

        {activeView === 'reader' && (
          <ScriptureReader
            texts={mergedTexts}
            selectedTextId={selectedTextId}
            onSelectText={setSelectedTextId}
            isLoadingText={isLoadingCorpus}
            loadError={corpusLoadError}
            bookmarks={bookmarks}
            onToggleBookmark={handleToggleBookmark}
            flashcards={flashcards}
            onAddFlashcard={handleAddFlashcard}
            onAddCustomVerse={handleAddCustomVerse}
            scriptMode={displayPrefs.scriptMode}
            fontScaleRem={displayPrefs.fontScaleRem}
            showPadaccheda={displayPrefs.showPadaccheda}
            showAnvaya={displayPrefs.showAnvaya}
            showAdvaitaSynthesis={displayPrefs.showAdvaitaSynthesis}
            showVedicAccents={displayPrefs.showVedicAccents}
            openCustomVerseSignal={customVerseTrigger}
          />
        )}

        {activeView === 'grammar' && (
          <GrammarExercises
            questions={allQuestions}
            onAddGeneratedQuestions={(newQs) =>
              setGeneratedQuestions((prev) => [...prev, ...newQs])
            }
            stats={grammarStats}
            onRecordAnswer={handleRecordAnswer}
            initialFilter={grammarFilterSeed}
          />
        )}

        {activeView === 'wordbank' && (
          <WordBank
            flashcards={flashcards}
            onAddWordBankCard={handleAddWordBankCard}
            onAddWordBankPack={handleAddWordBankPack}
            onOpenFlashcards={() => {
              setActiveView('flashcards');
              window.scrollTo({top: 0, behavior: 'smooth'});
            }}
          />
        )}

        {activeView === 'flashcards' && (
          <FlashcardsDeck
            cards={flashcards}
            onRateCard={handleRateCard}
            onAddCustomCard={handleAddCustomCard}
            onDeleteCard={handleDeleteCard}
          />
        )}
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-[#E6E1D6] dark:border-white/[0.08] py-5 mt-10">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#78716C] dark:text-[#8C877E]">
          <p>Prajñā (प्रज्ञा) · Classical Sanskrit Scripture Study</p>
          <p>Devanāgarī · IAST · Padapāṭha · Anvaya · Bhāṣya</p>
        </div>
      </footer>
    </div>
  );
}
