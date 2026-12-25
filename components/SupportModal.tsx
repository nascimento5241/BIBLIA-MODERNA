import React from 'react';

interface SupportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SupportModal: React.FC<SupportModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex justify-center items-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden border border-violet-100 dark:border-gray-700"
        onClick={e => e.stopPropagation()}
      >
        <div className="bg-gradient-to-r from-violet-600 to-fuchsia-600 p-6 text-center">
            <div className="mx-auto bg-white/20 w-16 h-16 rounded-full flex items-center justify-center mb-3 backdrop-blur-md">
                 <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
            </div>
            <h2 className="text-2xl font-bold text-white">Apoie a Bíblia Jovem</h2>
            <p className="text-violet-100 text-sm mt-1">Ajude-nos a manter a plataforma online e gratuita!</p>
        </div>

        <div className="p-6 space-y-6">
            <div className="text-center">
                <p className="text-gray-600 dark:text-gray-300 mb-4">
                    Este projeto é mantido por voluntários. Seus recursos ajudam a pagar os servidores e a API de Inteligência Artificial que gera as explicações.
                </p>
            </div>

            <div className="space-y-3">
                <button className="w-full py-3 px-4 bg-violet-100 hover:bg-violet-200 dark:bg-violet-900/30 dark:hover:bg-violet-800 rounded-xl flex items-center justify-between group transition-all">
                    <div className="flex items-center gap-3">
                         <span className="text-2xl">☕</span>
                         <div className="text-left">
                             <p className="font-bold text-violet-800 dark:text-violet-200">Cafézinho</p>
                             <p className="text-xs text-violet-600 dark:text-violet-400">R$ 5,00 - Ajuda pontual</p>
                         </div>
                    </div>
                    <span className="text-violet-500 group-hover:translate-x-1 transition-transform">&rarr;</span>
                </button>

                <button className="w-full py-3 px-4 bg-fuchsia-100 hover:bg-fuchsia-200 dark:bg-fuchsia-900/30 dark:hover:bg-fuchsia-800 rounded-xl flex items-center justify-between group transition-all">
                    <div className="flex items-center gap-3">
                         <span className="text-2xl">🚀</span>
                         <div className="text-left">
                             <p className="font-bold text-fuchsia-800 dark:text-fuchsia-200">Impulsionador</p>
                             <p className="text-xs text-fuchsia-600 dark:text-fuchsia-400">R$ 15,00 - Mantém a IA ativa</p>
                         </div>
                    </div>
                    <span className="text-fuchsia-500 group-hover:translate-x-1 transition-transform">&rarr;</span>
                </button>

                 <button className="w-full py-3 px-4 bg-amber-100 hover:bg-amber-200 dark:bg-amber-900/30 dark:hover:bg-amber-800 rounded-xl flex items-center justify-between group transition-all">
                    <div className="flex items-center gap-3">
                         <span className="text-2xl">👑</span>
                         <div className="text-left">
                             <p className="font-bold text-amber-800 dark:text-amber-200">Patrono Jovem</p>
                             <p className="text-xs text-amber-700 dark:text-amber-400">R$ 30,00 - Acesso antecipado</p>
                         </div>
                    </div>
                    <span className="text-amber-600 group-hover:translate-x-1 transition-transform">&rarr;</span>
                </button>
            </div>
            
            <div className="bg-gray-50 dark:bg-gray-700/50 p-3 rounded-lg border border-gray-200 dark:border-gray-600 text-center">
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Chave PIX (E-mail):</p>
                <code className="bg-white dark:bg-gray-800 px-2 py-1 rounded border border-gray-200 dark:border-gray-600 text-violet-600 dark:text-violet-400 font-mono select-all">apoio@bibliajovem.app</code>
            </div>
        </div>

        <div className="p-4 bg-gray-50 dark:bg-gray-900/50 text-center border-t border-gray-100 dark:border-gray-700">
            <button 
                onClick={onClose}
                className="text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-white text-sm font-medium transition-colors"
            >
                Talvez depois
            </button>
        </div>
      </div>
    </div>
  );
};