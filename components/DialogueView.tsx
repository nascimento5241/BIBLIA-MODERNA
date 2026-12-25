import React, { useState, useRef, useEffect } from 'react';
import { BIBLICAL_CHARACTERS } from '../constants';
import type { BiblicalCharacter, ChatMessage } from '../types';
import { sendCharacterMessage } from '../services/geminiService';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

const FALLBACK_AVATAR = 'https://images.unsplash.com/photo-1544731612-de7f96afe55f?auto=format&fit=crop&w=400&q=60';

export const DialogueView: React.FC = () => {
  const [selectedCharacter, setSelectedCharacter] = useState<BiblicalCharacter | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [offlineError, setOfflineError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const isOnline = useOnlineStatus();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleCharacterSelect = (character: BiblicalCharacter) => {
    setSelectedCharacter(character);
    setOfflineError(null);
    setMessages([
      {
        id: '1',
        role: 'character',
        content: character.greeting,
        timestamp: Date.now(),
      },
    ]);
  };

  const handleBack = () => {
    setSelectedCharacter(null);
    setMessages([]);
    setInput('');
    setOfflineError(null);
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !selectedCharacter || isLoading) return;

    if (!isOnline) {
      setOfflineError("Você precisa estar conectado à internet para conversar.");
      return;
    }

    setOfflineError(null);
    const trimmed = input.trim();
    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: trimmed,
      timestamp: Date.now(),
    };

    const historySnapshot = messages;
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const responseText = await sendCharacterMessage(
        selectedCharacter.systemPrompt,
        historySnapshot,
        trimmed
      );

      const characterResponse: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'character',
        content: responseText,
        timestamp: Date.now(),
      };

      setMessages((prev) => [...prev, characterResponse]);
    } catch {
      const errorMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'character',
        content: "Desculpe, tive um problema para responder agora. Podemos tentar de novo?",
        timestamp: Date.now(),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  if (selectedCharacter) {
    return (
      <div className="flex flex-col h-[calc(100vh-180px)] min-h-[450px] bg-white dark:bg-gray-800 rounded-2xl shadow-xl overflow-hidden border border-gray-200 dark:border-gray-700">
        <div className="bg-violet-600 p-4 flex items-center shadow-md z-10">
          <button onClick={handleBack} aria-label="Voltar para personagens" className="mr-3 p-2 rounded-full hover:bg-white/20 text-white transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <div className="relative w-12 h-12 rounded-full overflow-hidden border-2 border-white mr-3 shadow-md bg-violet-200">
            <img
              src={selectedCharacter.imageUrl}
              alt={selectedCharacter.name}
              className="w-full h-full object-cover"
              onError={(e) => { e.currentTarget.src = FALLBACK_AVATAR; }}
            />
          </div>
          <div>
            <h2 className="text-white font-bold text-lg leading-tight">{selectedCharacter.name}</h2>
            <p className="text-violet-200 text-xs font-semibold uppercase">{selectedCharacter.role}</p>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 bg-gray-50 dark:bg-gray-900 space-y-4">
          {messages.map((msg) => (
            <div key={msg.id} className={`flex items-end ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              {msg.role === 'character' && (
                <div className="w-10 h-10 rounded-full overflow-hidden flex-shrink-0 mr-2 border border-gray-200 dark:border-gray-600 bg-white">
                  <img
                    src={selectedCharacter.imageUrl}
                    alt=""
                    className="w-full h-full object-cover"
                    onError={(e) => { e.currentTarget.src = FALLBACK_AVATAR; }}
                  />
                </div>
              )}
              <div className={`max-w-[85%] md:max-w-[70%] p-4 rounded-2xl text-sm leading-relaxed shadow-sm whitespace-pre-wrap ${msg.role === 'user' ? 'bg-violet-600 text-white rounded-br-none' : 'bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-bl-none border border-gray-100 dark:border-gray-600'}`}>
                {msg.content}
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex justify-start items-end">
              <div className="w-10 h-10 rounded-full overflow-hidden flex-shrink-0 mr-2 bg-gray-200">
                <img
                  src={selectedCharacter.imageUrl}
                  alt=""
                  className="w-full h-full object-cover"
                  onError={(e) => { e.currentTarget.src = FALLBACK_AVATAR; }}
                />
              </div>
              <div className="bg-white dark:bg-gray-700 p-3 rounded-2xl rounded-bl-none border border-gray-200 dark:border-gray-600 shadow-sm flex items-center space-x-2">
                <div className="w-2 h-2 bg-violet-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-violet-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                <div className="w-2 h-2 bg-violet-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="p-4 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700">
          {offlineError && (
            <p className="text-xs font-semibold text-red-600 dark:text-red-400 mb-2">{offlineError}</p>
          )}
          <form onSubmit={handleSendMessage} className="flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Pergunte algo ao personagem..."
              className="flex-1 p-3 rounded-full border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-900 text-gray-800 dark:text-white outline-none focus:ring-2 focus:ring-violet-500 transition-all"
              disabled={isLoading}
            />
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              aria-label="Enviar mensagem"
              className="p-3 bg-violet-600 text-white rounded-full hover:bg-violet-700 shadow-lg disabled:opacity-50"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 transform rotate-90" viewBox="0 0 20 20" fill="currentColor">
                <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
              </svg>
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-1 tracking-tight">Diálogo Bíblico</h2>
        <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">Converse com heróis da fé de forma imersiva.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {BIBLICAL_CHARACTERS.map((character) => (
          <button
            key={character.id}
            onClick={() => handleCharacterSelect(character)}
            className="group relative bg-white dark:bg-gray-800 rounded-3xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden text-left flex flex-col h-full border border-gray-100 dark:border-gray-700 hover:border-violet-500"
          >
            <div className="h-56 overflow-hidden relative">
              <img
                src={character.imageUrl}
                alt={character.name}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                onError={(e) => { e.currentTarget.src = FALLBACK_AVATAR; }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent"></div>
              <div className="absolute bottom-4 left-4">
                <p className="text-xs font-black text-violet-300 uppercase tracking-widest">{character.role}</p>
                <h3 className="text-base font-bold text-white">{character.name}</h3>
              </div>
            </div>
            <div className="p-6 flex-1 flex flex-col">
              <p className="text-sm text-gray-700 dark:text-gray-200 leading-relaxed flex-1 font-medium">{character.description}</p>
              <div className="mt-4 flex items-center text-violet-600 dark:text-violet-400 font-black text-sm uppercase group-hover:underline">
                Iniciar Diálogo &rarr;
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};
