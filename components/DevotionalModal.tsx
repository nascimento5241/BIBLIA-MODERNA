import React from 'react';
import type { Devotional } from '../types';
import { Spinner } from './Spinner';

interface DevotionalModalProps {
  isOpen: boolean;
  onClose: () => void;
  devotional: Devotional | null;
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
  onGenerateNew: () => void;
  onNavigateToVerse: (reference: string) => void;
}

export const DevotionalModal: React.FC<DevotionalModalProps> = ({ isOpen, onClose, devotional, isLoading, error, onRetry, onGenerateNew, onNavigateToVerse }) => {
  if (!isOpen) {
    return null;
  }

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="flex flex-col items-center justify-center py-10">
          <Spinner />
          <p className="mt-3 text-gray-600 dark:text-gray-400">Gerando devocional do dia...</p>
        </div>
      );
    }
    if (error) {
      return (
        <div className="text-center py-10 px-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
          <p className="text-red-700 dark:text-red-300">{error}</p>
          <button onClick={onRetry} className="mt-3 px-4 py-1.5 text-sm font-medium rounded-md transition-colors bg-red-500 text-white hover:bg-red-600 disabled:bg-red-300 disabled:cursor-not-allowed">
            Tentar Novamente
          </button>
        </div>
      );
    }
    if (devotional) {
      return (
        <div className="space-y-4">
            <div className="p-4 bg-blue-50 dark:bg-blue-900/30 rounded-lg border-l-4 border-blue-500">
                <div className="flex justify-between items-center">
                    <p className="font-semibold text-blue-800 dark:text-blue-200">{devotional.reference}</p>
                    <button 
                        onClick={() => onNavigateToVerse(devotional.reference)}
                        className="flex items-center text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline px-2 py-1 rounded-md hover:bg-blue-100 dark:hover:bg-blue-900/50"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" /></svg>
                        Ler na Bíblia
                    </button>
                </div>
                <p className="text-blue-900/80 dark:text-blue-200/80 mt-1 italic">"{devotional.verseText}"</p>
            </div>
            <div>
                <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-2">Reflexão</h3>
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-wrap">{devotional.reflection}</p>
            </div>
             <div>
                <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-2">Oração</h3>
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed italic">{devotional.prayer}</p>
            </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="devotional-modal-title"
    >
      <div
        className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-11/12 md:w-2/3 lg:w-1/2 max-h-[90vh] flex flex-col"
        onClick={e => e.stopPropagation()}
      >
        <header className="sticky top-0 bg-white dark:bg-gray-800 p-4 border-b border-gray-200 dark:border-gray-700 z-10 flex items-center justify-between">
          <h2 id="devotional-modal-title" className="text-xl font-bold text-gray-800 dark:text-white">
            {devotional?.title || 'Devocional do Dia'}
          </h2>
          <button
            onClick={onClose}
            className="p-2 rounded-full text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
            aria-label="Fechar"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </header>
        <div className="overflow-y-auto p-4 md:p-6">
          {renderContent()}
        </div>
         <footer className="p-4 bg-gray-50 dark:bg-gray-900/50 border-t border-gray-200 dark:border-gray-700 flex justify-end">
            <button
              onClick={onGenerateNew}
              disabled={isLoading}
              className="flex items-center px-4 py-2 text-sm font-semibold rounded-md transition-colors bg-blue-500 text-white hover:bg-blue-600 disabled:bg-blue-300"
            >
               <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h5M23 18v-5h-5m-1 6l-5-5m5-5l-5 5" />
              </svg>
              {isLoading ? 'Gerando...' : 'Gerar Novo'}
            </button>
        </footer>
      </div>
    </div>
  );
};