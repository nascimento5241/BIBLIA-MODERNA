import React, { useState } from 'react';
import { generateBibleVideo } from '../services/geminiService';
import { Spinner } from './Spinner';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export const VideoCinemaView: React.FC = () => {
  const isOnline = useOnlineStatus();
  const [prompt, setPrompt] = useState('');
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!prompt.trim() || isLoading) return;

    if (!isOnline) {
      setError("Você precisa estar conectado à internet para gerar vídeos.");
      return;
    }

    setIsLoading(true);
    setError(null);
    setVideoUrl(null);

    try {
      const url = await generateBibleVideo(prompt.trim());
      setVideoUrl(url);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "";
      setError(message || "Erro ao gerar vídeo. Tente uma descrição mais simples.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-8 animate-fade-in">
      <div className="text-center mb-12">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Cinema Bíblico 🎬</h2>
        <p className="text-gray-600 dark:text-gray-400 text-sm md:text-base">
          Transforme palavras em cenas cinematográficas épicas para compartilhar.
        </p>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl overflow-hidden border border-gray-100 dark:border-gray-700">
        <div className="p-8">
          <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 uppercase tracking-widest mb-4">
            O que você quer ver?
          </label>
          <div className="flex flex-col md:flex-row gap-4">
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Ex: A abertura do Mar Vermelho com paredes de água gigantescas e raios de sol..."
              className="flex-1 p-4 rounded-2xl border-2 border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-gray-800 dark:text-white focus:ring-2 focus:ring-violet-500 outline-none resize-none"
              rows={3}
            />
            <button
              onClick={handleGenerate}
              disabled={isLoading || !prompt.trim()}
              className="md:w-48 bg-gradient-to-br from-violet-600 to-fuchsia-600 text-white font-black rounded-2xl shadow-lg hover:scale-105 active:scale-95 transition-all disabled:opacity-50 flex items-center justify-center gap-2 py-4 md:py-0"
            >
              {isLoading ? <Spinner className="h-6 w-6 text-white" /> : 'GERAR CENA'}
            </button>
          </div>
          <p className="mt-4 text-xs text-gray-500 italic">
            * O processamento pode levar de 1 a 2 minutos.
          </p>
        </div>

        {videoUrl && (
          <div className="p-8 bg-gray-50 dark:bg-gray-900/50 border-t border-gray-100 dark:border-gray-700">
            <div className="max-w-sm mx-auto rounded-3xl overflow-hidden shadow-2xl ring-8 ring-white dark:ring-gray-800">
              <video src={videoUrl} controls autoPlay loop className="w-full h-full object-cover aspect-[9/16]" />
            </div>
            <div className="mt-8 flex justify-center">
              <a
                href={videoUrl}
                download="biblia-jovem-cinema.mp4"
                className="px-8 py-3 bg-green-600 text-white font-bold rounded-2xl hover:bg-green-700 transition-colors shadow-lg flex items-center gap-2"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
                BAIXAR VÍDEO
              </a>
            </div>
          </div>
        )}

        {isLoading && (
          <div className="p-12 text-center">
            <div className="max-w-sm mx-auto p-6 bg-violet-50 dark:bg-violet-900/20 rounded-2xl border border-violet-100 dark:border-violet-800">
              <Spinner className="h-12 w-12 text-violet-600 mx-auto mb-4" />
              <p className="font-bold text-violet-800 dark:text-violet-200">A IA está filmando sua cena...</p>
              <p className="text-sm text-violet-600 dark:text-violet-400 mt-2">Isso leva um tempo, mas o resultado vale a pena! Fique nesta tela.</p>
            </div>
          </div>
        )}

        {error && (
          <div className="p-8 text-center text-red-600 dark:text-red-400 font-bold">{error}</div>
        )}
      </div>
    </div>
  );
};
