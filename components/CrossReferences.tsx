import React, { useState, useCallback, useEffect } from 'react';
import { getChapterCrossReferences } from '../services/geminiService';
import { Spinner } from './Spinner';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

interface CrossReferencesProps {
  bookName: string;
  chapter: number;
}

function renderBoldInline(text: string): React.ReactNode[] {
  const parts = text.split(/(\*\*.*?\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return <strong key={idx} className="font-bold">{part.slice(2, -2)}</strong>;
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

const CrossReferencesRenderer: React.FC<{ content: string }> = ({ content }) => {
  const items = content
    .split('\n')
    .filter(line => line.trim().startsWith('-') || line.trim().startsWith('***'))
    .map((line, index) => {
      const trimmedLine = line.trim();
      const isImportant = trimmedLine.startsWith('***');

      const contentLine = isImportant
        ? trimmedLine.substring(3).trim().replace(/^-\s*/, '').trim()
        : trimmedLine.substring(1).trim();

      const parts = contentLine.split(' - ');
      const referenceText = parts[0] || '';
      const explanation = parts.slice(1).join(' - ');

      const liClasses = isImportant
        ? "mb-2 p-3 bg-blue-50 dark:bg-blue-900/30 rounded-lg border-l-4 border-blue-500"
        : "mb-2 text-sm";

      return (
        <li key={index} className={liClasses}>
          {isImportant && (
            <span className="text-xs font-bold uppercase text-blue-500 dark:text-blue-400 tracking-wider block mb-1">
              Mais Relevante
            </span>
          )}
          <span className="font-semibold text-blue-600 dark:text-blue-400">
            {renderBoldInline(referenceText)}
          </span>
          {explanation && (
            <span className="text-gray-700 dark:text-gray-300"> - {explanation}</span>
          )}
        </li>
      );
    });

  return <ul className="space-y-2">{items}</ul>;
};

export const CrossReferences: React.FC<CrossReferencesProps> = ({ bookName, chapter }) => {
  const isOnline = useOnlineStatus();
  const customRefsKey = `custom-cross-refs-${bookName}-${chapter}`;

  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [aiReferences, setAiReferences] = useState<string | null>(null);
  const [customReferences, setCustomReferences] = useLocalStorage<string | null>(customRefsKey, null);

  const [isEditing, setIsEditing] = useState(false);
  const [editableRefs, setEditableRefs] = useState('');
  const [confirmingReset, setConfirmingReset] = useState(false);

  useEffect(() => {
    setEditableRefs(customReferences ?? aiReferences ?? '');
  }, [customReferences, aiReferences]);

  const fetchReferences = useCallback(async () => {
    if (isLoading || aiReferences || !isOnline) return;

    setIsLoading(true);
    setError(null);
    try {
      const result = await getChapterCrossReferences(bookName, chapter);
      setAiReferences(result);
      if (!customReferences) {
        setEditableRefs(result);
      }
    } catch (err) {
      setError("Não foi possível buscar as referências. Tente novamente.");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [bookName, chapter, isLoading, aiReferences, customReferences, isOnline]);

  const handleToggle = () => {
    const newIsOpen = !isOpen;
    setIsOpen(newIsOpen);
    if (newIsOpen && !aiReferences && isOnline) {
      fetchReferences();
    }
  };

  const handleEdit = () => {
    setEditableRefs(customReferences ?? aiReferences ?? '');
    setIsEditing(true);
    setConfirmingReset(false);
  };

  const handleSave = () => {
    setCustomReferences(editableRefs);
    setIsEditing(false);
    setConfirmingReset(false);
  };

  const handleCancel = () => {
    setIsEditing(false);
    setConfirmingReset(false);
  };

  const handleConfirmReset = () => {
    setCustomReferences(null);
    setEditableRefs(aiReferences || '');
    setIsEditing(false);
    setConfirmingReset(false);
  };

  const currentReferences = customReferences ?? aiReferences;

  return (
    <div className="my-6 border border-gray-200 dark:border-gray-700 rounded-lg">
      <button
        onClick={handleToggle}
        className="w-full flex justify-between items-center p-4 bg-gray-50 dark:bg-gray-700/50 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-t-lg transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:cursor-not-allowed"
        aria-expanded={isOpen}
        disabled={!isOnline && !currentReferences}
        title={!isOnline && !currentReferences ? "Esta função requer conexão com a internet" : "Mostrar referências"}
      >
        <div className="flex items-center">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-3 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" /></svg>
          <h3 className="font-semibold text-gray-800 dark:text-gray-200">Referências Cruzadas</h3>
        </div>
        <svg
          className={`h-5 w-5 text-gray-500 dark:text-gray-400 transform transition-transform ${isOpen ? 'rotate-180' : ''}`}
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      {isOpen && (
        <div className="p-4 border-t border-gray-200 dark:border-gray-700">
          {isLoading && (
            <div className="flex items-center justify-center py-4">
              <Spinner />
              <span className="ml-2">Buscando referências...</span>
            </div>
          )}
          {error && <p className="text-red-500">{error}</p>}
          {!isOnline && !currentReferences && (
            <p className="text-yellow-600 dark:text-yellow-400 text-sm">
              É necessária uma conexão com a internet para carregar as referências.
            </p>
          )}
          {currentReferences && (
            <div>
              <div className="flex justify-end mb-2">
                {!isEditing && (
                  <button
                    onClick={handleEdit}
                    title="Editar"
                    aria-label="Editar referências cruzadas"
                    className="text-sm text-gray-500 hover:text-blue-500 dark:text-gray-400 dark:hover:text-blue-400 p-1.5 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.5L15.232 5.232z" /></svg>
                  </button>
                )}
              </div>
              {isEditing ? (
                <div>
                  <textarea
                    value={editableRefs}
                    onChange={(e) => setEditableRefs(e.target.value)}
                    rows={8}
                    className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm dark:bg-gray-900 dark:border-gray-600 dark:text-gray-200"
                  />
                  <div className="flex flex-wrap justify-end items-center gap-2 mt-2">
                    {customReferences && !confirmingReset && (
                      <button
                        onClick={() => setConfirmingReset(true)}
                        className="px-3 py-1 text-sm rounded-md text-red-600 hover:bg-red-100 dark:text-red-400 dark:hover:bg-red-900/50"
                      >
                        Restaurar Original
                      </button>
                    )}
                    {confirmingReset && (
                      <div className="flex items-center gap-2 mr-auto bg-red-50 dark:bg-red-900/20 px-3 py-1 rounded-md">
                        <span className="text-xs text-red-700 dark:text-red-300 font-medium">Descartar alterações?</span>
                        <button onClick={handleConfirmReset} className="text-xs font-bold text-red-600 dark:text-red-400 hover:underline">Sim</button>
                        <button onClick={() => setConfirmingReset(false)} className="text-xs font-bold text-gray-600 dark:text-gray-400 hover:underline">Não</button>
                      </div>
                    )}
                    <button onClick={handleCancel} className="px-3 py-1 text-sm rounded-md bg-gray-200 dark:bg-gray-600 hover:bg-gray-300 dark:hover:bg-gray-500">Cancelar</button>
                    <button onClick={handleSave} className="px-3 py-1 text-sm rounded-md bg-blue-500 text-white hover:bg-blue-600">Salvar</button>
                  </div>
                </div>
              ) : (
                <CrossReferencesRenderer content={currentReferences} />
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};