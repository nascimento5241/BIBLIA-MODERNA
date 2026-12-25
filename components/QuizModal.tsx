
import React, { useState, useEffect } from 'react';
import type { QuizQuestion, Badge } from '../types';
import { generateChapterQuiz } from '../services/geminiService';
import { Spinner } from './Spinner';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

interface QuizModalProps {
  isOpen: boolean;
  onClose: () => void;
  bookName: string;
  chapter: number;
  onEarnBadge: (badge: Badge) => void;
}

export const QuizModal: React.FC<QuizModalProps> = ({ isOpen, onClose, bookName, chapter, onEarnBadge }) => {
  const isOnline = useOnlineStatus();
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswerChecked, setIsAnswerChecked] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      resetQuiz();
      fetchQuiz();
    }
  }, [isOpen, bookName, chapter]);

  const resetQuiz = () => {
    setQuestions([]);
    setCurrentQuestionIndex(0);
    setScore(0);
    setShowResult(false);
    setSelectedOption(null);
    setIsAnswerChecked(false);
    setError(null);
  };

  const fetchQuiz = async () => {
    if (!isOnline) {
      setError("Conecte-se à internet para gerar o quiz.");
      return;
    }
    setIsLoading(true);
    try {
      const data = await generateChapterQuiz(bookName, chapter);
      setQuestions(data);
    } catch (err) {
      setError("Falha ao gerar perguntas. Tente novamente.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleOptionClick = (index: number) => {
    if (isAnswerChecked) return;
    setSelectedOption(index);
    setIsAnswerChecked(true);
    
    if (index === questions[currentQuestionIndex].correctAnswerIndex) {
      setScore(prev => prev + 1);
    }
  };

  const handleNextQuestion = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
      setSelectedOption(null);
      setIsAnswerChecked(false);
    } else {
      finishQuiz();
    }
  };

  const finishQuiz = () => {
    setShowResult(true);
    const isPerfectScore = questions.length > 0 && score === questions.length;

    if (isPerfectScore) {
      const badge: Badge = {
        id: `badge-${bookName}-${chapter}-${Date.now()}`,
        title: `Mestre de ${bookName} ${chapter}`,
        description: `Acertou todas as perguntas sobre ${bookName} ${chapter}!`,
        icon: '🏆',
        earnedAt: new Date().toISOString()
      };
      onEarnBadge(badge);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex justify-center items-center p-4">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden border border-gray-200 dark:border-gray-700 flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center bg-violet-50 dark:bg-gray-900/50">
          <h2 className="text-xl font-bold text-violet-800 dark:text-violet-300 flex items-center gap-2">
            <span>🧩</span> Quiz: {bookName} {chapter}
          </h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-white">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center h-48 space-y-4">
              <Spinner className="w-10 h-10 text-violet-600" />
              <p className="text-gray-600 dark:text-gray-300 font-medium">A IA está preparando seu desafio...</p>
            </div>
          ) : error ? (
            <div className="text-center py-8">
              <p className="text-red-500 mb-4">{error}</p>
              <button onClick={fetchQuiz} className="px-4 py-2 bg-violet-600 text-white rounded-lg">Tentar Novamente</button>
            </div>
          ) : showResult ? (
            <div className="text-center py-8 animate-fade-in">
              <div className="text-4xl mb-3">{score === questions.length ? '🌟' : '👏'}</div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Quiz Completado!</h3>
              <p className="text-lg text-gray-600 dark:text-gray-300 mb-6">
                Você acertou <strong className="text-violet-600 dark:text-violet-400">{score}</strong> de <strong>{questions.length}</strong> perguntas.
              </p>
              {score === questions.length && (
                  <div className="bg-yellow-100 dark:bg-yellow-900/30 border border-yellow-300 dark:border-yellow-700 p-4 rounded-xl mb-6">
                      <p className="font-bold text-yellow-800 dark:text-yellow-200">🏆 Nova Insígnia Desbloqueada!</p>
                      <p className="text-sm text-yellow-700 dark:text-yellow-300">Você provou ser um mestre neste capítulo.</p>
                  </div>
              )}
              <div className="flex justify-center gap-3">
                  <button onClick={onClose} className="px-6 py-2 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-white rounded-lg font-medium">Fechar</button>
                  <button onClick={resetQuiz} className="px-6 py-2 bg-violet-600 text-white rounded-lg font-medium hover:bg-violet-700">Refazer Quiz</button>
              </div>
            </div>
          ) : questions.length > 0 ? (
            <div>
              <div className="mb-4 flex justify-between text-sm text-gray-500 dark:text-gray-400 font-medium">
                <span>Questão {currentQuestionIndex + 1} de {questions.length}</span>
                <span>Pontos: {score}</span>
              </div>
              
              <div className="mb-2 h-2 w-full bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-violet-500 transition-all duration-300 ease-out" 
                    style={{ width: `${((currentQuestionIndex + 1) / questions.length) * 100}%` }}
                  ></div>
              </div>

              <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-6 leading-relaxed">
                {questions[currentQuestionIndex].question}
              </h3>

              <div className="space-y-3">
                {questions[currentQuestionIndex].options.map((option, idx) => {
                  let buttonStyle = "bg-gray-50 dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-200";
                  
                  if (isAnswerChecked) {
                    if (idx === questions[currentQuestionIndex].correctAnswerIndex) {
                      buttonStyle = "bg-green-100 dark:bg-green-900/40 border-green-500 text-green-800 dark:text-green-200";
                    } else if (idx === selectedOption) {
                      buttonStyle = "bg-red-100 dark:bg-red-900/40 border-red-500 text-red-800 dark:text-red-200";
                    } else {
                        buttonStyle = "opacity-50 cursor-not-allowed bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700";
                    }
                  }

                  return (
                    <button
                      key={idx}
                      onClick={() => handleOptionClick(idx)}
                      disabled={isAnswerChecked}
                      className={`w-full text-left p-4 rounded-xl border-2 transition-all font-medium ${buttonStyle}`}
                    >
                      {option}
                    </button>
                  );
                })}
              </div>

              {isAnswerChecked && (
                <div className="mt-6 animate-fade-in">
                  <div className={`p-4 rounded-lg mb-4 text-sm leading-relaxed ${
                    selectedOption === questions[currentQuestionIndex].correctAnswerIndex 
                    ? 'bg-green-50 dark:bg-green-900/20 text-green-800 dark:text-green-200 border border-green-200 dark:border-green-800' 
                    : 'bg-red-50 dark:bg-red-900/20 text-red-800 dark:text-red-200 border border-red-200 dark:border-red-800'
                  }`}>
                    <strong>Explicação:</strong> {questions[currentQuestionIndex].explanation}
                  </div>
                  <button 
                    onClick={handleNextQuestion}
                    className="w-full py-3 bg-violet-600 text-white rounded-xl font-bold shadow-lg hover:bg-violet-700 transition-transform active:scale-95"
                  >
                    {currentQuestionIndex < questions.length - 1 ? 'Próxima Pergunta' : 'Ver Resultado'}
                  </button>
                </div>
              )}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};
