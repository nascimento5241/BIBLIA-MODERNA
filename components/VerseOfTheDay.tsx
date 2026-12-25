import React from 'react';
import type { FavoriteVerse } from '../types';

interface VerseOfTheDayProps {
  verse: FavoriteVerse | null;
  isLoading: boolean;
  onNavigate: (verse: FavoriteVerse) => void;
  onRefresh: () => void;
}

export const VerseOfTheDay: React.FC<VerseOfTheDayProps> = ({ verse, isLoading, onNavigate, onRefresh }) => {
  if (isLoading) {
    return (
      <div className="animate-pulse flex-1 min-w-0">
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mb-2"></div>
        <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/4"></div>
      </div>
    );
  }

  if (!verse) {
    return (
        <div className="flex-1 min-w-0 text-sm text-gray-500 dark:text-gray-400">
            Não foi possível carregar o versículo do dia.
        </div>
    );
  }

  return (
    <div className="flex-1 min-w-0 flex items-center gap-2">
        <button 
            onClick={() => onNavigate(verse)} 
            className="flex-1 text-left w-full group focus:outline-none focus:ring-2 focus:ring-blue-500 rounded-md p-1 -m-1"
            title={`Ir para ${verse.bookName} ${verse.chapter}:${verse.verse}`}
        >
            <p className="text-sm text-gray-700 dark:text-gray-300 truncate group-hover:text-blue-600 dark:group-hover:text-blue-400">
                <span className="font-bold">Versículo do Dia:</span> "{verse.text}"
            </p>
            <p className="text-xs font-semibold text-blue-500 dark:text-blue-400 group-hover:underline">
                {verse.bookName} {verse.chapter}:{verse.verse}
            </p>
        </button>
        <button
          type="button"
          onClick={onRefresh}
          disabled={isLoading}
          aria-label="Gerar novo versículo do dia"
          title="Gerar novo versículo"
          className="p-2 rounded-full text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 disabled:opacity-50 transition-colors"
        >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h5M23 18v-5h-5m-1 6l-5-5m5-5l-5 5" />
            </svg>
        </button>
    </div>
  );
};