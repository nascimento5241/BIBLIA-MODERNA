import React, { useState, useEffect, useRef } from 'react';
import type { Book, Verse } from '../types';
import { BIBLE_BOOKS } from '../constants';
import { BookSelectionModal } from './BookSelectionModal';
import { narrateChapter } from '../services/geminiService';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

function decodeBase64ToBlob(base64: string, mimeType = 'audio/wav'): Blob {
  const binaryString = atob(base64);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return new Blob([bytes], { type: mimeType });
}

interface BibleNavigatorProps {
  selectedBook: Book;
  selectedChapter: number;
  verses?: Verse[];
  onChapterChange: (book: Book, chapter: number) => void;
  isReadingMode: boolean;
  setIsReadingMode: (isReading: boolean) => void;
}

export const BibleNavigator: React.FC<BibleNavigatorProps> = ({
  selectedBook,
  selectedChapter,
  verses = [],
  onChapterChange,
  isReadingMode,
  setIsReadingMode
}) => {
  const [isBookModalOpen, setIsBookModalOpen] = useState(false);
  const [isNarrating, setIsNarrating] = useState(false);
  const [isLoadingAudio, setIsLoadingAudio] = useState(false);
  const [narrationError, setNarrationError] = useState<string | null>(null);
  const isOnline = useOnlineStatus();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const objectUrlRef = useRef<string | null>(null);

  const stopAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
    setIsNarrating(false);
    setIsLoadingAudio(false);
  };

  useEffect(() => {
    return () => {
      stopAudio();
    };
  }, []);

  useEffect(() => {
    stopAudio();
    setNarrationError(null);
  }, [selectedBook.name, selectedChapter]);

  const handleNarrate = async () => {
    if (isNarrating || isLoadingAudio) {
      stopAudio();
      return;
    }

    if (!isOnline) {
      setNarrationError("Conecte-se à internet para ouvir o capítulo.");
      return;
    }

    if (verses.length === 0) {
      setNarrationError("Aguarde o carregamento do capítulo para ouvir o áudio.");
      return;
    }

    setNarrationError(null);
    setIsLoadingAudio(true);

    try {
      const chapterText = `${selectedBook.name}, capítulo ${selectedChapter}.\n` +
        verses.map(v => `${v.verse}. ${v.text}`).join(' ');

      const base64Audio = await narrateChapter(chapterText);
      const blob = decodeBase64ToBlob(base64Audio, 'audio/wav');
      const url = URL.createObjectURL(blob);
      objectUrlRef.current = url;

      const audio = new Audio(url);
      audioRef.current = audio;

      audio.onended = () => {
        stopAudio();
      };
      audio.onerror = () => {
        setNarrationError("Não foi possível reproduzir o áudio deste capítulo.");
        stopAudio();
      };

      setIsLoadingAudio(false);
      setIsNarrating(true);
      await audio.play();
    } catch (err) {
      console.error("Erro na narração:", err);
      setNarrationError("Erro ao gerar narração. Tente novamente.");
      stopAudio();
    }
  };

  const handleBookSelect = (book: Book) => {
    onChapterChange(book, 1);
    setIsBookModalOpen(false);
  };

  const bookIndex = BIBLE_BOOKS.findIndex(b => b.name === selectedBook.name);
  const isPrevDisabled = bookIndex === 0 && selectedChapter === 1;
  const isNextDisabled = bookIndex === BIBLE_BOOKS.length - 1 && selectedChapter === selectedBook.chapters;

  const handlePrevious = () => {
    if (isPrevDisabled) return;
    if (selectedChapter > 1) onChapterChange(selectedBook, selectedChapter - 1);
    else onChapterChange(BIBLE_BOOKS[bookIndex - 1], BIBLE_BOOKS[bookIndex - 1].chapters);
  };

  const handleNext = () => {
    if (isNextDisabled) return;
    if (selectedChapter < selectedBook.chapters) onChapterChange(selectedBook, selectedChapter + 1);
    else onChapterChange(BIBLE_BOOKS[bookIndex + 1], 1);
  };

  return (
    <div className="mb-10 pb-10 border-b-4 border-violet-50 dark:border-gray-800">
      <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-8">
        <div className="flex gap-4 w-full md:w-auto">
          <button
            onClick={handleNarrate}
            disabled={!isOnline || (verses.length === 0 && !isNarrating && !isLoadingAudio)}
            className={`flex-1 md:flex-none flex items-center justify-center text-xs font-black uppercase tracking-widest transition-all px-8 py-4 rounded-[1.5rem] shadow-[0_10px_20px_-5px_rgba(34,197,94,0.3)] active:scale-95 disabled:opacity-50 ${isNarrating || isLoadingAudio ? 'bg-red-500 text-white animate-pulse' : 'bg-green-600 text-white hover:bg-green-500 border-b-4 border-green-800'}`}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-3" viewBox="0 0 20 20" fill="currentColor">
              {isNarrating || isLoadingAudio ? (
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zM7 8a1 1 0 012 0v4a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v4a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
              ) : (
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
              )}
            </svg>
            {isLoadingAudio ? 'Preparando Áudio...' : isNarrating ? 'Parar Áudio' : 'Ouvir Capítulo'}
          </button>
          <button
            onClick={() => setIsReadingMode(!isReadingMode)}
            className={`flex-1 md:flex-none flex items-center justify-center text-xs font-black uppercase tracking-widest transition-all px-8 py-4 rounded-[1.5rem] shadow-lg active:scale-95 border-b-4 ${isReadingMode ? 'bg-indigo-600 text-white border-indigo-900' : 'bg-white dark:bg-gray-700 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-50 border-gray-200 dark:border-gray-600'}`}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-3" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.022 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
            </svg>
            {isReadingMode ? 'Modo Normal' : 'Modo Foco'}
          </button>
        </div>
        {narrationError && (
          <p className="text-sm font-semibold text-red-600 dark:text-red-400">{narrationError}</p>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-end">
        <div className="group">
          <label className="block text-xs font-bold text-violet-600 dark:text-violet-400 mb-2 uppercase tracking-wider ml-1">Explorar Livro</label>
          <button
            data-tour-id="book-selector"
            onClick={() => setIsBookModalOpen(true)}
            className="w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl py-3.5 px-5 text-left flex items-center justify-between shadow-sm hover:shadow-md hover:border-violet-300 transition-all"
          >
            <div className="flex flex-col">
              <span className="text-gray-500 dark:text-gray-400 text-xs font-medium mb-0.5">{selectedBook.testament === 'old' ? 'Antigo Testamento' : 'Novo Testamento'}</span>
              <span className="font-bold text-xl md:text-2xl text-gray-900 dark:text-white tracking-tight">{selectedBook.name}</span>
            </div>
            <div className="bg-violet-600 text-white p-2.5 rounded-xl shadow-sm group-hover:bg-violet-700 transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" /></svg>
            </div>
          </button>
        </div>
        <div>
          <div className="flex justify-between items-center mb-2.5 ml-1">
            <label className="block text-xs font-bold text-violet-600 dark:text-violet-400 uppercase tracking-wider">Navegar Capítulos</label>
            <div className="flex gap-2">
              <button
                onClick={handlePrevious}
                disabled={isPrevDisabled}
                className="p-2 rounded-xl bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200 disabled:opacity-30 hover:bg-violet-600 hover:text-white transition-colors shadow-sm border border-gray-200 dark:border-gray-600"
                title="Capítulo Anterior"
                aria-label="Capítulo anterior"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
              </button>
              <button
                onClick={handleNext}
                disabled={isNextDisabled}
                className="p-2 rounded-xl bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200 disabled:opacity-30 hover:bg-violet-600 hover:text-white transition-colors shadow-sm border border-gray-200 dark:border-gray-600"
                title="Próximo Capítulo"
                aria-label="Próximo capítulo"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" /></svg>
              </button>
            </div>
          </div>
          <div className="flex gap-2 overflow-x-auto pb-3 px-1 custom-scrollbar">
            {Array.from({ length: selectedBook.chapters }, (_, i) => i + 1).map(c => (
              <button
                key={c}
                onClick={() => onChapterChange(selectedBook, c)}
                className={`flex-shrink-0 w-10 h-10 rounded-xl font-bold text-sm transition-colors border tabular-nums ${c === selectedChapter ? 'bg-violet-600 text-white border-violet-600 shadow-sm' : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:border-violet-300 hover:text-violet-600'}`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      </div>
      <BookSelectionModal isOpen={isBookModalOpen} onClose={() => setIsBookModalOpen(false)} onSelectBook={handleBookSelect} books={BIBLE_BOOKS} />
    </div>
  );
};
