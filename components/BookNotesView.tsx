
import React, { useState, useEffect, useRef } from 'react';
import type { Book } from '../types';
import { useLocalStorage } from '../hooks/useLocalStorage';

interface BookNotesViewProps {
  book: Book;
}

export const BookNotesView: React.FC<BookNotesViewProps> = ({ book }) => {
  const noteKey = `book-note-${book.name}`;
  const [savedNote, setSavedNote] = useLocalStorage<string>(noteKey, '');
  const [editText, setEditText] = useState<string>(savedNote);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'editing' | 'saved'>('idle');
  const debounceTimeout = useRef<number | null>(null);

  useEffect(() => {
    setEditText(savedNote);
  }, [savedNote, book]);

  useEffect(() => {
    if (debounceTimeout.current) {
      clearTimeout(debounceTimeout.current);
    }
    if (editText !== savedNote) {
      setSaveStatus('editing');
      debounceTimeout.current = window.setTimeout(() => {
        setSavedNote(editText);
        setSaveStatus('saved');
        setTimeout(() => setSaveStatus('idle'), 3000);
      }, 1000);
    }
    return () => {
      if (debounceTimeout.current) {
        clearTimeout(debounceTimeout.current);
      }
    };
  }, [editText, savedNote, setSavedNote]);

  return (
    <div className="animate-fade-in space-y-6">
        <div className="flex justify-between items-end">
            <div>
                <h4 className="text-lg font-bold text-gray-800 dark:text-white">Minhas Anotações</h4>
                <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Reflexões e aprendizados sobre o livro de {book.name}.</p>
            </div>
            <div className="text-xs font-black text-gray-400 uppercase tracking-widest bg-white dark:bg-gray-800 px-4 py-2 rounded-full border border-gray-100 dark:border-gray-700 shadow-sm">
                {editText.length} caracteres
            </div>
        </div>

        <div className="relative group">
            <textarea
                id={noteKey}
                value={editText}
                onChange={(e) => setEditText(e.target.value)}
                rows={12}
                className="block w-full rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-950 p-4 text-sm md:text-base text-gray-800 dark:text-gray-200 shadow-sm outline-none focus:border-fuchsia-500 focus:ring-2 focus:ring-fuchsia-500/20 transition-all custom-scrollbar resize-none"
                placeholder={`O que o Senhor falou com você em ${book.name}?...`}
            />
            
            <div className="absolute bottom-6 right-8 flex items-center gap-2">
                <div className={`transition-all duration-500 transform ${saveStatus !== 'idle' ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-4 scale-90'}`}>
                    {saveStatus === 'editing' ? (
                        <div className="flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-gray-800 rounded-full border border-gray-200 dark:border-gray-600">
                             <div className="w-2 h-2 bg-violet-500 rounded-full animate-ping"></div>
                             <span className="text-[10px] font-black text-gray-500 uppercase">Salvando automaticamente...</span>
                        </div>
                    ) : saveStatus === 'saved' ? (
                        <div className="flex items-center gap-2 px-4 py-2 bg-green-500 text-white rounded-full shadow-lg shadow-green-500/20">
                             <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={4}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                             <span className="text-[10px] font-black uppercase">Alterações Salvas</span>
                        </div>
                    ) : null}
                </div>
            </div>
        </div>

        <div className="bg-fuchsia-50 dark:bg-fuchsia-900/10 p-6 rounded-3xl border-2 border-fuchsia-100 dark:border-fuchsia-800/50 flex items-start gap-4">
            <span className="text-3xl">💡</span>
            <p className="text-sm text-fuchsia-800 dark:text-fuchsia-300 font-medium leading-relaxed">
                As notas são salvas localmente no seu dispositivo. Você pode exportar seus dados no menu principal caso precise trocar de navegador ou aparelho.
            </p>
        </div>
    </div>
  );
};
