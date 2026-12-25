import React from 'react';
import type { FavoriteVerse, Verse } from '../types';
import { VerseCard } from './VerseCard';

interface FavoritesViewProps {
  favorites: FavoriteVerse[];
  isFavorite: (bookName: string, chapter: number, verseNumber: number) => boolean;
  toggleFavorite: (bookName: string, chapter: number, verse: Verse) => void;
}

export const FavoritesView: React.FC<FavoritesViewProps> = ({ favorites, isFavorite, toggleFavorite }) => {
  return (
    <div>
      <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
        Meus Versículos Favoritos
      </h2>
      {favorites.length > 0 ? (
        <div className="space-y-6">
          {favorites
            .map(fav => (
            <VerseCard
              key={`${fav.bookName}-${fav.chapter}-${fav.verse}`}
              bookName={fav.bookName}
              chapter={fav.chapter}
              verse={{ verse: fav.verse, text: fav.text }}
              isFavorite={isFavorite(fav.bookName, fav.chapter, fav.verse)}
              onToggleFavorite={() => toggleFavorite(fav.bookName, fav.chapter, { verse: fav.verse, text: fav.text })}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-12 px-6 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
          <h3 className="text-lg font-semibold text-blue-800 dark:text-blue-200">Nenhum Favorito Ainda</h3>
          <p className="mt-1 text-blue-700 dark:text-blue-300">
            Clique no ícone de estrela <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 inline-block -mt-1" viewBox="0 0 20 20" fill="currentColor"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg> em um versículo para adicioná-lo aqui.
          </p>
        </div>
      )}
    </div>
  );
};
