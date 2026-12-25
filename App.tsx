import React, { useState, useCallback, useEffect } from 'react';
import { Header } from './components/Header';
import { BibleNavigator } from './components/BibleNavigator';
import { VerseView } from './components/VerseView';
import { FavoritesView } from './components/FavoritesView';
import { BIBLE_BOOKS } from './constants';
import type { Book, Verse, FavoriteVerse, ExportData, Sketch, Devotional, Badge } from './types';
import { useLocalStorage } from './hooks/useLocalStorage';
import { SearchResultsModal } from './components/SearchResultsModal';
import { ReadingPlanModal } from './components/ReadingPlanModal';
import { SketchesView } from './components/SketchesView';
import { OnboardingGuide } from './components/OnboardingGuide';
import { getChapterVerses, searchVerses, getVerseOfTheDay, getDailyDevotional } from './services/geminiService';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import { useTheme } from './hooks/useTheme';
import { DevotionalModal } from './components/DevotionalModal';
import { DialogueView } from './components/DialogueView';
import { BadgesModal } from './components/BadgesModal';
import { MapView } from './components/MapView';
import { VideoCinemaView } from './components/VideoCinemaView';
import scenicGalileeBg from './src/assets/images/scenic_galilee_background_1798219694484.jpg';

interface ToastMessage {
  id: number;
  text: string;
  tone: 'success' | 'error' | 'info';
}

function safeReadCachedJson<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

const App: React.FC = () => {
  useTheme();
  const [selectedBook, setSelectedBook] = useLocalStorage<Book>('selected-book', BIBLE_BOOKS[0]);
  const [selectedChapter, setSelectedChapter] = useLocalStorage<number>('selected-chapter', 1);

  const [targetVerse, setTargetVerse] = useState<number | null>(null);
  const [verses, setVerses] = useState<Verse[]>([]);
  const [isLoadingVerses, setIsLoadingVerses] = useState(true);
  const [versesError, setVersesError] = useState<string | null>(null);

  const [favorites, setFavorites] = useLocalStorage<FavoriteVerse[]>('favorite-verses', []);
  const [view, setView] = useState<'bible' | 'favorites' | 'sketches' | 'dialogue' | 'maps' | 'cinema'>('bible');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [searchResults, setSearchResults] = useState<FavoriteVerse[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isReadingPlanOpen, setIsReadingPlanOpen] = useState(false);
  const [sketches, setSketches] = useLocalStorage<Sketch[]>('sketches', []);
  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false);
  const [completedDays, setCompletedDays] = useLocalStorage<number[]>('completed-days', []);
  const isOnline = useOnlineStatus();
  const [retryFetch, setRetryFetch] = useState(0);

  const [verseOfTheDay, setVerseOfTheDay] = useState<FavoriteVerse | null>(null);
  const [isLoadingVerseOfTheDay, setIsLoadingVerseOfTheDay] = useState(true);

  const [isDevotionalOpen, setIsDevotionalOpen] = useState(false);
  const [devotional, setDevotional] = useState<Devotional | null>(null);
  const [isLoadingDevotional, setIsLoadingDevotional] = useState(false);
  const [devotionalError, setDevotionalError] = useState<string | null>(null);

  const [badges, setBadges] = useLocalStorage<Badge[]>('user-badges', []);
  const [isBadgesOpen, setIsBadgesOpen] = useState(false);

  const [isReadingMode, setIsReadingMode] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const showToast = useCallback((text: string, tone: ToastMessage['tone'] = 'info') => {
    const id = Date.now();
    setToast({ id, text, tone });
    setTimeout(() => {
      setToast(current => (current?.id === id ? null : current));
    }, 3500);
  }, []);

  const fetchVerseOfTheDay = useCallback(async (forceNew = false) => {
    setIsLoadingVerseOfTheDay(true);
    const todayStr = new Date().toISOString().split('T')[0];

    if (!forceNew) {
      const cached = safeReadCachedJson<FavoriteVerse>(`verse-of-the-day-${todayStr}`);
      if (cached && cached.bookName && cached.text) {
        setVerseOfTheDay(cached);
        setIsLoadingVerseOfTheDay(false);
        return;
      }
    }

    if (!isOnline) {
      setIsLoadingVerseOfTheDay(false);
      setVerseOfTheDay(null);
      return;
    }

    try {
      const verse = await getVerseOfTheDay(todayStr, forceNew);
      setVerseOfTheDay(verse);
      try {
        localStorage.setItem(`verse-of-the-day-${todayStr}`, JSON.stringify(verse));
      } catch {
        // Ignore storage quota error
      }
    } catch {
      setVerseOfTheDay(null);
    } finally {
      setIsLoadingVerseOfTheDay(false);
    }
  }, [isOnline]);

  const fetchDailyDevotional = useCallback(async (forceNew = false) => {
    const todayStr = new Date().toISOString().split('T')[0];

    if (!forceNew) {
      const cached = safeReadCachedJson<Devotional>(`devotional-${todayStr}`);
      if (cached && cached.title && cached.reflection) {
        setDevotional(cached);
        return;
      }
    }

    if (!isOnline) {
      setDevotionalError("Você está offline.");
      setDevotional(null);
      return;
    }

    setIsLoadingDevotional(true);
    setDevotionalError(null);
    try {
      const result = await getDailyDevotional(todayStr, forceNew);
      setDevotional(result);
      try {
        localStorage.setItem(`devotional-${todayStr}`, JSON.stringify(result));
      } catch {
        // Ignore storage quota error
      }
    } catch (e) {
      setDevotionalError(e instanceof Error ? e.message : "Erro ao carregar devocional.");
      setDevotional(null);
    } finally {
      setIsLoadingDevotional(false);
    }
  }, [isOnline]);

  useEffect(() => {
    fetchVerseOfTheDay();
    fetchDailyDevotional();
  }, [fetchVerseOfTheDay, fetchDailyDevotional]);

  const handleChapterChange = useCallback((book: Book, chapter: number, verse: number | null = null) => {
    if (book.name === selectedBook.name && chapter === selectedChapter) {
      setView('bible');
      if (verse) setTargetVerse(verse);
      return;
    }
    setView('bible');
    setSelectedBook(book);
    setSelectedChapter(chapter);
    setTargetVerse(verse);
  }, [selectedBook, selectedChapter, setSelectedBook, setSelectedChapter]);

  useEffect(() => {
    if (view !== 'bible') return;
    window.scrollTo(0, 0);

    const cacheKey = `chapter-cache-${selectedBook.name}-${selectedChapter}`;
    const cachedChapter = safeReadCachedJson<Verse[]>(cacheKey);

    if (cachedChapter && Array.isArray(cachedChapter) && cachedChapter.length > 0 && retryFetch === 0) {
      setVerses(cachedChapter);
      setVersesError(null);
      setIsLoadingVerses(false);
      return;
    }

    if (!isOnline) {
      if (cachedChapter && Array.isArray(cachedChapter) && cachedChapter.length > 0) {
        setVerses(cachedChapter);
        setVersesError(null);
      } else {
        setVersesError("Você está offline.");
        setVerses([]);
      }
      setIsLoadingVerses(false);
      return;
    }

    let isCancelled = false;
    setIsLoadingVerses(true);
    setVersesError(null);
    setVerses([]);

    getChapterVerses(selectedBook.name, selectedChapter)
      .then(fetchedVerses => {
        if (!isCancelled) {
          const validVerses = Array.isArray(fetchedVerses) ? fetchedVerses : [];
          setVerses(validVerses);
          if (validVerses.length > 0) {
            try {
              localStorage.setItem(cacheKey, JSON.stringify(validVerses));
            } catch {
              // Ignore storage quota errors
            }
          }
        }
      })
      .catch(error => {
        if (!isCancelled) {
          setVersesError(error instanceof Error ? error.message : "Erro ao carregar versículos.");
        }
      })
      .finally(() => {
        if (!isCancelled) {
          setIsLoadingVerses(false);
        }
      });

    return () => {
      isCancelled = true;
    };
  }, [selectedBook.name, selectedChapter, isOnline, retryFetch, view]);

  const isFavorite = useCallback((bookName: string, chapter: number, verseNumber: number) => {
    return favorites.some(f => f.bookName === bookName && f.chapter === chapter && f.verse === verseNumber);
  }, [favorites]);

  const toggleFavorite = useCallback((bookName: string, chapter: number, verse: Verse) => {
    setFavorites(prev => {
      const existingIndex = prev.findIndex(f => f.bookName === bookName && f.chapter === chapter && f.verse === verse.verse);
      if (existingIndex > -1) {
        return prev.filter((_, index) => index !== existingIndex);
      }
      return [...prev, { bookName, chapter, ...verse }];
    });
  }, [setFavorites]);

  const handleAddSketch = (sketch: Omit<Sketch, 'id' | 'createdAt'>) => {
    const id = typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const newSketch: Sketch = { ...sketch, id, createdAt: new Date().toISOString() };
    setSketches(prev => [...prev, newSketch]);
    showToast('Esboço salvo com sucesso!', 'success');
  };

  const handleUpdateSketch = (updatedSketch: Sketch) => {
    setSketches(prev => prev.map(s => (s.id === updatedSketch.id ? updatedSketch : s)));
    showToast('Esboço atualizado!', 'success');
  };

  const handleDeleteSketch = (sketchId: string) => {
    setSketches(prev => prev.filter(s => s.id !== sketchId));
    showToast('Esboço excluído.', 'info');
  };

  const handleEarnBadge = useCallback((badge: Badge) => {
    setBadges(prev => {
      if (prev.some(b => b.title === badge.title)) return prev;
      showToast(`🎉 Parabéns! Você ganhou a insígnia: ${badge.title}`, 'success');
      return [badge, ...prev];
    });
  }, [setBadges, showToast]);

  const handleExport = () => {
    const dataToExport: ExportData = { favorites, customContent: [], sketches, badges };
    const blob = new Blob([JSON.stringify(dataToExport, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'dados-biblia-jovem.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast('Backup exportado com sucesso!', 'success');
  };

  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json,application/json';
    input.onchange = (event) => {
      const file = (event.target as HTMLInputElement).files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const parsed = JSON.parse(e.target?.result as string) as Partial<ExportData>;
          if (!parsed || typeof parsed !== 'object') {
            throw new Error('Formato inválido');
          }
          if (Array.isArray(parsed.favorites)) setFavorites(parsed.favorites);
          if (Array.isArray(parsed.sketches)) setSketches(parsed.sketches);
          if (Array.isArray(parsed.badges)) setBadges(parsed.badges);
          showToast('Backup importado com sucesso!', 'success');
        } catch {
          showToast('Erro ao importar arquivo. Verifique se é um JSON válido.', 'error');
        }
      };
      reader.readAsText(file);
    };
    input.click();
  };

  const handleSearch = useCallback(async (query: string) => {
    if (!isOnline) {
      showToast('Você precisa estar online para pesquisar versículos.', 'error');
      return;
    }
    setSearchQuery(query);
    setIsSearchOpen(true);
    setIsSearching(true);
    try {
      const results = await searchVerses(query);
      setSearchResults(Array.isArray(results) ? results : []);
    } catch {
      setSearchResults([]);
      showToast('Não foi possível realizar a busca agora.', 'error');
    } finally {
      setIsSearching(false);
    }
  }, [isOnline, showToast]);

  const handleSearchResultClick = useCallback((result: FavoriteVerse) => {
    const book = BIBLE_BOOKS.find(b => b.name.toLowerCase() === result.bookName.toLowerCase());
    if (book) handleChapterChange(book, result.chapter, result.verse);
    setIsSearchOpen(false);
  }, [handleChapterChange]);

  const handleToggleDayComplete = (day: number) => {
    setCompletedDays(prev => (prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day].sort((a, b) => a - b)));
  };

  const handleNavigateToReading = (reading: string) => {
    const match = reading.split(';')[0].trim().match(/^(\d?\s?[\p{L}]+(?:\s+[\p{L}]+)*)\s+(\d+)/u);
    if (match) {
      const book = BIBLE_BOOKS.find(b => b.name.toLowerCase() === match[1].trim().toLowerCase());
      if (book) {
        handleChapterChange(book, parseInt(match[2], 10));
        setIsReadingPlanOpen(false);
      }
    }
  };

  const handleNavigateFromDevotional = (reference: string) => {
    const match = reference.trim().match(/^(\d?\s?[\p{L}\s]+)\s+(\d+):(\d+)/u);
    if (match) {
      const book = BIBLE_BOOKS.find(b => b.name.toLowerCase() === match[1].trim().toLowerCase());
      if (book) {
        handleChapterChange(book, parseInt(match[2], 10), parseInt(match[3], 10));
        setIsDevotionalOpen(false);
      }
    }
  };

  return (
    <div className="relative min-h-screen text-gray-800 dark:text-gray-200">
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none" aria-hidden="true">
        <img
          src={scenicGalileeBg}
          alt=""
          className="w-full h-full object-cover object-center scale-[1.02]"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-amber-50/45 via-white/30 to-slate-100/50 dark:from-slate-950/60 dark:via-slate-950/45 dark:to-slate-950/70" />
      </div>

      <Header
        currentView={view}
        onViewChange={setView}
        favoritesCount={favorites.length}
        sketchesCount={sketches.length}
        onImport={handleImport}
        onExport={handleExport}
        onSearch={handleSearch}
        onReadingPlanClick={() => setIsReadingPlanOpen(true)}
        onHelpClick={() => setIsOnboardingOpen(true)}
        verseOfTheDay={verseOfTheDay}
        isLoadingVerseOfTheDay={isLoadingVerseOfTheDay}
        onVerseOfTheDayClick={handleSearchResultClick}
        onDevotionalClick={() => setIsDevotionalOpen(true)}
        onRefreshVerseOfTheDay={() => fetchVerseOfTheDay(true)}
        devotional={devotional}
        isLoadingDevotional={isLoadingDevotional}
        onBadgesClick={() => setIsBadgesOpen(true)}
      />
      <main className="container mx-auto p-4 md:p-6">
        <div className="bg-white/90 dark:bg-gray-900/85 backdrop-blur-md rounded-2xl shadow-2xl p-4 md:p-6 border border-white/60 dark:border-white/10 border-t-4 border-t-violet-500 min-h-[60vh]">
          {view === 'bible' && (
            <>
              <BibleNavigator
                selectedBook={selectedBook}
                selectedChapter={selectedChapter}
                verses={verses}
                onChapterChange={handleChapterChange}
                isReadingMode={isReadingMode}
                setIsReadingMode={setIsReadingMode}
              />
              <VerseView
                bookName={selectedBook.name}
                chapter={selectedChapter}
                verses={verses}
                isLoading={isLoadingVerses}
                error={versesError}
                onRetry={() => setRetryFetch(c => c + 1)}
                isFavorite={isFavorite}
                toggleFavorite={toggleFavorite}
                targetVerse={targetVerse}
                onTargetVerseReached={() => setTargetVerse(null)}
                isReadingMode={isReadingMode}
                onEarnBadge={handleEarnBadge}
              />
            </>
          )}
          {view === 'favorites' && (
            <FavoritesView favorites={favorites} isFavorite={isFavorite} toggleFavorite={toggleFavorite} />
          )}
          {view === 'sketches' && (
            <SketchesView
              sketches={sketches}
              onAdd={handleAddSketch}
              onUpdate={handleUpdateSketch}
              onDelete={handleDeleteSketch}
            />
          )}
          {view === 'dialogue' && <DialogueView />}
          {view === 'maps' && <MapView />}
          {view === 'cinema' && <VideoCinemaView />}
        </div>
      </main>

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-5 right-5 z-50 px-5 py-3 rounded-2xl shadow-2xl text-sm font-bold text-white transition-all ${
            toast.tone === 'success'
              ? 'bg-green-600'
              : toast.tone === 'error'
                ? 'bg-red-600'
                : 'bg-violet-600'
          }`}
        >
          {toast.text}
        </div>
      )}

      <SearchResultsModal isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} results={searchResults} onResultClick={handleSearchResultClick} query={searchQuery} isLoading={isSearching} />
      <ReadingPlanModal isOpen={isReadingPlanOpen} onClose={() => setIsReadingPlanOpen(false)} completedDays={completedDays} onToggleDay={handleToggleDayComplete} onNavigate={handleNavigateToReading} />
      <OnboardingGuide isOpen={isOnboardingOpen} onClose={() => setIsOnboardingOpen(false)} />
      <DevotionalModal isOpen={isDevotionalOpen} onClose={() => setIsDevotionalOpen(false)} devotional={devotional} isLoading={isLoadingDevotional} error={devotionalError} onRetry={() => fetchDailyDevotional(false)} onGenerateNew={() => fetchDailyDevotional(true)} onNavigateToVerse={handleNavigateFromDevotional} />
      <BadgesModal isOpen={isBadgesOpen} onClose={() => setIsBadgesOpen(false)} badges={badges} />
    </div>
  );
};

export default App;
