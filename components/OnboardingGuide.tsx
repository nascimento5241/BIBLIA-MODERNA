import React, { useState, useEffect, useRef } from 'react';
import ReactDOM from 'react-dom';

interface OnboardingGuideProps {
  isOpen: boolean;
  onClose: () => void;
}

interface TourStep {
  selector?: string;
  title: string;
  content: string;
  position?: 'top' | 'bottom' | 'left' | 'right' | 'center';
}

const TOUR_STEPS: TourStep[] = [
  {
    title: 'Bem-vindo(a) à Bíblia Jovem Interativa!',
    content: 'Vamos fazer um tour rápido pelos principais recursos para você aproveitar ao máximo seu estudo. Clique em "Próximo" para começar!',
    position: 'center',
  },
  {
    selector: '[data-tour-id="book-selector"]',
    title: 'Navegue pela Bíblia',
    content: 'Aqui você pode escolher facilmente qualquer livro e capítulo para começar sua leitura. É o seu ponto de partida!',
    position: 'bottom',
  },
  {
    selector: '[data-tour-id="explanation-button"]',
    title: 'Explicação e Aplicação',
    content: 'Clique aqui para ver uma explicação detalhada do versículo gerada por IA, com aplicações práticas para o seu dia a dia.',
    position: 'top',
  },
  {
    selector: '[data-tour-id="favorite-button"]',
    title: 'Salve seus Favoritos',
    content: 'Gostou de um versículo? Clique na estrela para guardá-lo na sua lista de favoritos e acessá-lo rapidamente depois.',
    position: 'left',
  },
  {
    selector: '[data-tour-id="notes-button"]',
    title: 'Faça suas Anotações',
    content: 'Este espaço é todo seu! Anote suas reflexões, perguntas e tudo o que Deus falar com você através da Palavra.',
    position: 'top',
  },
  {
    selector: '[data-tour-id="main-search"]',
    title: 'Busca Rápida',
    content: 'Precisa encontrar um versículo específico? Use a barra de busca para pesquisar em toda a Bíblia por palavras ou referências.',
    position: 'bottom',
  },
  {
    selector: '[data-tour-id="menu-button"]',
    title: 'Menu de Navegação',
    content: 'Use o botão Menu para acessar rapidamente Bíblia, Heróis, Cinema, Atlas, Favoritos e seus Esboços de estudo.',
    position: 'bottom',
  },
  {
    title: 'Você está pronto!',
    content: 'Agora você conhece os principais recursos. Explore, estude e deixe a Palavra transformar sua vida. Boa jornada!',
    position: 'center',
  },
];

export const OnboardingGuide: React.FC<OnboardingGuideProps> = ({ isOpen, onClose }) => {
  const [stepIndex, setStepIndex] = useState(0);
  const [targetRect, setTargetRect] = useState<DOMRect | null>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);

  const currentStep = TOUR_STEPS[stepIndex];

  useEffect(() => {
    if (isOpen) {
      setStepIndex(0);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen && currentStep?.selector) {
      const element = document.querySelector(currentStep.selector) as HTMLElement | null;
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
        const updateRect = () => {
          setTargetRect(element.getBoundingClientRect());
        };
        const timeoutId = setTimeout(updateRect, 280);
        window.addEventListener('resize', updateRect);
        window.addEventListener('scroll', updateRect, true);
        return () => {
          clearTimeout(timeoutId);
          window.removeEventListener('resize', updateRect);
          window.removeEventListener('scroll', updateRect, true);
        };
      }
      setTargetRect(null);
    } else {
      setTargetRect(null);
    }
  }, [stepIndex, isOpen, currentStep?.selector]);

  if (!isOpen) {
    return null;
  }

  const handleNext = () => {
    if (stepIndex < TOUR_STEPS.length - 1) {
      setStepIndex(stepIndex + 1);
    } else {
      onClose();
    }
  };

  const handlePrev = () => {
    if (stepIndex > 0) {
      setStepIndex(stepIndex - 1);
    }
  };

  const highlightStyle: React.CSSProperties = targetRect
    ? {
        position: 'fixed',
        top: `${Math.max(0, targetRect.top - 6)}px`,
        left: `${Math.max(0, targetRect.left - 6)}px`,
        width: `${targetRect.width + 12}px`,
        height: `${targetRect.height + 12}px`,
        boxShadow: '0 0 0 9999px rgba(0, 0, 0, 0.65)',
        borderRadius: '14px',
        transition: 'all 0.25s ease-out',
        pointerEvents: 'none',
        zIndex: 10000,
      }
    : {};

  const tooltipStyle: React.CSSProperties = {};
  if (targetRect && typeof window !== 'undefined') {
    const tooltipWidth = Math.min(320, window.innerWidth - 24);
    const estimatedHeight = tooltipRef.current?.offsetHeight || 190;
    const margin = 12;

    tooltipStyle.position = 'fixed';
    tooltipStyle.zIndex = 10001;
    tooltipStyle.width = `${tooltipWidth}px`;
    tooltipStyle.transition = 'all 0.25s ease-out';

    let top = targetRect.bottom + margin;
    let left = targetRect.left + targetRect.width / 2 - tooltipWidth / 2;

    if (currentStep.position === 'top') {
      top = targetRect.top - estimatedHeight - margin;
    } else if (currentStep.position === 'left') {
      top = targetRect.top + targetRect.height / 2 - estimatedHeight / 2;
      left = targetRect.left - tooltipWidth - margin;
    } else if (currentStep.position === 'right') {
      top = targetRect.top + targetRect.height / 2 - estimatedHeight / 2;
      left = targetRect.right + margin;
    }

    // Clamp cleanly inside the viewport
    left = Math.max(margin, Math.min(left, window.innerWidth - tooltipWidth - margin));
    if (top + estimatedHeight > window.innerHeight - margin) {
      top = Math.max(margin, targetRect.top - estimatedHeight - margin);
    }
    top = Math.max(margin, Math.min(top, window.innerHeight - estimatedHeight - margin));

    tooltipStyle.top = `${top}px`;
    tooltipStyle.left = `${left}px`;
  }

  const portalContent = (
    <>
      <div
        className={`fixed inset-0 z-[9999] ${!targetRect ? 'bg-black/65' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      ></div>

      {targetRect && <div style={highlightStyle}></div>}

      <div
        ref={tooltipRef}
        style={tooltipStyle}
        className={`w-80 max-w-[calc(100vw-24px)] rounded-2xl bg-white dark:bg-gray-800 shadow-2xl border border-gray-200 dark:border-gray-700 ${!targetRect ? 'fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[10001]' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="onboarding-title"
      >
        <div className="p-5">
            <h3 id="onboarding-title" className="text-lg font-bold text-gray-900 dark:text-white">{currentStep.title}</h3>
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">{currentStep.content}</p>
        </div>
        <div className="px-5 py-3 bg-gray-50 dark:bg-gray-700/50 flex justify-between items-center rounded-b-lg">
            <div>
                 {stepIndex > 0 && (
                    <button onClick={onClose} className="text-sm font-medium text-gray-600 dark:text-gray-300 hover:underline">
                        Pular
                    </button>
                 )}
            </div>
            <div className="flex items-center space-x-3">
                <span className="text-sm text-gray-500 dark:text-gray-400">{stepIndex + 1} / {TOUR_STEPS.length}</span>
                {stepIndex > 0 && (
                    <button onClick={handlePrev} className="px-3 py-1.5 text-sm font-semibold rounded-md transition-colors bg-gray-200 dark:bg-gray-600 text-gray-800 dark:text-gray-100 hover:bg-gray-300 dark:hover:bg-gray-500">
                        Anterior
                    </button>
                )}
                <button onClick={handleNext} className="px-4 py-1.5 text-sm font-semibold rounded-md transition-colors bg-blue-500 text-white hover:bg-blue-600">
                    {stepIndex === TOUR_STEPS.length - 1 ? 'Concluir' : 'Próximo'}
                </button>
            </div>
        </div>
      </div>
    </>
  );

  return ReactDOM.createPortal(portalContent, document.body);
};