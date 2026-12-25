import React, { useState, useEffect, useCallback } from 'react';
import type { Book } from '../types';
import { getBookSummary } from '../services/geminiService';
import { Spinner } from './Spinner';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

interface BookSummaryViewProps {
  book: Book;
}

export const BookSummaryView: React.FC<BookSummaryViewProps> = ({ book }) => {
  const isOnline = useOnlineStatus();
  const [summary, setSummary] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSummary = useCallback(async () => {
    if (!isOnline) {
      setError("Você está offline. Conecte-se à internet para ver o resumo.");
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const result = await getBookSummary(book.name);
      setSummary(result);
    } catch (err) {
      setError("Não foi possível buscar o resumo do livro. Tente novamente.");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [book.name, isOnline]);

  useEffect(() => {
    fetchSummary();
  }, [fetchSummary]);

  return (
    <div className="animate-fade-in">
        <div className="min-h-[120px]">
            {isLoading && (
                <div className="flex items-center justify-center py-8">
                    <Spinner />
                    <span className="ml-3 text-gray-600 dark:text-gray-400">Buscando resumo...</span>
                </div>
            )}
            {error && (
                <div className="text-center py-8 px-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                    <p className="text-red-700 dark:text-red-300">{error}</p>
                    <button onClick={fetchSummary} disabled={!isOnline} className="mt-3 px-4 py-1.5 text-sm font-medium rounded-md transition-colors bg-red-500 text-white hover:bg-red-600 disabled:bg-red-300 disabled:cursor-not-allowed">
                        Tentar Novamente
                    </button>
                </div>
            )}
            {summary && (
                <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-gray-200 dark:border-gray-700">
                    <p className="text-gray-700 dark:text-gray-300 leading-relaxed">{summary}</p>
                </div>
            )}
        </div>
    </div>
  );
};