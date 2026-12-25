import React, { useState, useEffect, useRef, forwardRef, useImperativeHandle } from 'react';
import type { Verse } from '../types';
import { useLocalStorage } from '../hooks/useLocalStorage';
import {
  getVerseExplanation,
  getSermonThemes,
  developSermonTheme,
  generateSermonPodcast,
  getPentecostalOutline,
  generatePentecostalPodcast,
} from '../services/geminiService';
import { Spinner } from './Spinner';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { ShareImageModal } from './ShareImageModal';

interface VerseCardProps {
  bookName: string;
  chapter: number;
  verse: Verse;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  highlightQuery?: string;
  isFirstForOnboarding?: boolean;
  isSearchResult?: boolean;
  isReadingMode?: boolean;
}

interface ExplanationParts {
  explanation: string;
  meaning: string;
  application: string;
  examples: string;
  encouragement: string;
}

function decodeBase64ToBlob(base64: string, mimeType = 'audio/wav'): Blob {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return new Blob([bytes], { type: mimeType });
}

function renderInlineMarkdown(text: string): React.ReactNode[] {
  const tokens = text.split(/(\*\*.*?\*\*|\*[^*]+\*)/g);
  return tokens.map((token, idx) => {
    if (token.startsWith('**') && token.endsWith('**') && token.length > 4) {
      return (
        <strong key={idx} className="font-bold text-gray-900 dark:text-white">
          {token.slice(2, -2)}
        </strong>
      );
    }
    if (token.startsWith('*') && token.endsWith('*') && token.length > 2) {
      return (
        <em key={idx} className="italic text-gray-600 dark:text-gray-400">
          {token.slice(1, -1)}
        </em>
      );
    }
    return <React.Fragment key={idx}>{token}</React.Fragment>;
  });
}

const MarkdownRenderer: React.FC<{ content: string; listIcon?: string }> = ({ content, listIcon = '✨' }) => {
  if (!content) return null;

  const lines = content.split('\n');
  return (
    <div className="max-w-none animate-fade-in">
      {lines.map((line, index) => {
        const trimmedLine = line.trim();

        if (trimmedLine.startsWith('### ')) {
          return (
            <h4
              key={index}
              className="text-base font-bold mt-5 mb-2 text-violet-700 dark:text-violet-300 border-b pb-1 border-violet-100 dark:border-violet-800 uppercase tracking-tight"
            >
              {trimmedLine.substring(4)}
            </h4>
          );
        }
        if (trimmedLine.startsWith('## ')) {
          return (
            <h3
              key={index}
              className="text-lg font-bold mt-6 mb-3 text-violet-800 dark:text-white border-l-4 border-violet-500 pl-3"
            >
              {trimmedLine.substring(3)}
            </h3>
          );
        }
        if (trimmedLine.startsWith('- ')) {
          return (
            <div
              key={index}
              className="flex gap-3 mb-2.5 bg-white/60 dark:bg-black/20 p-3 rounded-xl border border-violet-100 dark:border-violet-800/50 shadow-sm transition-all hover:border-violet-300"
            >
              <span className="text-violet-500 font-bold text-base flex-shrink-0 mt-0.5">{listIcon}</span>
              <p className="text-gray-700 dark:text-gray-300 flex-1 leading-relaxed text-sm md:text-[15px]">
                {renderInlineMarkdown(trimmedLine.substring(2))}
              </p>
            </div>
          );
        }
        if (trimmedLine) {
          return (
            <p key={index} className="mb-3 text-gray-700 dark:text-gray-300 leading-relaxed text-sm md:text-[15px]">
              {renderInlineMarkdown(trimmedLine)}
            </p>
          );
        }
        return <div key={index} className="h-1"></div>;
      })}
    </div>
  );
};

const EditableSection: React.FC<{
  title: string;
  content: string;
  onSave: (newContent: string) => void;
  onReset: () => void;
  hasCustomContent: boolean;
  sectionId: string;
  listIcon?: string;
}> = ({ title, content, onSave, onReset, hasCustomContent, sectionId, listIcon }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(content);

  useEffect(() => {
    setEditText(content);
  }, [content]);

  const handleSave = () => {
    onSave(editText);
    setIsEditing(false);
  };

  return (
    <section aria-labelledby={`${sectionId}-title`} className="mb-5">
      <div className="flex justify-between items-center mb-2.5">
        <h4
          className="text-sm md:text-base font-extrabold text-violet-800 dark:text-violet-200 flex items-center gap-2.5 uppercase tracking-tight"
          id={`${sectionId}-title`}
        >
          <span className="w-1 h-5 bg-violet-500 rounded-full inline-block"></span>
          {title}
        </h4>
        {!isEditing && (
          <button
            type="button"
            onClick={() => setIsEditing(true)}
            title={`Editar ${title}`}
            className="text-[11px] font-bold text-violet-500 hover:text-violet-700 px-2.5 py-1 rounded-lg bg-violet-50 dark:bg-gray-800 border border-violet-100 dark:border-gray-700 transition-all"
          >
            EDITAR
          </button>
        )}
      </div>
      {isEditing ? (
        <div className="animate-fade-in">
          <textarea
            value={editText}
            onChange={(e) => setEditText(e.target.value)}
            rows={6}
            className="block w-full rounded-2xl border-2 border-violet-200 p-4 shadow-inner focus:ring-4 focus:ring-violet-500/10 focus:border-violet-500 dark:bg-gray-900 dark:text-gray-200 transition-all"
          />
          <div className="flex justify-end space-x-3 mt-3">
            {hasCustomContent && (
              <button
                onClick={() => {
                  onReset();
                  setIsEditing(false);
                }}
                className="px-4 py-2 text-sm font-bold text-red-500 hover:bg-red-50 rounded-xl transition-colors"
              >
                DESFAZER
              </button>
            )}
            <button
              onClick={() => setIsEditing(false)}
              className="px-4 py-2 text-sm font-bold text-gray-500 hover:bg-gray-100 rounded-xl transition-colors"
            >
              CANCELAR
            </button>
            <button
              onClick={handleSave}
              className="px-6 py-2 text-sm font-black bg-violet-600 text-white rounded-xl shadow-lg hover:bg-violet-700 active:scale-95 transition-all"
            >
              SALVAR
            </button>
          </div>
        </div>
      ) : (
        <MarkdownRenderer content={content} listIcon={listIcon} />
      )}
    </section>
  );
};

const Highlight: React.FC<{ text: string; highlight: string }> = ({ text, highlight }) => {
  if (!highlight || !highlight.trim()) return <span>{text}</span>;
  try {
    const escaped = highlight.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(${escaped})`, 'gi');
    const parts = text.split(regex);
    return (
      <span>
        {parts.map((part, i) =>
          i % 2 === 1 ? (
            <mark key={i} className="bg-fuchsia-200 dark:bg-fuchsia-600 rounded px-1">
              {part}
            </mark>
          ) : (
            <React.Fragment key={i}>{part}</React.Fragment>
          )
        )}
      </span>
    );
  } catch {
    return <span>{text}</span>;
  }
};

const parseExplanation = (fullText: string): ExplanationParts => {
  const parts: ExplanationParts = {
    explanation: '',
    meaning: '',
    application: '',
    examples: '',
    encouragement: '',
  };
  if (!fullText) return parts;

  const explRegex = /### O que está acontecendo aqui\?([\s\S]*?)(?=### O Significado Real|### Aplicação no Coração|### Exemplos na Vida Real|### Uma Palavra para Você|$)/i;
  const meanRegex = /### O Significado Real([\s\S]*?)(?=### Aplicação no Coração|### Exemplos na Vida Real|### Uma Palavra para Você|$)/i;
  const appRegex = /### Aplicação no Coração([\s\S]*?)(?=### Exemplos na Vida Real|### Uma Palavra para Você|$)/i;
  const exRegex = /### Exemplos na Vida Real([\s\S]*?)(?=### Uma Palavra para Você|$)/i;
  const encRegex = /### Uma Palavra para Você([\s\S]*?$)/i;

  parts.explanation = explRegex.exec(fullText)?.[1]?.trim() ?? '';
  parts.meaning = meanRegex.exec(fullText)?.[1]?.trim() ?? '';
  parts.application = appRegex.exec(fullText)?.[1]?.trim() ?? '';
  parts.examples = exRegex.exec(fullText)?.[1]?.trim() ?? '';
  parts.encouragement = encRegex.exec(fullText)?.[1]?.trim() ?? '';

  // Fallback if model deviated from headings
  if (!parts.explanation && !parts.meaning && !parts.application && !parts.examples && !parts.encouragement) {
    parts.explanation = fullText.trim();
  }

  return parts;
};

interface ParsedTheme {
  title: string;
  description: string;
}

function parseSermonThemes(raw: string): ParsedTheme[] {
  return raw
    .split('\n')
    .map(line => line.trim())
    .filter(line => line.startsWith('- ') || line.startsWith('* '))
    .map((line, index) => {
      const cleaned = line.replace(/^[-*]\s+/, '').trim();
      const colonIndex = cleaned.indexOf(':');
      if (colonIndex > -1) {
        const title = cleaned.slice(0, colonIndex).replace(/\*\*/g, '').trim() || `Tema ${index + 1}`;
        const description = cleaned.slice(colonIndex + 1).replace(/\*\*/g, '').trim();
        return { title, description };
      }
      return { title: cleaned.replace(/\*\*/g, '').trim() || `Tema ${index + 1}`, description: '' };
    });
}

export const VerseCard = forwardRef<HTMLDivElement, VerseCardProps>(
  (
    {
      bookName,
      chapter,
      verse,
      isFavorite,
      onToggleFavorite,
      highlightQuery = '',
      isFirstForOnboarding = false,
      isSearchResult = false,
      isReadingMode = false,
    },
    ref
  ) => {
    const isOnline = useOnlineStatus();
    const safeBookName = bookName.replace(/\s+/g, '-');
    const baseId = `verse-${safeBookName}-${chapter}-${verse.verse}`;
    const noteKey = `note-${baseId}`;
    const [savedNote, setSavedNote] = useLocalStorage<string>(noteKey, '');
    const [customExplanation, setCustomExplanation] = useLocalStorage<string | null>(`expl-${baseId}`, null);
    const [customMeaning, setCustomMeaning] = useLocalStorage<string | null>(`mean-${baseId}`, null);
    const [customApplication, setCustomApplication] = useLocalStorage<string | null>(`app-${baseId}`, null);
    const [customExamples, setCustomExamples] = useLocalStorage<string | null>(`ex-${baseId}`, null);

    const [editText, setEditText] = useState<string>(savedNote);
    const [noteSavedFeedback, setNoteSavedFeedback] = useState(false);

    const [aiExplanation, setAiExplanation] = useState<ExplanationParts | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [explanationError, setExplanationError] = useState<string | null>(null);
    const [showExplanation, setShowExplanation] = useState<boolean>(false);
    const [showNotes, setShowNotes] = useState<boolean>(!!savedNote);
    const [isImageModalOpen, setIsImageModalOpen] = useState(false);

    const [sermonThemes, setSermonThemes] = useState<string | null>(null);
    const [isLoadingSermon, setIsLoadingSermon] = useState(false);
    const [sermonError, setSermonError] = useState<string | null>(null);
    const [developedSermon, setDevelopedSermon] = useState<string | null>(null);
    const [isDevelopingSermon, setIsDevelopingSermon] = useState(false);
    const [activeThemeTitle, setActiveThemeTitle] = useState<string | null>(null);
    const [showSermon, setShowSermon] = useState(false);

    const [isGeneratingPodcast, setIsGeneratingPodcast] = useState(false);
    const [podcastAudioData, setPodcastAudioData] = useState<string | null>(null);
    const [podcastAudioError, setPodcastAudioError] = useState<string | null>(null);

    const [pentecostalOutline, setPentecostalOutline] = useState<string | null>(null);
    const [isLoadingPentecostal, setIsLoadingPentecostal] = useState(false);
    const [pentecostalError, setPentecostalError] = useState<string | null>(null);
    const [showPentecostal, setShowPentecostal] = useState(false);
    const [isGeneratingPentPodcast, setIsGeneratingPentPodcast] = useState(false);
    const [pentPodcastAudio, setPentPodcastAudio] = useState<string | null>(null);
    const [pentAudioError, setPentAudioError] = useState<string | null>(null);

    const [playingType, setPlayingType] = useState<'jovem' | 'gideoes' | null>(null);

    const audioRef = useRef<HTMLAudioElement | null>(null);
    const objectUrlRef = useRef<string | null>(null);
    const cardRef = useRef<HTMLDivElement>(null);
    const isMounted = useRef(true);

    useEffect(() => {
      setEditText(savedNote);
    }, [savedNote]);

    const stopAllAudio = () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
        audioRef.current = null;
      }
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
        objectUrlRef.current = null;
      }
      if (isMounted.current) {
        setPlayingType(null);
      }
    };

    useEffect(() => {
      isMounted.current = true;
      return () => {
        isMounted.current = false;
        stopAllAudio();
      };
    }, []);

    useImperativeHandle(ref, () => cardRef.current!, []);

    const handleSaveNote = () => {
      setSavedNote(editText);
      setNoteSavedFeedback(true);
      setTimeout(() => {
        if (isMounted.current) setNoteSavedFeedback(false);
      }, 2500);
    };

    const handleToggleExplanation = async () => {
      const nextShow = !showExplanation;
      setShowExplanation(nextShow);
      if (nextShow && !aiExplanation) {
        if (!isOnline) {
          setExplanationError("Conecte-se à internet para gerar a explicação.");
          return;
        }
        setIsLoading(true);
        setExplanationError(null);
        try {
          const result = await getVerseExplanation(bookName, chapter, verse.verse, verse.text);
          if (isMounted.current) setAiExplanation(parseExplanation(result));
        } catch (err: unknown) {
          if (isMounted.current) {
            setExplanationError(err instanceof Error ? err.message : "Erro ao carregar explicação.");
          }
        } finally {
          if (isMounted.current) setIsLoading(false);
        }
      }
    };

    const handleToggleSermon = async () => {
      const nextShow = !showSermon;
      setShowSermon(nextShow);
      if (nextShow && !sermonThemes) {
        if (!isOnline) {
          setSermonError("Conecte-se à internet para sugerir temas de pregação.");
          return;
        }
        setIsLoadingSermon(true);
        setSermonError(null);
        try {
          const themes = await getSermonThemes(bookName, chapter, verse.verse, verse.text);
          if (isMounted.current) setSermonThemes(themes);
        } catch (err: unknown) {
          if (isMounted.current) {
            setSermonError(err instanceof Error ? err.message : "Erro ao sugerir temas.");
          }
        } finally {
          if (isMounted.current) setIsLoadingSermon(false);
        }
      }
    };

    const handleTogglePentecostal = async () => {
      const nextShow = !showPentecostal;
      setShowPentecostal(nextShow);
      if (nextShow && !pentecostalOutline) {
        if (!isOnline) {
          setPentecostalError("Conecte-se à internet para gerar o esboço.");
          return;
        }
        setIsLoadingPentecostal(true);
        setPentecostalError(null);
        try {
          const result = await getPentecostalOutline(bookName, chapter, verse.verse, verse.text);
          if (isMounted.current) setPentecostalOutline(result);
        } catch (err: unknown) {
          if (isMounted.current) {
            setPentecostalError(err instanceof Error ? err.message : "Erro ao gerar esboço.");
          }
        } finally {
          if (isMounted.current) setIsLoadingPentecostal(false);
        }
      }
    };

    const handleDevelopTheme = async (theme: string) => {
      if (!isOnline) {
        setSermonError("Conecte-se à internet para desenvolver o esboço.");
        return;
      }
      setIsDevelopingSermon(true);
      setSermonError(null);
      setActiveThemeTitle(theme);
      setPodcastAudioData(null);
      setPodcastAudioError(null);
      try {
        const result = await developSermonTheme(bookName, chapter, verse.verse, verse.text, theme);
        if (isMounted.current) setDevelopedSermon(result);
      } catch (err: unknown) {
        if (isMounted.current) {
          setSermonError(err instanceof Error ? err.message : "Erro ao desenvolver esboço.");
        }
      } finally {
        if (isMounted.current) setIsDevelopingSermon(false);
      }
    };

    const handleGeneratePodcast = async (type: 'jovem' | 'gideoes') => {
      if (!isOnline) {
        if (type === 'jovem') setPodcastAudioError("Conecte-se à internet para gerar o áudio.");
        else setPentAudioError("Conecte-se à internet para gerar o áudio.");
        return;
      }
      stopAllAudio();

      if (type === 'jovem') {
        if (!developedSermon || !activeThemeTitle) return;
        setPodcastAudioError(null);
        setIsGeneratingPodcast(true);
        try {
          const audioData = await generateSermonPodcast(activeThemeTitle, developedSermon);
          if (isMounted.current) {
            if (audioData) setPodcastAudioData(audioData);
            else throw new Error("A API de áudio retornou um resultado vazio.");
          }
        } catch (err: unknown) {
          const msg = err instanceof Error ? err.message : "Tente novamente mais tarde.";
          if (isMounted.current) setPodcastAudioError(`Erro ao gerar áudio: ${msg}`);
        } finally {
          if (isMounted.current) setIsGeneratingPodcast(false);
        }
      } else {
        if (!pentecostalOutline) return;
        setPentAudioError(null);
        setIsGeneratingPentPodcast(true);
        try {
          const audioData = await generatePentecostalPodcast("Mensagem de Avivamento", pentecostalOutline);
          if (isMounted.current) {
            if (audioData) setPentPodcastAudio(audioData);
            else throw new Error("A API de áudio retornou um resultado vazio.");
          }
        } catch (err: unknown) {
          const msg = err instanceof Error ? err.message : "Tente novamente mais tarde.";
          if (isMounted.current) setPentAudioError(`Erro ao gerar áudio de avivamento: ${msg}`);
        } finally {
          if (isMounted.current) setIsGeneratingPentPodcast(false);
        }
      }
    };

    const handlePlayAudio = async (audioData: string | null, type: 'jovem' | 'gideoes') => {
      if (!audioData) return;
      if (playingType === type) {
        stopAllAudio();
        return;
      }

      stopAllAudio();
      try {
        const wavBlob = decodeBase64ToBlob(audioData, 'audio/wav');
        const url = URL.createObjectURL(wavBlob);
        objectUrlRef.current = url;

        const audio = new Audio(url);
        audioRef.current = audio;
        audio.onended = () => {
          stopAllAudio();
        };
        audio.onerror = () => {
          stopAllAudio();
          if (type === 'jovem') setPodcastAudioError("Erro ao reproduzir o áudio.");
          else setPentAudioError("Erro ao reproduzir o áudio.");
        };

        setPlayingType(type);
        await audio.play();
      } catch {
        stopAllAudio();
        if (type === 'jovem') setPodcastAudioError("Erro ao reproduzir o áudio.");
        else setPentAudioError("Erro ao reproduzir o áudio.");
      }
    };

    const handleDownload = (audioData: string | null, fileName: string, type: 'jovem' | 'gideoes') => {
      if (!audioData) return;
      try {
        const wavBlob = decodeBase64ToBlob(audioData, 'audio/wav');
        const url = URL.createObjectURL(wavBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${fileName}.wav`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      } catch {
        if (type === 'jovem') setPodcastAudioError("Erro ao baixar o áudio.");
        else setPentAudioError("Erro ao baixar o áudio.");
      }
    };

    if (isReadingMode) {
      return (
        <p ref={cardRef} className="inline relative">
          <sup className="font-bold text-xs text-violet-500 mr-0.5">{verse.verse}</sup>
          <Highlight text={verse.text} highlight={highlightQuery} />{' '}
        </p>
      );
    }

    const parsedThemes = sermonThemes ? parseSermonThemes(sermonThemes) : [];

    return (
      <article
        ref={cardRef}
        className={`p-4 md:p-6 rounded-2xl md:rounded-3xl bg-white dark:bg-gray-800 shadow-lg border border-gray-100 dark:border-gray-700 transition-all ${isSearchResult ? 'ring-4 ring-violet-500/20 border-violet-500/50' : ''}`}
      >
        <div className="flex justify-between items-start gap-4">
          <div className="flex-1">
            <div className="text-gray-800 dark:text-gray-200 leading-relaxed text-[15px] md:text-base font-normal">
              <span className="inline-flex items-center justify-center w-6 h-6 text-xs font-bold text-white bg-gradient-to-br from-violet-600 to-fuchsia-600 rounded-lg mr-2.5 shadow-sm align-middle tabular-nums">
                {verse.verse}
              </span>
              <Highlight text={verse.text} highlight={highlightQuery} />
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <button
              data-tour-id={isFirstForOnboarding ? 'favorite-button' : undefined}
              onClick={onToggleFavorite}
              aria-label="Favoritar versículo"
              className={`p-2 rounded-xl transition-all shadow-sm ${isFavorite ? 'text-amber-400 bg-amber-50 dark:bg-amber-900/30' : 'text-gray-300 bg-gray-50 dark:bg-gray-700/50 hover:text-amber-400'}`}
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill={isFavorite ? 'currentColor' : 'none'} stroke="currentColor">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
            </button>
            <button
              onClick={() => setIsImageModalOpen(true)}
              aria-label="Gerar imagem do versículo"
              className="p-2 rounded-xl text-gray-300 bg-gray-50 dark:bg-gray-700/50 hover:text-fuchsia-500 shadow-sm transition-all"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </button>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-2.5 border-t border-gray-100 dark:border-gray-700 pt-4">
          <button
            data-tour-id={isFirstForOnboarding ? 'explanation-button' : undefined}
            onClick={handleToggleExplanation}
            className={`flex items-center text-xs md:text-sm font-bold rounded-xl px-4 py-2 transition-all shadow-sm active:scale-95 ${showExplanation ? 'bg-violet-600 text-white' : 'bg-violet-50 text-violet-700 dark:bg-violet-900/30 dark:text-violet-300 hover:bg-violet-100'}`}
          >
            <span className="mr-1.5 text-base">{showExplanation ? '💡' : '💭'}</span> EXPLICAÇÃO
          </button>
          <button
            data-tour-id={isFirstForOnboarding ? 'notes-button' : undefined}
            onClick={() => setShowNotes(!showNotes)}
            className={`flex items-center text-xs md:text-sm font-bold rounded-xl px-4 py-2 transition-all shadow-sm active:scale-95 ${showNotes ? 'bg-fuchsia-600 text-white' : 'bg-fuchsia-50 text-fuchsia-700 dark:bg-fuchsia-900/30 dark:text-fuchsia-300 hover:bg-fuchsia-100'}`}
          >
            <span className="mr-1.5 text-base">📝</span> ANOTAÇÕES
          </button>
          <button
            onClick={handleToggleSermon}
            className={`flex items-center text-xs md:text-sm font-bold rounded-xl px-4 py-2 transition-all shadow-sm active:scale-95 ${showSermon ? 'bg-amber-600 text-white' : 'bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300 hover:bg-amber-100'}`}
          >
            <span className="mr-1.5 text-base">🎤</span> PREGAÇÃO
          </button>
          <button
            onClick={handleTogglePentecostal}
            className={`flex items-center text-xs md:text-sm font-bold rounded-xl px-4 py-2 transition-all shadow-sm active:scale-95 ${showPentecostal ? 'bg-orange-600 text-white shadow-orange-500/20' : 'bg-orange-50 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300 hover:bg-orange-100'}`}
          >
            <span className="mr-1.5 text-base">🔥</span> GIDEÕES
          </button>
        </div>

        {showExplanation && (
          <div className="mt-5 p-4 md:p-6 bg-violet-50/50 dark:bg-violet-900/10 rounded-2xl border border-violet-100 dark:border-violet-800 shadow-inner">
            {isLoading ? (
              <div className="py-8 text-center animate-pulse">
                <Spinner className="h-8 w-8 mx-auto text-violet-600 mb-3" />
                <p className="text-sm font-bold text-violet-800 dark:text-violet-300">Extraindo sabedoria profunda...</p>
              </div>
            ) : explanationError ? (
              <div className="p-4 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300 rounded-xl text-center text-sm font-semibold border border-red-200 dark:border-red-800">
                {explanationError}
              </div>
            ) : (
              aiExplanation && (
                <div className="space-y-6">
                  <EditableSection
                    title="O que está acontecendo aqui?"
                    content={customExplanation ?? aiExplanation.explanation}
                    onSave={setCustomExplanation}
                    onReset={() => setCustomExplanation(null)}
                    hasCustomContent={customExplanation !== null}
                    sectionId={`${baseId}-expl`}
                  />
                  {(customMeaning ?? aiExplanation.meaning) && (
                    <EditableSection
                      title="O Significado Real"
                      content={customMeaning ?? aiExplanation.meaning}
                      onSave={setCustomMeaning}
                      onReset={() => setCustomMeaning(null)}
                      hasCustomContent={customMeaning !== null}
                      sectionId={`${baseId}-mean`}
                    />
                  )}
                  {(customApplication ?? aiExplanation.application) && (
                    <EditableSection
                      title="Aplicação no Coração"
                      content={customApplication ?? aiExplanation.application}
                      onSave={setCustomApplication}
                      onReset={() => setCustomApplication(null)}
                      hasCustomContent={customApplication !== null}
                      sectionId={`${baseId}-app`}
                      listIcon="🎯"
                    />
                  )}
                  {(customExamples ?? aiExplanation.examples) && (
                    <EditableSection
                      title="Exemplos na Vida Real"
                      content={customExamples ?? aiExplanation.examples}
                      onSave={setCustomExamples}
                      onReset={() => setCustomExamples(null)}
                      hasCustomContent={customExamples !== null}
                      sectionId={`${baseId}-ex-content`}
                      listIcon="🌍"
                    />
                  )}

                  {aiExplanation.encouragement && (
                    <div className="bg-white dark:bg-gray-800 p-5 rounded-2xl border-l-4 border-fuchsia-400 shadow-md relative overflow-hidden ring-1 ring-fuchsia-100 dark:ring-fuchsia-900/30">
                      <h4 className="text-sm md:text-base font-extrabold text-fuchsia-600 dark:text-fuchsia-400 mb-3 uppercase tracking-wider flex items-center gap-2">
                        <span className="text-xl">💌</span> UMA PALAVRA PARA VOCÊ
                      </h4>
                      <div className="italic text-gray-800 dark:text-gray-200 text-sm md:text-base leading-relaxed">
                        <MarkdownRenderer content={aiExplanation.encouragement} />
                      </div>
                    </div>
                  )}
                </div>
              )
            )}
          </div>
        )}

        {showPentecostal && (
          <div className="mt-5 p-4 md:p-6 bg-gradient-to-br from-orange-50 via-white to-orange-50 dark:from-orange-950/20 dark:via-gray-900 dark:to-orange-950/20 rounded-2xl border-2 border-orange-200 dark:border-orange-800 shadow-lg relative overflow-hidden">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-5 relative z-10">
              <div>
                <h4 className="text-base md:text-lg font-bold text-orange-900 dark:text-orange-300 flex items-center gap-2">
                  <span className="p-2 bg-orange-600 text-white rounded-xl shadow text-lg">🔥</span>
                  ESBOÇO GIDEÕES
                </h4>
                <p className="text-orange-600 dark:text-orange-400 text-[11px] font-bold uppercase tracking-widest mt-1.5 bg-orange-100 dark:bg-orange-900/30 inline-block px-2.5 py-0.5 rounded-full">
                  Autoridade e Unção
                </p>
              </div>
              {pentecostalOutline && !pentPodcastAudio && !isGeneratingPentPodcast && (
                <button
                  onClick={() => handleGeneratePodcast('gideoes')}
                  className="w-full md:w-auto px-5 py-2.5 bg-orange-600 text-white text-xs md:text-sm font-bold rounded-xl hover:bg-orange-700 transition-all shadow-md flex items-center justify-center gap-2"
                >
                  <span className="text-base">📻</span> OUVIR RÁDIO CONGREGACIONAL
                </button>
              )}
            </div>

            {isLoadingPentecostal ? (
              <div className="py-10 flex flex-col items-center">
                <Spinner className="h-10 w-10 text-orange-600 mb-3" />
                <p className="font-bold text-orange-800 dark:text-orange-200 animate-pulse text-sm uppercase tracking-wider">
                  Preparando a revelação profética...
                </p>
              </div>
            ) : pentecostalError ? (
              <div className="p-4 bg-red-100 text-red-800 rounded-xl text-center text-sm font-semibold border border-red-200 relative z-10">
                {pentecostalError}
              </div>
            ) : (
              <div className="text-gray-800 dark:text-gray-100 leading-relaxed mb-5 relative z-10">
                <MarkdownRenderer content={pentecostalOutline || ''} listIcon="🛡️" />
              </div>
            )}

            {isGeneratingPentPodcast && (
              <div className="mt-5 text-center p-6 bg-white/60 dark:bg-black/40 rounded-2xl border-2 border-dashed border-orange-400 animate-pulse relative z-10">
                <Spinner className="h-8 w-8 text-orange-600 mx-auto mb-3" />
                <p className="font-bold text-orange-900 dark:text-orange-200 uppercase tracking-tight text-sm">
                  Gravando diálogo entre Elias e Sarah...
                </p>
                <p className="text-xs text-orange-600 mt-1 italic">
                  A revelação está sendo processada em áudio.
                </p>
              </div>
            )}

            {pentAudioError && (
              <div className="mt-4 p-4 bg-red-100 text-red-800 rounded-xl text-center text-sm font-bold border border-red-200 relative z-10">
                ⚠️ {pentAudioError}
              </div>
            )}

            {pentPodcastAudio && (
              <div className="mt-5 p-4 md:p-5 bg-gradient-to-r from-orange-900 to-red-900 text-white rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4 shadow-lg relative z-10">
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl bg-white text-orange-600 shadow ${playingType === 'gideoes' ? 'animate-bounce' : ''}`}>
                    📻
                  </div>
                  <div>
                    <p className="font-bold text-base leading-tight">Voz no Deserto</p>
                    <p className="text-orange-300 text-xs mt-1 uppercase font-bold tracking-wider flex items-center gap-2">
                      <span className="w-2 h-2 bg-green-500 rounded-full animate-ping"></span>
                      AO VIVO DO ESTÚDIO
                    </p>
                  </div>
                </div>
                <div className="flex gap-2 w-full sm:w-auto">
                  <button
                    onClick={() => handlePlayAudio(pentPodcastAudio, 'gideoes')}
                    className={`flex-1 sm:flex-none px-6 py-2.5 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 ${playingType === 'gideoes' ? 'bg-white text-orange-900' : 'bg-orange-500 text-white hover:bg-orange-400'}`}
                  >
                    {playingType === 'gideoes' ? 'PARAR' : 'OUVIR AGORA'}
                  </button>
                  <button
                    onClick={() => handleDownload(pentPodcastAudio, 'Gideoes_Revelacao', 'gideoes')}
                    title="Baixar áudio"
                    aria-label="Baixar áudio Gideões"
                    className="p-2.5 bg-orange-800/60 text-white rounded-xl hover:bg-black transition-colors"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {showSermon && (
          <div className="mt-5 p-4 md:p-6 bg-amber-50/50 dark:bg-amber-900/10 rounded-2xl border border-amber-100 dark:border-amber-800 shadow-inner">
            {sermonError && (
              <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300 rounded-xl text-center text-sm font-semibold border border-red-200 dark:border-red-800">
                {sermonError}
              </div>
            )}
            {isLoadingSermon ? (
              <div className="py-8 text-center animate-pulse">
                <Spinner className="h-8 w-8 mx-auto text-amber-600" />
                <p className="text-sm font-bold text-amber-800 dark:text-amber-300 mt-3">Sugerindo temas inspirados...</p>
              </div>
            ) : (
              parsedThemes.length > 0 &&
              !developedSermon && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-lg">🌟</span>
                    <h4 className="font-extrabold text-amber-800 dark:text-amber-200 uppercase tracking-wider text-xs md:text-sm">
                      Temas Recomendados:
                    </h4>
                  </div>
                  {parsedThemes.map((theme, index) => (
                    <div
                      key={index}
                      className="p-4 bg-white dark:bg-gray-900 rounded-xl border border-amber-100 dark:border-amber-900/40 hover:border-amber-400 transition-all shadow-sm group"
                    >
                      <h5 className="font-bold text-base text-amber-900 dark:text-amber-100 group-hover:text-violet-600 transition-colors">
                        {theme.title}
                      </h5>
                      {theme.description && (
                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1 leading-relaxed">{theme.description}</p>
                      )}
                      <button
                        onClick={() => handleDevelopTheme(theme.title)}
                        disabled={isDevelopingSermon}
                        className="mt-3 w-full md:w-auto px-5 py-2 text-xs md:text-sm font-bold bg-amber-600 text-white rounded-xl shadow hover:bg-amber-700 active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-60"
                      >
                        {isDevelopingSermon && activeThemeTitle === theme.title ? (
                          <Spinner className="h-4 w-4 text-white" />
                        ) : (
                          '📜 DESENVOLVER ESBOÇO COMPLETO'
                        )}
                      </button>
                    </div>
                  ))}
                </div>
              )
            )}
            {developedSermon && (
              <div className="animate-fade-in">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3 mb-4">
                  <div>
                    <p className="text-xs font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider mb-0.5">
                      Esboço Detalhado
                    </p>
                    <h4 className="text-base md:text-lg font-bold text-gray-900 dark:text-white leading-tight">
                      {activeThemeTitle}
                    </h4>
                  </div>
                  <button
                    onClick={() => {
                      setDevelopedSermon(null);
                      setPodcastAudioData(null);
                      setPodcastAudioError(null);
                      stopAllAudio();
                    }}
                    className="px-4 py-2 bg-white dark:bg-gray-800 border border-amber-200 dark:border-amber-700 rounded-xl text-xs font-bold text-amber-600 dark:text-amber-400 hover:bg-amber-50 transition-all flex items-center gap-1.5"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
                    OUTRO TEMA
                  </button>
                </div>

                <div className="p-4 md:p-6 bg-white dark:bg-gray-950 rounded-2xl border border-amber-200 dark:border-violet-900/50 shadow-md max-h-[600px] overflow-y-auto custom-scrollbar">
                  <MarkdownRenderer content={developedSermon} listIcon="💡" />
                </div>

                <div className="mt-5">
                  {!podcastAudioData && !isGeneratingPodcast && (
                    <button
                      onClick={() => handleGeneratePodcast('jovem')}
                      className="w-full py-3.5 bg-gradient-to-r from-fuchsia-600 via-violet-600 to-indigo-600 text-white font-bold rounded-xl shadow-lg hover:opacity-95 active:scale-95 transition-all flex items-center justify-center gap-2.5 text-sm md:text-base"
                    >
                      <span className="text-xl">🎧</span> PODCAST JOVEM (LEO & BIA)
                    </button>
                  )}
                  {isGeneratingPodcast && (
                    <div className="text-center py-6 bg-fuchsia-50 dark:bg-fuchsia-900/10 rounded-2xl border-2 border-dashed border-fuchsia-300">
                      <Spinner className="h-8 w-8 text-fuchsia-600 mx-auto mb-3" />
                      <p className="font-bold text-fuchsia-800 dark:text-fuchsia-200 uppercase tracking-tight text-sm">
                        Leo e Bia estão no estúdio gravando para você...
                      </p>
                      <p className="text-xs text-fuchsia-500 mt-1">
                        Isso pode levar alguns segundos para conversas completas.
                      </p>
                    </div>
                  )}
                  {podcastAudioData && (
                    <div className="w-full p-4 md:p-5 bg-gray-900 dark:bg-black text-white rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4 shadow-lg border border-gray-700 relative overflow-hidden">
                      <div className="flex items-center gap-4 relative z-10">
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center text-2xl bg-gradient-to-tr from-fuchsia-500 to-violet-600 shadow ${playingType === 'jovem' ? 'animate-pulse scale-105' : ''}`}>
                          🎧
                        </div>
                        <div>
                          <p className="font-bold text-base">Podcast Leo & Bia</p>
                          <p className="text-xs text-gray-400 uppercase tracking-wider font-semibold">
                            Conversa Completa e Prática
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 w-full sm:w-auto relative z-10">
                        <button
                          onClick={() => handlePlayAudio(podcastAudioData, 'jovem')}
                          className={`flex-1 sm:flex-none px-6 py-2.5 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 ${playingType === 'jovem' ? 'bg-red-500 text-white' : 'bg-white text-black hover:bg-gray-200'}`}
                        >
                          {playingType === 'jovem' ? 'PARAR' : 'OUVIR'}
                        </button>
                        <button
                          onClick={() => handleDownload(podcastAudioData, 'Podcast_Leo_Bia', 'jovem')}
                          title="Baixar"
                          aria-label="Baixar Podcast Leo e Bia"
                          className="p-2.5 bg-violet-600 text-white rounded-xl hover:bg-violet-700 transition-colors"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                        </button>
                      </div>
                    </div>
                  )}

                  {podcastAudioError && !podcastAudioData && (
                    <div className="mt-4 p-4 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-300 rounded-xl text-center text-sm font-bold border border-red-200 dark:border-red-800">
                      ⚠️ {podcastAudioError}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {showNotes && (
          <div className="mt-5 p-4 md:p-6 bg-fuchsia-50/50 dark:bg-fuchsia-900/10 rounded-2xl border border-fuchsia-100 dark:border-fuchsia-800 shadow-inner">
            <textarea
              value={editText}
              onChange={(e) => setEditText(e.target.value)}
              rows={4}
              className="w-full rounded-xl border border-gray-200 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200 p-4 text-sm md:text-base shadow-inner focus:ring-2 focus:ring-fuchsia-500/30 focus:border-fuchsia-500 outline-none transition-all"
              placeholder="O que o Espírito Santo ministrou ao seu coração através desta palavra?"
            />
            <div className="flex items-center justify-end gap-3 mt-3">
              {noteSavedFeedback && (
                <span className="text-xs font-bold text-green-600 dark:text-green-400">
                  Anotação salva!
                </span>
              )}
              <button
                onClick={handleSaveNote}
                className="px-6 py-2.5 bg-fuchsia-600 text-white text-sm font-bold rounded-xl shadow hover:bg-fuchsia-700 transition-all active:scale-95"
              >
                SALVAR MINHA ANOTAÇÃO
              </button>
            </div>
          </div>
        )}
        <ShareImageModal
          isOpen={isImageModalOpen}
          onClose={() => setIsImageModalOpen(false)}
          verseText={verse.text}
          reference={`${bookName} ${chapter}:${verse.verse}`}
        />
      </article>
    );
  }
);
