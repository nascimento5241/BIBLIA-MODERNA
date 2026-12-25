import type { Verse, FavoriteVerse, Devotional, ChatMessage, QuizQuestion, MapLocationInfo } from '../types';

async function callApi(action: string, args?: unknown[]) {
    const res = await fetch('/api/gemini', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ action, args })
    });
    if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || 'Erro de comunicação com o servidor.');
    }
    return res.json();
}

export const getChapterVerses = async (bookName: string, chapter: number): Promise<Verse[]> => {
    return callApi('getChapterVerses', [bookName, chapter]);
};

export const getPentecostalOutline = async (book: string, chapter: number, verse: number, text: string): Promise<string> => {
    return callApi('getPentecostalOutline', [book, chapter, verse, text]);
};

export const generatePentecostalPodcast = async (theme: string, outline: string): Promise<string> => {
    return callApi('generatePentecostalPodcast', [theme, outline]);
};

export const generateSermonPodcast = async (theme: string, sermon: string): Promise<string> => {
    return callApi('generateSermonPodcast', [theme, sermon]);
};

export const getVerseExplanation = async (book: string, chapter: number, verseNumber: number, verseText: string): Promise<string> => {
    return callApi('getVerseExplanation', [book, chapter, verseNumber, verseText]);
};

export const getDailyDevotional = async (date: string, forceNew = false): Promise<Devotional> => {
    return callApi('getDailyDevotional', [date, forceNew]);
};

export const getLocationInfo = async (locationName: string): Promise<MapLocationInfo> => {
    return callApi('getLocationInfo', [locationName]);
};

export const generateChapterQuiz = async (bookName: string, chapter: number): Promise<QuizQuestion[]> => {
    return callApi('generateChapterQuiz', [bookName, chapter]);
};

export const searchVerses = async (query: string): Promise<FavoriteVerse[]> => {
    return callApi('searchVerses', [query]);
};

export const sendCharacterMessage = async (systemPrompt: string, history: ChatMessage[], newMessage: string): Promise<string> => {
    return callApi('sendCharacterMessage', [systemPrompt, history, newMessage]);
};

export const generateVerseImage = async (prompt: string): Promise<string> => {
    return callApi('generateVerseImage', [prompt]);
};

export const getVerseOfTheDay = async (date: string, forceNew = false): Promise<FavoriteVerse> => {
    return callApi('getVerseOfTheDay', [date, forceNew]);
};

export const generateBibleVideo = async (prompt: string): Promise<string> => {
    return callApi('generateBibleVideo', [prompt]);
};

export const narrateChapter = async (text: string): Promise<string> => {
    return callApi('narrateChapter', [text]);
};

export const getBookSummary = async (bookName: string): Promise<string> => {
    return callApi('getBookSummary', [bookName]);
};

export const getChapterSummary = async (bookName: string, chapter: number): Promise<string> => {
    return callApi('getChapterSummary', [bookName, chapter]);
};

export const getChapterCrossReferences = async (bookName: string, chapter: number): Promise<string> => {
    return callApi('getChapterCrossReferences', [bookName, chapter]);
};

export const regenerateExamples = async (book: string, chapter: number, verse: number, text: string, currentExamples: string): Promise<string> => {
    return callApi('regenerateExamples', [book, chapter, verse, text, currentExamples]);
};

export const getSermonThemes = async (book: string, chapter: number, verse: number, text: string): Promise<string> => {
    return callApi('getSermonThemes', [book, chapter, verse, text]);
};

export const developSermonTheme = async (book: string, chapter: number, verse: number, text: string, theme: string): Promise<string> => {
    return callApi('developSermonTheme', [book, chapter, verse, text, theme]);
};
