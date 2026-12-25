
import React from 'react';
import type { Badge } from '../types';

interface BadgesModalProps {
  isOpen: boolean;
  onClose: () => void;
  badges: Badge[];
}

export const BadgesModal: React.FC<BadgesModalProps> = ({ isOpen, onClose, badges }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex justify-center items-center p-4" onClick={onClose}>
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden border border-gray-200 dark:border-gray-700 flex flex-col max-h-[80vh]" onClick={e => e.stopPropagation()}>
        <div className="bg-gradient-to-r from-amber-400 to-orange-500 p-6 text-white text-center">
            <h2 className="text-xl font-bold mb-1">Minhas Conquistas</h2>
            <p className="text-amber-100 text-sm">{badges.length} insígnias conquistadas</p>
        </div>
        
        <div className="flex-1 overflow-y-auto p-6">
            {badges.length === 0 ? (
                <div className="text-center py-10 text-gray-500 dark:text-gray-400">
                    <div className="text-4xl mb-3 grayscale opacity-50">🏆</div>
                    <p>Você ainda não tem insígnias.</p>
                    <p className="text-xs mt-1">Complete Quizzes com 100% de acerto para ganhar!</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-4">
                    {badges.map(badge => (
                        <div key={badge.id} className="flex items-center p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl border border-gray-100 dark:border-gray-600 shadow-sm">
                            <div className="w-12 h-12 flex items-center justify-center text-3xl bg-white dark:bg-gray-800 rounded-full shadow-inner mr-4">
                                {badge.icon}
                            </div>
                            <div>
                                <h3 className="font-bold text-gray-800 dark:text-gray-200">{badge.title}</h3>
                                <p className="text-xs text-gray-500 dark:text-gray-400">{badge.description}</p>
                                <p className="text-[10px] text-gray-400 mt-1">{new Date(badge.earnedAt).toLocaleDateString()}</p>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
        
        <div className="p-4 border-t border-gray-200 dark:border-gray-700 text-center">
            <button onClick={onClose} className="px-6 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-lg font-medium hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors">
                Fechar
            </button>
        </div>
      </div>
    </div>
  );
};
