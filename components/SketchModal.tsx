import React, { useState, useEffect } from 'react';
import type { Sketch } from '../types';

interface SketchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (sketch: Omit<Sketch, 'id' | 'createdAt'> | Sketch) => void;
  sketchToEdit: Sketch | null;
}

export const SketchModal: React.FC<SketchModalProps> = ({ isOpen, onClose, onSave, sketchToEdit }) => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (sketchToEdit) {
      setTitle(sketchToEdit.title);
      setContent(sketchToEdit.content);
    } else {
      setTitle('');
      setContent('');
    }
    setError(null);
  }, [sketchToEdit, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('O título é obrigatório.');
      return;
    }
    setError(null);
    const sketchData = { title: title.trim(), content };
    if (sketchToEdit) {
      onSave({ ...sketchData, id: sketchToEdit.id, createdAt: sketchToEdit.createdAt });
    } else {
      onSave(sketchData);
    }
  };

  if (!isOpen) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-11/12 md:w-2/3 lg:w-1/2 max-h-[90vh] flex flex-col"
        onClick={e => e.stopPropagation()}
      >
        <form onSubmit={handleSubmit} className="flex flex-col h-full">
          <header className="p-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-800 dark:text-white">
              {sketchToEdit ? 'Editar Esboço' : 'Novo Esboço'}
            </h2>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-full text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
              aria-label="Fechar"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </header>
          <div className="p-6 flex-grow overflow-y-auto space-y-4">
            <div>
              <label htmlFor="sketch-title" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Título
              </label>
              <input
                id="sketch-title"
                type="text"
                value={title}
                onChange={e => { setTitle(e.target.value); if (error) setError(null); }}
                placeholder="Título do seu esboço"
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-900 text-gray-800 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
                autoFocus
              />
              {error && <p className="mt-1 text-xs font-semibold text-red-600 dark:text-red-400">{error}</p>}
            </div>
            <div>
              <label htmlFor="sketch-content" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Conteúdo
              </label>
              <textarea
                id="sketch-content"
                value={content}
                onChange={e => setContent(e.target.value)}
                rows={15}
                placeholder="Escreva seu esboço aqui. Você pode usar anotações, referências e o que mais ajudar no seu estudo."
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-900 text-gray-800 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
          <footer className="p-4 bg-gray-50 dark:bg-gray-900/50 border-t border-gray-200 dark:border-gray-700 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium rounded-md transition-colors bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-600"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-6 py-2 text-sm font-semibold rounded-md transition-colors bg-blue-500 text-white hover:bg-blue-600"
            >
              Salvar
            </button>
          </footer>
        </form>
      </div>
    </div>
  );
};