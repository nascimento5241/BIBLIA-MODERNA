import React from 'react';
import type { FavoriteVerse } from '../types';
import { Spinner } from './Spinner';

interface SearchResultsModalProps {
  isOpen: boolean;
  onClose: () => void;
  results: FavoriteVerse[];
  onResultClick: (result: FavoriteVerse) => void;
  query: string;
  isLoading: boolean;
}

const Highlight: React.FC<{ text: string; highlight: string }> = ({ text, highlight }) => {
  if (!highlight.trim()) {
    return <span>{text}</span>;
  }
  try {
      const regex = new RegExp(`(${highlight.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
      const parts = text.split(regex);
      return (
        <span>
          {parts.map((part, i) =>
            i % 2 === 1 ? (
              <strong key={i} className="bg-yellow-200 dark:bg-yellow-600 rounded px-1 text-black dark:text-gray-900">
                {part}
              </strong>
            ) : (
              <React.Fragment key={i}>{part}</React.Fragment>
            )
          )}
        </span>
      );
  } catch (e) {
      return <span>{text}</span>
  }
};

export const SearchResultsModal: React.FC<SearchResultsModalProps> = ({ isOpen, onClose, results, onResultClick, query, isLoading }) => {
  if (!isOpen) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-start pt-16 md:pt-24"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="search-results-title"
    >
      <div
        className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-11/12 md:w-2/3 lg:w-1/2 max-h-[80vh] flex flex-col"
        onClick={e => e.stopPropagation()}
      >
        <header className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
          <h2 id="search-results-title" className="text-lg font-semibold text-gray-800 dark:text-white">
            Resultados para "{query}"
          </h2>
          <button
            onClick={onClose}
            className="p-2 rounded-full text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
            aria-label="Fechar busca"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </header>
        <div className="overflow-y-auto p-4">
           {isLoading ? (
            <div className="flex justify-center items-center py-10">
                <Spinner />
                <span className="ml-3 text-gray-600 dark:text-gray-400">Buscando na Bíblia...</span>
            </div>
           ) : results.length > 0 ? (
            <ul className="space-y-3">
              {results.map(result => (
                <li key={`${result.bookName}-${result.chapter}-${result.verse}`}>
                  <button
                    onClick={() => onResultClick(result)}
                    className="w-full text-left p-3 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
                  >
                    <p className="font-bold text-blue-600 dark:text-blue-400">
                      {result.bookName} {result.chapter}:{result.verse}
                    </p>
                    <p className="text-gray-600 dark:text-gray-300 mt-1 text-sm">
                      <Highlight text={result.text} highlight={query} />
                    </p>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <div className="text-center py-10 px-4">
              <p className="text-gray-600 dark:text-gray-400">Nenhum versículo encontrado.</p>
               <p className="text-sm text-gray-500 dark:text-gray-500 mt-1">Tente usar outras palavras-chave.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};