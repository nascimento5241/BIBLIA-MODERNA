
import React, { useState, useMemo, useEffect } from 'react';
import type { Book } from '../types';
import { BookSummaryView } from './BookSummaryView';
import { BookNotesView } from './BookNotesView';

interface BookSelectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectBook: (book: Book) => void;
  books: Book[];
}

export const BookSelectionModal: React.FC<BookSelectionModalProps> = ({ isOpen, onClose, onSelectBook, books }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeBook, setActiveBook] = useState<Book | null>(null);
  const [testamentFilter, setTestamentFilter] = useState<'all' | 'old' | 'new'>('all');
  const [activeTab, setActiveTab] = useState<'summary' | 'notes'>('summary');


  useEffect(() => {
    if (!isOpen) {
      setActiveBook(null);
      setSearchTerm('');
      setTestamentFilter('all');
      setActiveTab('summary');
    }
  }, [isOpen]);

  const handleBack = () => {
    setActiveBook(null);
    setActiveTab('summary');
  };

  const handleSelectActiveBook = (book: Book) => {
    setActiveBook(book);
  };

  const filteredBooks = useMemo(() => {
    return books
      .filter(book => {
        if (testamentFilter === 'all') return true;
        return book.testament === testamentFilter;
      })
      .filter(book =>
        book.name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").includes(searchTerm.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""))
      );
  }, [books, searchTerm, testamentFilter]);

  const oldTestamentBooks = testamentFilter === 'all' || testamentFilter === 'old' ? filteredBooks.filter(b => b.testament === 'old') : [];
  const newTestamentBooks = testamentFilter === 'all' || testamentFilter === 'new' ? filteredBooks.filter(b => b.testament === 'new') : [];

  if (!isOpen) {
    return null;
  }

  const FilterButton: React.FC<{ type: 'all' | 'old' | 'new', children: React.ReactNode }> = ({ type, children }) => {
    const isActive = testamentFilter === type;
    return (
      <button
        onClick={() => setTestamentFilter(type)}
        className={`px-5 py-2 text-sm font-black rounded-2xl transition-all border-2 ${
          isActive
            ? 'bg-violet-600 border-violet-600 text-white shadow-lg shadow-violet-500/30 scale-105'
            : 'bg-white dark:bg-gray-700 border-gray-100 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:border-violet-300 hover:bg-violet-50'
        }`}
      >
        {children}
      </button>
    );
  };

  const BookImage = ({ book, className }: { book: Book, className: string }) => {
     const [error, setError] = useState(false);
     const [loaded, setLoaded] = useState(false);

     if (error) {
         return (
             <div className={`${className} flex items-center justify-center bg-gradient-to-br from-violet-500 to-fuchsia-600 animate-pulse`}>
                 <span className="text-white font-black text-2xl drop-shadow-lg">
                     {book.name.substring(0, 2).toUpperCase()}
                 </span>
             </div>
         );
     }

     return (
         <div className={`relative ${className} overflow-hidden bg-gray-100 dark:bg-gray-800`}>
             <img
                src={book.imageUrl}
                alt={`Capa de ${book.name}`}
                className={`${className} transition-opacity duration-500 ${loaded ? 'opacity-100' : 'opacity-0'}`}
                onLoad={() => setLoaded(true)}
                onError={() => setError(true)}
                loading="lazy"
             />
             {!loaded && !error && (
                 <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-6 h-6 border-2 border-violet-500 border-t-transparent rounded-full animate-spin"></div>
                 </div>
             )}
         </div>
     );
  };


  return (
    <div
      className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex justify-center items-center p-4 md:p-10"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="bg-white dark:bg-gray-800 rounded-[3rem] shadow-[0_35px_60px_-15px_rgba(0,0,0,0.5)] w-full max-w-5xl max-h-full flex flex-col overflow-hidden border border-white/20 animate-scale-in"
        onClick={e => e.stopPropagation()}
      >
        <header className="sticky top-0 bg-white/90 dark:bg-gray-800/90 backdrop-blur-xl p-6 border-b border-gray-100 dark:border-gray-700 z-10 flex items-center">
          {activeBook && (
            <button
              onClick={handleBack}
              className="p-3 rounded-2xl text-gray-500 dark:text-gray-400 hover:bg-violet-100 dark:hover:bg-violet-900/30 hover:text-violet-600 transition-all mr-4 shadow-sm"
              aria-label="Voltar"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
              </svg>
            </button>
          )}
          <div className="flex-grow">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white truncate">
                {activeBook ? activeBook.name : 'Descobrir Livro'}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-3 rounded-2xl text-gray-400 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-500 transition-all ml-4"
            aria-label="Fechar"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </header>
        
        {activeBook ? (
            <div className="flex-1 flex flex-col overflow-hidden">
                <div className="relative h-64 md:h-80 w-full overflow-hidden flex-shrink-0">
                    <BookImage book={activeBook} className="object-cover w-full h-full" />
                    <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/40 to-transparent flex flex-col justify-end p-8 md:p-12">
                        <div className="flex items-center gap-3 mb-2">
                             <span className="px-3 py-1 bg-violet-500/30 backdrop-blur-md text-violet-200 text-[10px] font-black uppercase tracking-widest rounded-full border border-violet-400/30">
                                {activeBook.testament === 'old' ? 'Antigo Testamento' : 'Novo Testamento'}
                             </span>
                             <span className="px-3 py-1 bg-white/10 backdrop-blur-md text-white text-[10px] font-black uppercase tracking-widest rounded-full border border-white/20">
                                {activeBook.chapters} Capítulos
                             </span>
                        </div>
                        <h3 className="text-2xl md:text-3xl font-bold text-white tracking-tight drop-shadow">
                            {activeBook.name}
                        </h3>
                    </div>
                </div>

                <div className="bg-gray-50 dark:bg-gray-900/80 p-2 flex justify-center border-b border-gray-200 dark:border-gray-700">
                    <div className="flex bg-white dark:bg-gray-800 p-1.5 rounded-3xl shadow-inner border border-gray-200 dark:border-gray-700 w-full max-w-md">
                        <button 
                            onClick={() => setActiveTab('summary')}
                            className={`flex-1 py-3 px-6 rounded-2xl text-sm font-black transition-all flex items-center justify-center gap-2 ${activeTab === 'summary' ? 'bg-violet-600 text-white shadow-lg' : 'text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'}`}
                        >
                            <span className="text-xl">📖</span> RESUMO
                        </button>
                        <button 
                            onClick={() => setActiveTab('notes')}
                            className={`flex-1 py-3 px-6 rounded-2xl text-sm font-black transition-all flex items-center justify-center gap-2 ${activeTab === 'notes' ? 'bg-fuchsia-600 text-white shadow-lg' : 'text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'}`}
                        >
                            <span className="text-xl">✍️</span> MINHAS NOTAS
                        </button>
                    </div>
                </div>
                
                <div className="flex-1 overflow-y-auto p-8 md:p-12 custom-scrollbar">
                    {activeTab === 'summary' ? (
                        <div className="animate-slide-up">
                            <BookSummaryView book={activeBook} />
                        </div>
                    ) : (
                        <div className="animate-slide-up">
                            <BookNotesView book={activeBook} />
                        </div>
                    )}
                </div>

                <footer className="p-8 md:p-10 bg-white dark:bg-gray-800 border-t border-gray-100 dark:border-gray-700 flex flex-col md:flex-row items-center justify-center gap-6">
                    <button
                        onClick={() => onSelectBook(activeBook)}
                        className="w-full md:w-auto px-8 py-3 text-sm md:text-base font-bold rounded-2xl transition-all bg-gradient-to-r from-violet-600 via-indigo-600 to-fuchsia-600 text-white hover:opacity-95 shadow-md flex items-center justify-center gap-2"
                    >
                        <span className="text-base">🔥</span> Abrir para leitura
                    </button>
                </footer>
            </div>
        ) : (
          <>
            <div className="p-8 border-b border-gray-100 dark:border-gray-700 space-y-6 bg-gray-50/50 dark:bg-gray-800/50">
              <div className="relative group">
                  <input
                    type="text"
                    placeholder="Qual livro você quer explorar hoje?"
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                    className="w-full pl-16 pr-6 py-5 text-lg font-bold border-2 border-transparent focus:border-violet-500 rounded-3xl bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 shadow-xl focus:shadow-violet-500/10 transition-all"
                    aria-label="Buscar livro"
                    autoFocus
                  />
                  <div className="absolute inset-y-0 left-0 pl-6 flex items-center pointer-events-none">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7 text-violet-500 group-focus-within:scale-110 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                  </div>
              </div>
              <div className="flex items-center justify-center flex-wrap gap-3">
                <FilterButton type="all">Todos</FilterButton>
                <FilterButton type="old">Antigo Testamento</FilterButton>
                <FilterButton type="new">Novo Testamento</FilterButton>
              </div>
            </div>
            <div className="overflow-y-auto p-8 custom-scrollbar">
              {oldTestamentBooks.length > 0 && (
                <div className="mb-12">
                  <h3 className="text-sm font-black text-violet-400 dark:text-violet-500 mb-8 uppercase tracking-[0.4em] flex items-center gap-4">
                      <span className="flex-1 h-px bg-violet-100 dark:bg-violet-900/30"></span>
                      Antigo Testamento
                      <span className="flex-1 h-px bg-violet-100 dark:bg-violet-900/30"></span>
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-8">
                    {oldTestamentBooks.map(book => (
                      <button key={book.name} onClick={() => handleSelectActiveBook(book)} className="text-center group focus:outline-none rounded-[2.5rem] p-3 transition-all hover:bg-violet-600 hover:shadow-2xl hover:shadow-violet-500/40 transform hover:-translate-y-2">
                        <div className="aspect-[3/4] overflow-hidden rounded-[2rem] bg-gray-100 dark:bg-gray-900 mb-4 shadow-lg ring-4 ring-white dark:ring-gray-700 group-hover:ring-violet-400 transition-all">
                          <BookImage book={book} className="object-cover w-full h-full group-hover:scale-125 transition-transform duration-700" />
                        </div>
                        <p className="text-base font-black text-gray-800 dark:text-gray-200 group-hover:text-white truncate px-2" title={book.name}>{book.name}</p>
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {newTestamentBooks.length > 0 && (
                 <div>
                  <h3 className="text-sm font-black text-fuchsia-400 dark:text-fuchsia-500 mb-8 uppercase tracking-[0.4em] flex items-center gap-4">
                      <span className="flex-1 h-px bg-fuchsia-100 dark:bg-fuchsia-900/30"></span>
                      Novo Testamento
                      <span className="flex-1 h-px bg-fuchsia-100 dark:bg-fuchsia-900/30"></span>
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-8">
                    {newTestamentBooks.map(book => (
                      <button key={book.name} onClick={() => handleSelectActiveBook(book)} className="text-center group focus:outline-none rounded-[2.5rem] p-3 transition-all hover:bg-fuchsia-600 hover:shadow-2xl hover:shadow-fuchsia-500/40 transform hover:-translate-y-2">
                        <div className="aspect-[3/4] overflow-hidden rounded-[2rem] bg-gray-100 dark:bg-gray-900 mb-4 shadow-lg ring-4 ring-white dark:ring-gray-700 group-hover:ring-fuchsia-400 transition-all">
                          <BookImage book={book} className="object-cover w-full h-full group-hover:scale-125 transition-transform duration-700" />
                        </div>
                        <p className="text-base font-black text-gray-800 dark:text-gray-200 group-hover:text-white truncate px-2" title={book.name}>{book.name}</p>
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {filteredBooks.length === 0 && (
                <div className="text-center py-24 bg-gray-50/50 dark:bg-gray-900/20 rounded-[3rem] border-4 border-dashed border-gray-200 dark:border-gray-700">
                  <span className="text-4xl mb-3 block">🔍</span>
                  <p className="text-gray-500 dark:text-gray-400 font-semibold text-base">Nenhum livro encontrado.</p>
                  <p className="text-gray-400 dark:text-gray-500 mt-2">Tente buscar por outro termo ou limpar os filtros.</p>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
