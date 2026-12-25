
import React, { useState, useEffect } from 'react';
import { generateVerseImage } from '../services/geminiService';
import { Spinner } from './Spinner';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

interface ShareImageModalProps {
  isOpen: boolean;
  onClose: () => void;
  verseText: string;
  reference: string;
}

export const ShareImageModal: React.FC<ShareImageModalProps> = ({ isOpen, onClose, verseText, reference }) => {
  const isOnline = useOnlineStatus();
  const [prompt, setPrompt] = useState('');
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setPrompt(`Uma ilustração serena, artística e inspiradora representando o versículo bíblico: "${verseText}". Estilo suave, iluminação divina, alta qualidade, adequado para redes sociais.`);
      setGeneratedImage(null);
      setError(null);
    }
  }, [isOpen, verseText]);

  const handleGenerate = async () => {
    if (!isOnline) {
      setError("Conecte-se à internet para gerar imagens.");
      return;
    }
    
    setIsLoading(true);
    setError(null);
    setGeneratedImage(null);

    try {
      const base64Image = await generateVerseImage(prompt);
      setGeneratedImage(base64Image);
    } catch (err) {
      console.error(err);
      setError("Não foi possível gerar a imagem. Tente simplificar a descrição.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownload = () => {
    if (!generatedImage) return;
    
    const link = document.createElement('a');
    link.href = `data:image/jpeg;base64,${generatedImage}`;
    link.download = `versiculo_${reference.replace(/\s+/g, '_')}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex justify-center items-center p-4">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden border border-gray-200 dark:border-gray-700 flex flex-col max-h-[90vh]">
        
        <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center bg-fuchsia-50 dark:bg-fuchsia-900/20">
          <h2 className="text-xl font-bold text-fuchsia-800 dark:text-fuchsia-300 flex items-center gap-2">
            <span>🎨</span> Criar Imagem do Versículo
          </h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-white">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        <div className="p-6 overflow-y-auto">
            {!generatedImage ? (
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            Descreva como você imagina a imagem (Prompt):
                        </label>
                        <textarea 
                            value={prompt}
                            onChange={(e) => setPrompt(e.target.value)}
                            rows={4}
                            className="w-full rounded-xl border-gray-300 shadow-sm focus:border-fuchsia-500 focus:ring-fuchsia-500 sm:text-sm dark:bg-gray-900 dark:border-gray-600 dark:text-gray-200"
                        />
                        <p className="text-xs text-gray-500 mt-1">Dica: Use palavras como "sereno", "luz", "natureza", "esperança".</p>
                    </div>

                    {error && (
                        <div className="p-3 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-300 rounded-lg text-sm">
                            {error}
                        </div>
                    )}

                    <button 
                        onClick={handleGenerate}
                        disabled={isLoading || !isOnline}
                        className="w-full py-3 bg-gradient-to-r from-fuchsia-600 to-pink-600 text-white font-bold rounded-xl shadow-lg hover:shadow-xl hover:scale-[1.02] transition-all flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isLoading ? (
                            <>
                                <Spinner className="h-5 w-5 text-white mr-2" />
                                Criando Arte...
                            </>
                        ) : (
                            'Gerar Imagem com IA'
                        )}
                    </button>
                </div>
            ) : (
                <div className="space-y-4 text-center animate-fade-in">
                    <div className="relative rounded-lg overflow-hidden shadow-lg border border-gray-200 dark:border-gray-700 mx-auto max-w-sm aspect-square">
                        <img 
                            src={`data:image/jpeg;base64,${generatedImage}`} 
                            alt="Imagem gerada por IA" 
                            className="w-full h-full object-cover"
                        />
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 italic">"{verseText}"</p>
                    
                    <div className="flex gap-3 justify-center">
                        <button 
                            onClick={() => setGeneratedImage(null)}
                            className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                        >
                            Voltar / Tentar Outra
                        </button>
                        <button 
                            onClick={handleDownload}
                            className="px-4 py-2 text-sm font-bold text-white bg-green-600 rounded-lg hover:bg-green-700 transition-colors flex items-center shadow-md"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                            </svg>
                            Baixar Imagem
                        </button>
                    </div>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};
