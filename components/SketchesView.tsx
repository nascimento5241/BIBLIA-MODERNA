import React, { useState, useMemo } from 'react';
import type { Sketch } from '../types';
import { SketchModal } from './SketchModal';

interface SketchesViewProps {
  sketches: Sketch[];
  onAdd: (sketch: Omit<Sketch, 'id' | 'createdAt'>) => void;
  onUpdate: (sketch: Sketch) => void;
  onDelete: (sketchId: string) => void;
}

export const SketchesView: React.FC<SketchesViewProps> = ({ sketches, onAdd, onUpdate, onDelete }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [sketchToEdit, setSketchToEdit] = useState<Sketch | null>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  const sortedSketches = useMemo(() => {
    return [...sketches].sort((a, b) => a.title.localeCompare(b.title));
  }, [sketches]);

  const handleOpenModal = (sketch: Sketch | null = null) => {
    setSketchToEdit(sketch);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setSketchToEdit(null);
    setIsModalOpen(false);
  };

  const handleSaveSketch = (sketchData: Omit<Sketch, 'id' | 'createdAt'> | Sketch) => {
    if ('id' in sketchData) {
      onUpdate(sketchData);
    } else {
      onAdd(sketchData);
    }
    handleCloseModal();
  };

  return (
    <>
      <div>
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            Meus Esboços
          </h2>
          <button
            onClick={() => handleOpenModal()}
            className="px-4 py-2 text-sm font-semibold rounded-lg transition-colors bg-blue-500 text-white hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-offset-gray-800"
          >
            + Novo Esboço
          </button>
        </div>

        {sortedSketches.length > 0 ? (
          <ul className="space-y-4">
            {sortedSketches.map(sketch => (
              <li key={sketch.id} className="p-4 rounded-lg bg-gray-50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-700 flex justify-between items-start gap-4">
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-lg text-gray-800 dark:text-gray-100 truncate">{sketch.title}</h3>
                  <p className="mt-1 text-sm text-gray-600 dark:text-gray-400 line-clamp-2">{sketch.content}</p>
                </div>
                <div className="flex items-center space-x-2 flex-shrink-0">
                  {pendingDeleteId === sketch.id ? (
                    <div className="flex items-center gap-2 bg-red-50 dark:bg-red-900/30 px-3 py-1.5 rounded-lg">
                      <span className="text-xs font-semibold text-red-700 dark:text-red-300">Excluir?</span>
                      <button
                        onClick={() => {
                          onDelete(sketch.id);
                          setPendingDeleteId(null);
                        }}
                        className="text-xs font-bold text-red-600 dark:text-red-400 hover:underline"
                      >
                        Sim
                      </button>
                      <button
                        onClick={() => setPendingDeleteId(null)}
                        className="text-xs font-bold text-gray-600 dark:text-gray-300 hover:underline"
                      >
                        Não
                      </button>
                    </div>
                  ) : (
                    <>
                      <button
                        onClick={() => handleOpenModal(sketch)}
                        className="p-2 text-sm text-blue-600 dark:text-blue-400 hover:underline"
                      >
                        Editar
                      </button>
                      <button
                        onClick={() => setPendingDeleteId(sketch.id)}
                        className="p-2 text-sm text-red-600 dark:text-red-400 hover:underline"
                      >
                        Excluir
                      </button>
                    </>
                  )}
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="text-center py-12 px-6 bg-gray-50 dark:bg-gray-800/50 border border-dashed border-gray-300 dark:border-gray-700 rounded-lg">
            <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200">Nenhum Esboço Criado</h3>
            <p className="mt-1 text-gray-600 dark:text-gray-400">
              Clique em "Novo Esboço" para começar a organizar suas ideias e estudos.
            </p>
          </div>
        )}
      </div>

      <SketchModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onSave={handleSaveSketch}
        sketchToEdit={sketchToEdit}
      />
    </>
  );
};