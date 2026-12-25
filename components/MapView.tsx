import React, { useState } from 'react';
import { getLocationInfo } from '../services/geminiService';
import type { MapLocationInfo } from '../types';
import { Spinner } from './Spinner';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

const POPULAR_LOCATIONS = [
  "Jerusalém", "Jericó", "Belém", "Nazaré", "Mar da Galileia",
  "Monte Sinai", "Rio Jordão", "Damasco", "Babilônia", "Éfeso"
];

function isSafeHttpUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export const MapView: React.FC = () => {
  const isOnline = useOnlineStatus();
  const [query, setQuery] = useState('');
  const [locationInfo, setLocationInfo] = useState<MapLocationInfo | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async (locName: string) => {
    if (!locName.trim() || isLoading) return;
    if (!isOnline) {
      setError("Você precisa estar online para explorar o mapa.");
      return;
    }

    setIsLoading(true);
    setError(null);
    setLocationInfo(null);

    try {
      const info = await getLocationInfo(locName.trim());
      setLocationInfo(info);
    } catch (err) {
      console.error(err);
      const message = err instanceof Error ? err.message : '';
      setError(message || "Não foi possível localizar este lugar. Tente outro nome.");
    } finally {
      setIsLoading(false);
    }
  };

  const safeSources = (locationInfo?.sources ?? []).filter(src => isSafeHttpUrl(src.uri));
  const safeMapUrl = locationInfo?.mapUrl && isSafeHttpUrl(locationInfo.mapUrl) ? locationInfo.mapUrl : '';

  return (
    <div className="animate-fade-in">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">Atlas Bíblico Interativo</h2>
        <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
          Explore as cidades e regiões mencionadas na Bíblia com localizações geográficas reais e contexto histórico.
        </p>
      </div>

      <div className="max-w-2xl mx-auto mb-8">
        <form onSubmit={(e) => { e.preventDefault(); handleSearch(query); }} className="relative mb-4">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Digite o nome de uma cidade ou região bíblica..."
            className="w-full pl-12 pr-28 py-4 rounded-2xl border-2 border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500 shadow-lg transition-all"
          />
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-violet-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </div>
          <button
            type="submit"
            disabled={isLoading || !query.trim()}
            className="absolute inset-y-2 right-2 px-6 bg-violet-600 text-white font-bold rounded-xl hover:bg-violet-700 disabled:opacity-50 transition-colors"
          >
            {isLoading ? 'Buscando...' : 'Buscar'}
          </button>
        </form>

        <div className="flex flex-wrap gap-2 justify-center">
          {POPULAR_LOCATIONS.map(loc => (
            <button
              key={loc}
              onClick={() => { setQuery(loc); handleSearch(loc); }}
              className="px-3 py-1 text-xs font-bold bg-violet-100 dark:bg-violet-900/30 text-violet-700 dark:text-violet-300 rounded-full hover:bg-violet-200 dark:hover:bg-violet-800 transition-colors border border-violet-200 dark:border-violet-700"
            >
              {loc}
            </button>
          ))}
        </div>
      </div>

      <div className="max-w-4xl mx-auto min-h-[300px]">
        {isLoading && (
          <div className="flex flex-col items-center justify-center py-20">
            <Spinner className="w-12 h-12 text-violet-600 mb-4" />
            <p className="text-gray-600 dark:text-gray-400 font-medium">Consultando registros históricos e geográficos...</p>
          </div>
        )}

        {error && (
          <div className="text-center py-10 px-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-2xl">
            <p className="text-red-700 dark:text-red-300">{error}</p>
          </div>
        )}

        {locationInfo && !isLoading && (
          <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-xl overflow-hidden border border-gray-100 dark:border-gray-700 animate-slide-up">
            <div className="p-8">
              <div className="flex flex-wrap justify-between items-start gap-4 mb-6">
                <div>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white">{locationInfo.name}</h3>
                  <p className="text-violet-600 dark:text-violet-400 font-semibold text-sm uppercase tracking-wider mt-1">Localização Bíblica</p>
                </div>
                {safeMapUrl && (
                  <a
                    href={safeMapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-6 py-3 bg-green-600 text-white font-bold rounded-2xl shadow-lg hover:bg-green-700 hover:scale-105 transition-all flex items-center"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                    </svg>
                    Abrir no Maps
                  </a>
                )}
              </div>

              <div className="prose prose-violet dark:prose-invert max-w-none mb-8">
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed text-base whitespace-pre-wrap">
                  {locationInfo.description}
                </p>
              </div>

              {safeSources.length > 0 && (
                <div className="border-t border-gray-100 dark:border-gray-700 pt-6">
                  <h4 className="text-sm font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-4">Fontes do Mapa</h4>
                  <div className="flex flex-wrap gap-4">
                    {safeSources.map((src, idx) => (
                      <a
                        key={idx}
                        href={src.uri}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-violet-600 dark:text-violet-400 hover:underline flex items-center"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                        </svg>
                        {src.title}
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {!locationInfo && !isLoading && !error && (
          <div className="flex flex-col items-center justify-center py-20 text-center opacity-40">
            <div className="bg-gray-100 dark:bg-gray-800 p-8 rounded-full mb-6">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <p className="text-gray-500 dark:text-gray-400 text-sm md:text-base font-medium">Pesquise por um lugar para começar a exploração.</p>
          </div>
        )}
      </div>
    </div>
  );
};
