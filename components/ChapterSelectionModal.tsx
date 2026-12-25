import React from 'react';

interface ChapterSelectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectChapter: (chapter: number) => void;
  chapterCount: number;
  bookName: string;
}

export const ChapterSelectionModal: React.FC<ChapterSelectionModalProps> = ({
  isOpen,
  onClose,
  onSelectChapter,
  chapterCount,
  bookName
}) => {
  if (!isOpen) {
    return null;
  }

  const chapters = Array.from({ length: chapterCount }, (_, i) => i + 1);

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="chapter-selection-title"
    >
      <div
        className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-11/12 md:w-2/3 lg:w-1/2 max-h-[90vh] flex flex-col"
        onClick={e => e.stopPropagation()}
      >
        <header className="sticky top-0 bg-white dark:bg-gray-800 p-4 border-b border-gray-200 dark:border-gray-700 z-10 flex items-center justify-between">
            <h2 id="chapter-selection-title" className="text-xl font-bold text-gray-800 dark:text-white">
                Selecionar Capítulo - {bookName}
            </h2>
            <button
                onClick={onClose}
                className="p-2 rounded-full text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                aria-label="Fechar"
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
            </button>
        </header>
        <div className="overflow-y-auto p-4 md:p-6">
            <div className="grid grid-cols-5 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 gap-2">
                {chapters.map(chapter => (
                    <button
                        key={chapter}
                        onClick={() => onSelectChapter(chapter)}
                        className="flex items-center justify-center h-12 w-12 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200 font-medium hover:bg-blue-500 hover:text-white dark:hover:bg-blue-500 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                        {chapter}
                    </button>
                ))}
            </div>
        </div>
      </div>
    </div>
  );
};