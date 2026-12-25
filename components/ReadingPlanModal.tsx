
import React, { useMemo, useRef, useEffect } from 'react';
import { READING_PLAN_365 } from '../readingPlanData';
import type { ReadingPlanDay } from '../types';

interface ReadingPlanModalProps {
  isOpen: boolean;
  onClose: () => void;
  completedDays: number[];
  onToggleDay: (day: number) => void;
  onNavigate: (reading: string) => void;
}

const getDayOfYear = () => {
    const now = new Date();
    const start = new Date(now.getFullYear(), 0, 0);
    const diff = (now.getTime() - start.getTime()) + ((start.getTimezoneOffset() - now.getTimezoneOffset()) * 60 * 1000);
    const oneDay = 1000 * 60 * 60 * 24;
    return Math.floor(diff / oneDay);
};

const MONTH_NAMES = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];
const DAYS_IN_MONTH = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

export const ReadingPlanModal: React.FC<ReadingPlanModalProps> = ({ isOpen, onClose, completedDays, onToggleDay, onNavigate }) => {
    const today = Math.min(getDayOfYear(), 365);
    const todayRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (isOpen && todayRef.current) {
            setTimeout(() => {
                todayRef.current?.scrollIntoView({
                    behavior: 'smooth',
                    block: 'center',
                });
            }, 300); // Delay to allow modal animation
        }
    }, [isOpen]);

    // Explicitly type the grouped plan to avoid 'unknown' issues during mapping.
    const planByMonth = useMemo<Record<string, ReadingPlanDay[]>>(() => {
        const grouped: Record<string, ReadingPlanDay[]> = {};
        let dayCounter = 0;
        for (let i = 0; i < MONTH_NAMES.length; i++) {
            const monthName = MONTH_NAMES[i];
            const daysInMonth = DAYS_IN_MONTH[i];
            grouped[monthName] = READING_PLAN_365.slice(dayCounter, dayCounter + daysInMonth);
            dayCounter += daysInMonth;
        }
        return grouped;
    }, []);
    
    const progressPercentage = (completedDays.length / 365) * 100;

    if (!isOpen) {
        return null;
    }

    return (
        <div
            className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center"
            onClick={onClose}
            role="dialog" aria-modal="true" aria-labelledby="reading-plan-title"
        >
            <div
                className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-11/12 md:w-3/4 lg:w-2/3 max-h-[90vh] flex flex-col"
                onClick={e => e.stopPropagation()}
            >
                <header className="sticky top-0 bg-white dark:bg-gray-800 p-4 border-b border-gray-200 dark:border-gray-700 z-10">
                    <div className="flex items-center justify-between mb-3">
                        <h2 id="reading-plan-title" className="text-xl font-bold text-gray-800 dark:text-white">
                            Plano de Leitura Anual
                        </h2>
                        <button onClick={onClose} className="p-2 rounded-full text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700" aria-label="Fechar">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                        </button>
                    </div>
                    <div>
                        <div className="flex justify-between text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
                            <span>Progresso</span>
                            <span>{completedDays.length} de 365 dias</span>
                        </div>
                        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5">
                            <div className="bg-blue-500 h-2.5 rounded-full" style={{ width: `${progressPercentage}%` }}></div>
                        </div>
                    </div>
                </header>
                <div className="overflow-y-auto p-4 md:p-6">
                    {/* Fixed TypeScript error by explicitly casting Object.entries to the expected entry type for mapping */}
                    {(Object.entries(planByMonth) as [string, ReadingPlanDay[]][]).map(([month, monthDays]) => (
                        <div key={month} className="mb-8">
                            <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-3 sticky top-0 bg-white dark:bg-gray-800 py-2 -mx-6 px-6 border-b dark:border-gray-700">{month}</h3>
                            <div className="space-y-2">
                                {monthDays.map(day => {
                                    if (!day) return null;
                                    const isCompleted = completedDays.includes(day.day);
                                    const isToday = day.day === today;
                                    return (
                                        <div
                                            key={day.day}
                                            ref={isToday ? todayRef : null}
                                            className={`flex items-center gap-3 p-3 rounded-lg transition-colors ${isToday ? 'bg-blue-50 dark:bg-blue-900/30 border border-blue-300 dark:border-blue-700' : ''} ${isCompleted ? 'bg-green-50 dark:bg-green-900/20' : ''}`}
                                        >
                                            <div className="flex-shrink-0">
                                                <input
                                                    type="checkbox"
                                                    id={`day-${day.day}`}
                                                    checked={isCompleted}
                                                    onChange={() => onToggleDay(day.day)}
                                                    className="h-5 w-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                                />
                                            </div>
                                            <div className="flex-1 flex items-center gap-3 flex-wrap">
                                                <label htmlFor={`day-${day.day}`} className={`font-bold text-sm cursor-pointer ${isCompleted ? 'text-gray-500 dark:text-gray-400 line-through' : 'text-gray-800 dark:text-gray-200'}`}>
                                                    Dia {day.day}
                                                </label>
                                                <button type="button" onClick={() => onNavigate(day.reading)} className={`text-left text-blue-600 dark:text-blue-400 hover:underline ${isCompleted ? 'text-blue-400 dark:text-blue-500' : ''}`}>
                                                    {day.reading}
                                                </button>
                                            </div>
                                            {isToday && (
                                                <span className="text-xs font-bold text-blue-600 dark:text-blue-300 bg-blue-100 dark:bg-blue-800 px-2 py-1 rounded-full">HOJE</span>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};
