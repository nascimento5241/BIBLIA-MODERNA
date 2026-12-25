
import React, { useState, useMemo, useRef, useEffect } from 'react';
import type { Verse, Badge } from '../types';
import { VerseCard } from './VerseCard';
import { CrossReferences } from './CrossReferences';
import { Spinner } from './Spinner';
import { getChapterImageUrl } from '../constants';
import { QuizModal } from './QuizModal';
import chapterBannerDawn from '../src/assets/images/chapter_banner_dawn_1798219694525.jpg';

interface VerseViewProps {
  bookName: string;
  chapter: number;
  verses: Verse[];
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
  isFavorite: (bookName: string, chapter: number, verseNumber: number) => boolean;
  toggleFavorite: (bookName: string, chapter: number, verse: Verse) => void;
  targetVerse: number | null;
  onTargetVerseReached: () => void;
  isReadingMode: boolean;
  onEarnBadge: (badge: Badge) => void;
}

const Highlight: React.FC<{ text: string; highlight: string }> = ({ text, highlight }) => {
  if (!highlight || !highlight.trim()) {
    return <span>{text}</span>;
  }
  try {
    const escaped = highlight.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(${escaped})`, 'gi');
    const parts = text.split(regex);
    return (
      <span>
        {parts.map((part, i) =>
          i % 2 === 1 ? (
            <mark key={i} className="bg-yellow-200 dark:bg-yellow-500 rounded px-1 text-black dark:text-gray-900">
              {part}
            </mark>
          ) : (
            <React.Fragment key={i}>{part}</React.Fragment>
          )
        )}
      </span>
    );
  } catch {
    return <span>{text}</span>;
  }
};

export const VerseView: React.FC<VerseViewProps> = ({ bookName, chapter, verses, isLoading, error, onRetry, isFavorite, toggleFavorite, targetVerse, onTargetVerseReached, isReadingMode, onEarnBadge }) => {
  const [query, setQuery] = useState('');
  const [isQuizOpen, setIsQuizOpen] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [imgError, setImgError] = useState(false);
  const verseRefs = useRef<Map<number, HTMLDivElement | null>>(new Map());

  useEffect(() => {
    if (targetVerse && verses.length > 0) {
      const targetElement = verseRefs.current.get(targetVerse);
      if (targetElement) {
        setTimeout(() => {
          targetElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
          onTargetVerseReached();
        }, 100);
      }
    }
  }, [targetVerse, verses, onTargetVerseReached]);

  // Reset image and chapter filter state when chapter changes
  useEffect(() => {
    setImgLoaded(false);
    setImgError(false);
    setQuery('');
  }, [bookName, chapter]);

  const searchResults = useMemo(() => {
    if (!query.trim()) {
      return [];
    }
    const lowerCaseQuery = query.toLowerCase();
    return verses.filter(v => 
      v.text.toLowerCase().includes(lowerCaseQuery)
    );
  }, [verses, query]);
  
  const searchResultVerseNumbers = useMemo(() => {
    if (!query.trim()) {
      return new Set();
    }
    return new Set(searchResults.map(v => v.verse));
  }, [searchResults, query]);


  const handleResultClick = (verseNumber: number) => {
    verseRefs.current.get(verseNumber)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="text-center py-20 px-6 flex flex-col items-center justify-center">
          <Spinner className="w-12 h-12 text-violet-600 mb-4" />
          <h3 className="text-lg font-bold text-gray-700 dark:text-gray-300 uppercase tracking-widest animate-pulse">Sintonizando a Palavra...</h3>
        </div>
      );
    }

    if (error) {
      return (
        <div className="text-center py-12 px-6 bg-red-50 dark:bg-red-900/20 border-2 border-red-200 dark:border-red-800 rounded-3xl">
          <h3 className="text-xl font-black text-red-800 dark:text-red-200 mb-2">Ops! Houve uma interrupção</h3>
          <p className="mt-1 text-red-700 dark:text-red-300 font-medium">{error}</p>
          <button 
            onClick={onRetry}
            className="mt-6 px-8 py-3 font-black rounded-2xl transition-all bg-red-600 text-white hover:bg-red-700 shadow-xl"
          >
            TENTAR NOVAMENTE
          </button>
        </div>
      );
    }
    
    if (verses.length === 0) {
      return (
        <div className="text-center py-12 px-6 bg-amber-50 dark:bg-amber-900/20 border-2 border-amber-200 dark:border-amber-800 rounded-3xl">
          <h3 className="text-xl font-black text-amber-800 dark:text-amber-200 mb-2">Capítulo não carregado</h3>
          <p className="mt-1 text-amber-700 dark:text-amber-300">
            Não conseguimos buscar o texto sagrado para esta referência agora.
          </p>
        </div>
      );
    }

    if (isReadingMode) {
        return (
            <div className="text-gray-800 dark:text-gray-200 leading-relaxed text-[15px] md:text-base p-5 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
                {verses.map(verse => (
                    <span key={verse.verse} className="inline relative mr-2">
                        <sup className="font-bold text-xs text-violet-500 mr-0.5">{verse.verse}</sup>
                        {verse.text}{' '}
                    </span>
                ))}
            </div>
        )
    }

    return (
      <>
        <div className="my-6 relative">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
          </div>
          <input
            type="search"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Buscar termo neste capítulo..."
            className="w-full pl-12 pr-12 py-4 font-bold border-2 border-gray-100 dark:border-gray-700 rounded-2xl bg-gray-50 dark:bg-gray-900/50 text-gray-800 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all"
            aria-label="Buscar neste capítulo"
          />
          {query && (
            <button onClick={() => setQuery('')} className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-500 hover:text-red-500 transition-colors" aria-label="Limpar busca">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
          )}
        </div>

        {query.trim() && (
          <div className="mb-8 border-2 border-violet-100 dark:border-violet-900/30 rounded-3xl p-6 bg-violet-50/30 dark:bg-violet-900/10 animate-fade-in">
            <h3 className="text-sm font-black mb-4 text-violet-800 dark:text-violet-300 uppercase tracking-widest">
              {searchResults.length} {searchResults.length === 1 ? 'resultado encontrado' : 'resultados encontrados'}
            </h3>
            {searchResults.length > 0 ? (
              <ul className="space-y-2 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
                {searchResults.map(verse => (
                  <li key={`search-${verse.verse}`}>
                    <button
                      onClick={() => handleResultClick(verse.verse)}
                      className="w-full text-left p-3 rounded-xl hover:bg-white dark:hover:bg-gray-800 transition-all shadow-sm hover:shadow-md group"
                    >
                      <p className="text-sm text-gray-700 dark:text-gray-300">
                        <span className="font-black text-violet-600 dark:text-violet-400 mr-2">{verse.verse}</span>
                        <Highlight text={verse.text} highlight={query} />
                      </p>
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-gray-500 dark:text-gray-400 font-bold">Nenhum versículo com "{query}".</p>
            )}
          </div>
        )}

        <CrossReferences bookName={bookName} chapter={chapter} />
        
        <div className="space-y-8 mt-8">
          {verses.map((verse, index) => (
            <VerseCard
              key={`${bookName}-${chapter}-${verse.verse}`}
              ref={el => {
                if (el) {
                  verseRefs.current.set(verse.verse, el);
                } else {
                  verseRefs.current.delete(verse.verse);
                }
              }}
              bookName={bookName}
              chapter={chapter}
              verse={verse}
              isFavorite={isFavorite(bookName, chapter, verse.verse)}
              onToggleFavorite={() => toggleFavorite(bookName, chapter, verse)}
              highlightQuery={query}
              isFirstForOnboarding={index === 0}
              isSearchResult={searchResultVerseNumbers.has(verse.verse) || verse.verse === targetVerse}
              isReadingMode={isReadingMode}
            />
          ))}
        </div>
        
        {!isLoading && verses.length > 0 && (
            <div className="mt-12 text-center py-8 border-t border-dashed border-gray-200 dark:border-gray-700">
                <div className="text-3xl mb-3">🏆</div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1">Capítulo Concluído!</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-5 max-w-sm mx-auto">Você completou a leitura de {bookName} {chapter}. Quer testar o que aprendeu?</p>
                <button
                    onClick={() => setIsQuizOpen(true)}
                    className="inline-flex items-center px-6 py-2.5 bg-gradient-to-r from-violet-600 to-indigo-600 text-white font-bold rounded-xl shadow-md hover:shadow-lg transition-all text-sm"
                >
                    <span className="text-base mr-2">🧩</span>
                    Iniciar Quiz de Conhecimento
                </button>
            </div>
        )}
      </>
    );
  };
  
  const chapterImageUrl = getChapterImageUrl(bookName, chapter);

  return (
    <div className="animate-fade-in">
      {!isLoading && !error && !isReadingMode && (
        <div className="relative h-36 md:h-44 w-full rounded-2xl overflow-hidden mb-6 shadow-md group bg-gray-100 dark:bg-gray-900">
            <img 
                src={chapterImageUrl} 
                alt={`${bookName} ${chapter}`}
                className={`w-full h-full object-cover transition-all duration-700 ${imgLoaded ? 'opacity-100 scale-100' : 'opacity-0 scale-105'}`}
                onLoad={() => setImgLoaded(true)}
                onError={() => setImgError(true)}
            />
            {(!imgLoaded || imgError) && (
                <img
                    src={chapterBannerDawn}
                    alt={`${bookName} ${chapter}`}
                    className="absolute inset-0 w-full h-full object-cover object-center"
                />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent flex items-end p-5 md:p-6">
                <div>
                    <h2 className="text-2xl md:text-3xl font-bold text-white tracking-tight drop-shadow">
                        {bookName} <span className="text-violet-300 font-normal">{chapter}</span>
                    </h2>
                    <div className="flex gap-1.5 mt-1.5">
                        <span className="h-1 w-8 bg-violet-400 rounded-full"></span>
                        <span className="h-1 w-3 bg-white/40 rounded-full"></span>
                    </div>
                </div>
            </div>
        </div>
      )}
      
      {(isReadingMode || isLoading) && (
        <h2 className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white mb-4 tracking-tight border-b-2 border-violet-500 inline-block pb-1">
             {bookName} {chapter}
        </h2>
      )}
      
      {renderContent()}
      
      <QuizModal
        isOpen={isQuizOpen}
        onClose={() => setIsQuizOpen(false)}
        bookName={bookName}
        chapter={chapter}
        onEarnBadge={onEarnBadge}
      />
    </div>
  );
};
