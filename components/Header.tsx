import React, { useState, useEffect, useRef } from 'react';
import { useTheme } from '../hooks/useTheme';
import type { FavoriteVerse, Devotional } from '../types';
import { VerseOfTheDay } from './VerseOfTheDay';
import { Spinner } from './Spinner';

interface HeaderProps {
  currentView: 'bible' | 'favorites' | 'sketches' | 'dialogue' | 'maps' | 'cinema';
  onViewChange: (view: 'bible' | 'favorites' | 'sketches' | 'dialogue' | 'maps' | 'cinema') => void;
  favoritesCount: number;
  sketchesCount: number;
  onImport: () => void;
  onExport: () => void;
  onSearch: (query: string) => void;
  onReadingPlanClick: () => void;
  onHelpClick: () => void;
  verseOfTheDay: FavoriteVerse | null;
  isLoadingVerseOfTheDay: boolean;
  onVerseOfTheDayClick: (verse: FavoriteVerse) => void;
  onDevotionalClick: () => void;
  onRefreshVerseOfTheDay: () => void;
  devotional: Devotional | null;
  isLoadingDevotional: boolean;
  onBadgesClick: () => void;
}

const ThemeSwitcher: React.FC = () => {
  const { theme, setTheme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const ThemeIcon = ({ currentTheme }: { currentTheme: typeof theme }) => {
    if (currentTheme === 'dark') {
      return <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" /></svg>;
    }
    if (currentTheme === 'light') {
      return <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm-.707 10.607a1 1 0 010-1.414l.707-.707a1 1 0 111.414 1.414l-.707.707a1 1 0 01-1.414 0zM3 11a1 1 0 100-2H2a1 1 0 100 2h1z" clipRule="evenodd" /></svg>;
    }
    return <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>;
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Alternar tema"
        title="Alternar tema"
        className="p-3 rounded-2xl bg-gray-100 dark:bg-gray-700 text-violet-600 dark:text-violet-300 hover:scale-110 active:scale-95 transition-all shadow-sm"
      >
        <ThemeIcon currentTheme={theme} />
      </button>
      {isOpen && (
        <div className="absolute right-0 mt-3 w-44 bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 overflow-hidden z-50 animate-fade-in ring-4 ring-black/5">
          <button onClick={() => { setTheme('light'); setIsOpen(false); }} className="w-full text-left px-5 py-3 text-sm font-black text-gray-700 dark:text-gray-200 hover:bg-violet-50 dark:hover:bg-gray-700 flex items-center">
            <ThemeIcon currentTheme="light" /> <span className="ml-3">Claro</span>
          </button>
          <button onClick={() => { setTheme('dark'); setIsOpen(false); }} className="w-full text-left px-5 py-3 text-sm font-black text-gray-700 dark:text-gray-200 hover:bg-violet-50 dark:hover:bg-gray-700 flex items-center">
            <ThemeIcon currentTheme="dark" /> <span className="ml-3">Escuro</span>
          </button>
          <button onClick={() => { setTheme('system'); setIsOpen(false); }} className="w-full text-left px-5 py-3 text-sm font-black text-gray-700 dark:text-gray-200 hover:bg-violet-50 dark:hover:bg-gray-700 flex items-center">
            <ThemeIcon currentTheme="system" /> <span className="ml-3">Sistema</span>
          </button>
        </div>
      )}
    </div>
  );
};

export const Header: React.FC<HeaderProps> = ({
  currentView,
  onViewChange,
  favoritesCount,
  sketchesCount,
  onImport,
  onExport,
  onSearch,
  onReadingPlanClick,
  onHelpClick,
  verseOfTheDay,
  isLoadingVerseOfTheDay,
  onVerseOfTheDayClick,
  onDevotionalClick,
  onRefreshVerseOfTheDay,
  isLoadingDevotional,
  onBadgesClick,
}) => {
  const [query, setQuery] = useState('');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      onSearch(query.trim());
    }
  };

  const navItems: Array<{ view: HeaderProps['currentView']; label: string; description: string; icon: string; badge?: number }> = [
    { view: 'bible', label: 'Bíblia', description: 'Leitura e estudo por capítulo', icon: '📖' },
    { view: 'dialogue', label: 'Heróis', description: 'Converse com personagens bíblicos', icon: '🛡️' },
    { view: 'cinema', label: 'Cinema', description: 'Cenas bíblicas em vídeo', icon: '🎬' },
    { view: 'maps', label: 'Atlas', description: 'Lugares históricos da Bíblia', icon: '🗺️' },
    { view: 'favorites', label: 'Favoritos', description: 'Seus versículos salvos', icon: '⭐', badge: favoritesCount },
    { view: 'sketches', label: 'Esboços', description: 'Anotações e sermões criados', icon: '📝', badge: sketchesCount },
  ];

  const activeNavItem = navItems.find(item => item.view === currentView) ?? navItems[0];

  return (
    <header className="bg-white/90 dark:bg-gray-900/85 backdrop-blur-md shadow-lg sticky top-0 z-40 border-b border-gray-200/70 dark:border-white/10">
      <div className="container mx-auto px-4 md:px-6 py-3.5 flex items-center justify-between flex-wrap gap-3 md:gap-6">
        <button
          type="button"
          className="flex items-center space-x-3 group cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 rounded-2xl shrink-0"
          onClick={() => {
            onViewChange('bible');
            setIsMenuOpen(false);
          }}
        >
          <div className="bg-gradient-to-tr from-violet-600 via-indigo-600 to-fuchsia-600 p-2.5 rounded-2xl shadow-md transform group-hover:rotate-6 transition-transform duration-200">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25" />
            </svg>
          </div>
          <h1 className="text-lg md:text-xl font-bold tracking-tight text-gray-900 dark:text-white whitespace-nowrap">
            BÍBLIA<span className="text-violet-600 dark:text-violet-400">JOVEM</span>
          </h1>
        </button>

        <div className="flex-1 min-w-[200px] md:max-w-md order-3 md:order-2 w-full md:w-auto">
          <form onSubmit={handleSearchSubmit} className="relative group" data-tour-id="main-search">
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Busque por versículo ou tema..."
              aria-label="Buscar por versículo ou tema"
              className="w-full pl-11 pr-4 py-2.5 text-sm font-semibold border border-gray-200 dark:border-gray-600 focus:border-violet-500 dark:focus:border-violet-400 rounded-2xl bg-gray-100/90 dark:bg-gray-700/80 text-gray-800 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-violet-500/20 transition-all"
            />
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-violet-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
            </div>
          </form>
        </div>

        <nav className="flex items-center gap-2.5 order-2 md:order-3 shrink-0" aria-label="Navegação principal">
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              data-tour-id="menu-button"
              onClick={() => setIsMenuOpen(prev => !prev)}
              aria-expanded={isMenuOpen}
              aria-haspopup="menu"
              aria-controls="header-navigation-menu"
              className={`px-4 py-2.5 rounded-2xl text-sm font-bold flex items-center gap-2.5 transition-all whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
                isMenuOpen
                  ? 'bg-violet-700 text-white shadow-md'
                  : 'bg-violet-600 hover:bg-violet-700 text-white shadow-sm'
              }`}
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.25}>
                {isMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
              <span>Menu</span>
              <span className="hidden sm:inline text-violet-200 font-medium text-xs border-l border-white/25 pl-2.5">
                {activeNavItem.label}
              </span>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className={`h-4 w-4 transition-transform duration-200 ${isMenuOpen ? 'rotate-180' : ''}`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2.5}
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {isMenuOpen && (
              <div
                id="header-navigation-menu"
                role="menu"
                aria-label="Seções do aplicativo"
                className="absolute right-0 mt-3 w-72 bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 p-2 z-50 animate-fade-in"
              >
                <div className="px-3 py-1.5 mb-1 border-b border-gray-100 dark:border-gray-700">
                  <p className="text-xs font-semibold text-gray-500 dark:text-gray-400">Navegar por seção</p>
                </div>
                <div className="space-y-0.5">
                  {navItems.map((item) => {
                    const isActive = currentView === item.view;
                    return (
                      <button
                        key={item.view}
                        type="button"
                        role="menuitem"
                        aria-current={isActive ? 'page' : undefined}
                        onClick={() => {
                          onViewChange(item.view);
                          setIsMenuOpen(false);
                        }}
                        className={`w-full text-left px-3 py-2.5 rounded-xl flex items-center gap-3 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
                          isActive
                            ? 'bg-violet-50 dark:bg-violet-900/40 text-violet-700 dark:text-violet-200'
                            : 'text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700/70'
                        }`}
                      >
                        <span className="text-xl w-8 h-8 flex items-center justify-center rounded-lg bg-gray-100 dark:bg-gray-700/60 shrink-0" aria-hidden="true">
                          {item.icon}
                        </span>
                        <span className="flex-1 min-w-0">
                          <span className="block text-sm font-bold leading-tight truncate">{item.label}</span>
                          <span className="block text-xs text-gray-500 dark:text-gray-400 leading-tight truncate mt-0.5">{item.description}</span>
                        </span>
                        {typeof item.badge === 'number' && item.badge > 0 && (
                          <span className={`text-xs font-bold tabular-nums px-1.5 py-0.5 rounded-md shrink-0 ${
                            isActive
                              ? 'bg-violet-600 text-white'
                              : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200'
                          }`}>
                            {item.badge}
                          </span>
                        )}
                        {isActive && (
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-violet-600 dark:text-violet-300 shrink-0" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
          <ThemeSwitcher />
        </nav>
      </div>

      <div className="container mx-auto px-4 md:px-6 pb-4 flex flex-wrap items-center justify-between gap-4 border-t border-violet-50 dark:border-gray-700 pt-3 bg-gray-50/50 dark:bg-gray-800/30">
        <div className="flex-1 min-w-[200px]">
          <VerseOfTheDay verse={verseOfTheDay} isLoading={isLoadingVerseOfTheDay} onNavigate={onVerseOfTheDayClick} onRefresh={onRefreshVerseOfTheDay} />
        </div>

        <div className="flex items-center space-x-2 flex-shrink-0">
          <button
            onClick={onDevotionalClick}
            className="relative px-5 py-2.5 bg-gradient-to-r from-violet-600 to-indigo-600 dark:from-violet-500 dark:to-indigo-500 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg hover:scale-105 transition-all overflow-hidden group"
          >
            <div className="absolute inset-0 bg-white/20 transform translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
            {isLoadingDevotional ? <Spinner className="h-3 w-3 text-white" /> : <span className="relative z-10 flex items-center gap-1.5">Devocional <span>🌟</span></span>}
          </button>
          <button onClick={onBadgesClick} aria-label="Minhas conquistas" className="p-2.5 bg-amber-100 dark:bg-amber-900/30 text-amber-600 rounded-xl hover:scale-110 active:scale-95 transition-transform shadow-sm border border-amber-200/50" title="Minhas Conquistas">🏆</button>
          <button onClick={onReadingPlanClick} aria-label="Plano de leitura" className="p-2.5 bg-violet-100 dark:bg-violet-900/30 text-violet-600 rounded-xl hover:scale-110 active:scale-95 transition-transform shadow-sm border border-violet-200/50" title="Plano de Leitura">📅</button>
          <button onClick={onExport} aria-label="Exportar dados" className="p-2.5 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-xl hover:scale-110 active:scale-95 transition-transform shadow-sm" title="Exportar Backup">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
          </button>
          <button onClick={onImport} aria-label="Importar dados" className="p-2.5 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-xl hover:scale-110 active:scale-95 transition-transform shadow-sm" title="Importar Backup">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
          </button>
          <button onClick={onHelpClick} aria-label="Ajuda e guia" className="p-2.5 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-xl hover:scale-110 active:scale-95 transition-transform shadow-sm" title="Guia de Uso">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          </button>
        </div>
      </div>
    </header>
  );
};
