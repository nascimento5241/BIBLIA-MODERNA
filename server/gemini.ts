import { GoogleGenAI } from "@google/genai";
import type { Verse, FavoriteVerse, Devotional, QuizQuestion, MapLocationInfo, ChatMessage } from '../types';

// Shared server-side Gemini client
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

// Dedicated v1beta client for Gemini 3.8 TTS models
const audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: "v1beta",
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const TEXT_MODEL = "gemini-3.5-flash-lite";
const TTS_SINGLE_MODEL = "gemini-3.8-flash-lite-tts";
const TTS_PODCAST_MODEL = "gemini-3.8-flash-tts";

async function withRetry<T>(fn: () => Promise<T>, maxRetries = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (err: unknown) {
      lastError = err;
      const msg = err instanceof Error ? err.message : String(err);
      const isTransient =
        msg.includes("503") ||
        msg.includes("UNAVAILABLE") ||
        msg.includes("high demand");

      if (!isTransient || attempt === maxRetries) {
        throw err;
      }
      const delayMs = 800 * Math.pow(2, attempt);
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
  throw lastError;
}

function parseJsonResponse<T>(rawText: string | undefined, fallbackLabel: string): T {
  const cleaned = (rawText ?? "")
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  if (!cleaned) {
    throw new Error(`Resposta vazia ao gerar ${fallbackLabel}.`);
  }

  try {
    return JSON.parse(cleaned) as T;
  } catch {
    throw new Error(`Resposta inválida ao gerar ${fallbackLabel}. Tente novamente.`);
  }
}

function isSafeHttpUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

interface DialogueTurn {
  speaker: string;
  text: string;
}

function parseScriptTurns(script: string, speakerA: string, speakerB: string): DialogueTurn[] {
  const turns: DialogueTurn[] = [];
  const regex = new RegExp(`^(${speakerA}|${speakerB})\\s*:\\s*(.+)$`, "i");

  for (const rawLine of script.split('\n')) {
    const line = rawLine.trim();
    if (!line) continue;
    const match = line.match(regex);
    if (match) {
      const speaker = match[1].toLowerCase() === speakerA.toLowerCase() ? speakerA : speakerB;
      const text = match[2].trim();
      if (text) {
        turns.push({ speaker, text });
      }
    } else if (turns.length > 0) {
      turns[turns.length - 1].text += ` ${line}`;
    }
  }

  return turns;
}

const generateScriptForPodcast = async (theme: string, content: string, type: 'jovem' | 'gideoes'): Promise<string> => {
  const isJovem = type === 'jovem';

  const prompt = isJovem
    ? `Crie um roteiro de podcast envolvente (aprox. 2 minutos) entre Leo e Bia sobre "${theme}".
Baseie-se nisto: ${content.substring(0, 1500)}.
Leo é um jovem descontraído e animado. Bia é uma jovem sábia e profunda.
Use apenas os nomes "Leo" e "Bia" sem acentos.
Formato EXATO (uma fala por linha):
Leo: [fala]
Bia: [fala]
(Mínimo de 10 trocas de falas para cobrir bem o tema.)`
    : `Crie um roteiro de rádio congregacional edificante (aprox. 2 minutos) entre Elias e Sarah sobre "${theme}".
Baseie-se nisto: ${content.substring(0, 1500)}.
Elias é um Pastor. Sarah é uma Missionária.
Formato EXATO (uma fala por linha):
Elias: [fala]
Sarah: [fala]
(Mínimo de 8 trocas de falas.)`;

  const interaction = await withRetry(() =>
    ai.interactions.create({
      model: TEXT_MODEL,
      input: prompt,
      store: false,
    })
  );
  return interaction.output_text ?? "";
};

async function synthesizePodcast(
  script: string,
  speakerA: { name: string; voice: string; style: string },
  speakerB: { name: string; voice: string; style: string }
): Promise<string> {
  const turns = parseScriptTurns(script, speakerA.name, speakerB.name);
  if (turns.length === 0) {
    throw new Error("Não foi possível estruturar o roteiro do áudio. Tente novamente.");
  }

  const inputBlocks = turns.map((turn) => ({
    type: "text" as const,
    text: `${turn.speaker}: ${turn.text}`,
    annotations: [
      {
        type: "speech_metadata" as const,
        speaker: turn.speaker,
        style: turn.speaker === speakerA.name ? speakerA.style : speakerB.style,
      },
    ],
  }));

  const interaction = await withRetry(() =>
    audioAi.interactions.create({
      model: TTS_PODCAST_MODEL,
      input: inputBlocks,
      response_format: { type: "audio" },
      generation_config: {
        speech_config: {
          speakers: [
            { speaker: speakerA.name, voice: speakerA.voice },
            { speaker: speakerB.name, voice: speakerB.voice },
          ],
        },
      },
      store: false,
    })
  );

  const audioData = interaction.output_audio?.data;
  if (!audioData) {
    throw new Error("A geração de áudio retornou vazia. Tente novamente.");
  }
  return audioData;
}

export const getChapterVerses = async (bookName: string, chapter: number): Promise<Verse[]> => {
  const interaction = await withRetry(() =>
    ai.interactions.create({
      model: TEXT_MODEL,
      input: `Retorne o texto bíblico completo para ${bookName} ${chapter} na tradução Almeida Corrigida Fiel (ACF) em português. Retorne um array JSON de objetos com "verse" (número inteiro) e "text" (texto do versículo).`,
      store: false,
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: {
          type: "array",
          items: {
            type: "object",
            properties: {
              verse: { type: "integer" },
              text: { type: "string" },
            },
            required: ["verse", "text"],
          },
        },
      },
    })
  );
  return parseJsonResponse<Verse[]>(interaction.output_text, "versículos do capítulo");
};

export const getPentecostalOutline = async (book: string, chapter: number, verse: number, text: string): Promise<string> => {
  const interaction = await withRetry(() =>
    ai.interactions.create({
      model: TEXT_MODEL,
      input: `Crie um esboço de pregação PENTECOSTAL PROFUNDO para o versículo ${book} ${chapter}:${verse} - "${text}". Use títulos fortes em Markdown (###), 3 tópicos aliterados com listas (- ) e emojis 🔥.`,
      store: false,
    })
  );
  return interaction.output_text ?? "";
};

export const generatePentecostalPodcast = async (theme: string, outline: string): Promise<string> => {
  const script = await generateScriptForPodcast(theme, outline, 'gideoes');
  return synthesizePodcast(
    script,
    { name: "Elias", voice: "Charon", style: "Pastor experiente, voz firme e inspiradora em português brasileiro" },
    { name: "Sarah", voice: "Kore", style: "Missionária acolhedora, expressiva e cheia de fé em português brasileiro" }
  );
};

export const generateSermonPodcast = async (theme: string, sermon: string): Promise<string> => {
  const script = await generateScriptForPodcast(theme, sermon, 'jovem');
  return synthesizePodcast(
    script,
    { name: "Leo", voice: "Zephyr", style: "Apresentador jovem, descontraído e animado em português brasileiro" },
    { name: "Bia", voice: "Kore", style: "Co-apresentadora jovem, sábia, clara e envolvente em português brasileiro" }
  );
};

export const getVerseExplanation = async (book: string, chapter: number, verseNumber: number, verseText: string): Promise<string> => {
  const prompt = `
Explique o versículo ${book} ${chapter}:${verseNumber} - "${verseText}" de forma ROBUSTA, PROFUNDA e extremamente SIMPLES.
Você deve falar como um mentor jovem e sábio. NÃO use palavras técnicas, hebraicas ou gregas complicadas. Use o vocabulário do dia a dia, mas com autoridade espiritual.

Siga RIGOROSAMENTE esta estrutura:

### O que está acontecendo aqui?
(Conte a história por trás desse versículo. Explique de onde ele veio e por que foi escrito de uma forma que qualquer pessoa de 15 anos entenda perfeitamente. Mínimo de 2 parágrafos detalhados.)

### O Significado Real
(Explique a "verdade central" por trás das palavras. O que Deus realmente quis dizer com isso? Vá fundo no ensino espiritual de forma clara.)

### Aplicação no Coração
(Liste EXATAMENTE 4 pontos de como isso muda o nosso jeito de sentir, pensar e reagir. Cada ponto deve ser direto e poderoso. Use "-" no início.)

### Exemplos na Vida Real
(Forneça EXATAMENTE 4 exemplos modernos e BASTANTE DETALHADOS.
REGRAS CRÍTICAS:
1. NÃO use exemplos de redes sociais/internet.
2. NÃO use exemplos de escola ou família.
3. FOQUE EM: Ética no trabalho, gestão de dinheiro, como lidar com a ansiedade sozinho, integridade no lazer ou convivência na cidade.)

### Uma Palavra para Você
(Uma mensagem final inspiradora e encorajadora para fechar com fé.)
`;
  const interaction = await withRetry(() =>
    ai.interactions.create({
      model: TEXT_MODEL,
      input: prompt,
      store: false,
    })
  );
  return interaction.output_text ?? "";
};

export const getDailyDevotional = async (date: string, forceNew = false): Promise<Devotional> => {
  const prompt = forceNew
    ? `Crie um novo devocional cristão inédito e inspirador para jovens (referência do dia ${date}). Use uma passagem diferente e encorajadora.`
    : `Crie um devocional cristão inspirador para jovens para o dia ${date}.`;

  const interaction = await withRetry(() =>
    ai.interactions.create({
      model: TEXT_MODEL,
      input: prompt,
      store: false,
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: {
          type: "object",
          properties: {
            title: { type: "string" },
            reference: { type: "string" },
            verseText: { type: "string" },
            reflection: { type: "string" },
            prayer: { type: "string" },
          },
          required: ["title", "reference", "verseText", "reflection", "prayer"],
        },
      },
    })
  );
  return parseJsonResponse<Devotional>(interaction.output_text, "devocional diário");
};

export const getLocationInfo = async (locationName: string): Promise<MapLocationInfo> => {
  const interaction = await withRetry(() =>
    ai.interactions.create({
      model: TEXT_MODEL,
      input: `Explique de forma clara e envolvente a importância bíblica, histórica e geográfica de ${locationName}.`,
      tools: [{ type: "google_maps" }],
      store: false,
    })
  );

  const sourcesByUrl = new Map<string, { title: string; uri: string }>();

  for (const step of interaction.steps ?? []) {
    if (step.type === "google_maps_result") {
      for (const res of step.result ?? []) {
        for (const place of res.places ?? []) {
          if (place.url && isSafeHttpUrl(place.url) && !sourcesByUrl.has(place.url)) {
            sourcesByUrl.set(place.url, {
              title: place.name || locationName,
              uri: place.url,
            });
          }
        }
      }
    } else if (step.type === "model_output") {
      for (const block of step.content ?? []) {
        if (block.type === "text") {
          for (const ann of block.annotations ?? []) {
            if (ann.type === "place_citation" && ann.url && isSafeHttpUrl(ann.url) && !sourcesByUrl.has(ann.url)) {
              sourcesByUrl.set(ann.url, {
                title: ann.name || locationName,
                uri: ann.url,
              });
            } else if (ann.type === "url_citation" && ann.url && isSafeHttpUrl(ann.url) && !sourcesByUrl.has(ann.url)) {
              sourcesByUrl.set(ann.url, {
                title: ann.title || "Mapa",
                uri: ann.url,
              });
            }
          }
        }
      }
    }
  }

  const sources = Array.from(sourcesByUrl.values());
  return {
    name: locationName,
    description: interaction.output_text ?? "",
    mapUrl: sources[0]?.uri || "",
    sources,
  };
};

export const generateChapterQuiz = async (bookName: string, chapter: number): Promise<QuizQuestion[]> => {
  const interaction = await withRetry(() =>
    ai.interactions.create({
      model: TEXT_MODEL,
      input: `Crie 3 perguntas de múltipla escolha (com 4 alternativas cada) em português sobre o capítulo bíblico ${bookName} ${chapter}. Garanta que correctAnswerIndex esteja entre 0 e 3.`,
      store: false,
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: {
          type: "array",
          items: {
            type: "object",
            properties: {
              question: { type: "string" },
              options: { type: "array", items: { type: "string" } },
              correctAnswerIndex: { type: "integer" },
              explanation: { type: "string" },
            },
            required: ["question", "options", "correctAnswerIndex", "explanation"],
          },
        },
      },
    })
  );
  return parseJsonResponse<QuizQuestion[]>(interaction.output_text, "quiz do capítulo");
};

export const searchVerses = async (query: string): Promise<FavoriteVerse[]> => {
  const interaction = await withRetry(() =>
    ai.interactions.create({
      model: TEXT_MODEL,
      input: `Busque até 6 versículos bíblicos (tradução Almeida em português) mais relevantes para o tema ou trecho: "${query}".`,
      store: false,
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: {
          type: "array",
          items: {
            type: "object",
            properties: {
              bookName: { type: "string" },
              chapter: { type: "integer" },
              verse: { type: "integer" },
              text: { type: "string" },
            },
            required: ["bookName", "chapter", "verse", "text"],
          },
        },
      },
    })
  );
  return parseJsonResponse<FavoriteVerse[]>(interaction.output_text, "busca de versículos");
};

export const sendCharacterMessage = async (systemPrompt: string, history: ChatMessage[], newMessage: string): Promise<string> => {
  let transcript = "";
  for (const msg of history) {
    const label = msg.role === 'user' ? 'Usuário' : 'Personagem';
    transcript += `${label}: ${msg.content}\n`;
  }
  transcript += `Usuário: ${newMessage}\nPersonagem:`;

  const interaction = await withRetry(() =>
    ai.interactions.create({
      model: TEXT_MODEL,
      system_instruction: systemPrompt,
      input: transcript,
      store: false,
    })
  );
  return interaction.output_text ?? "";
};

export const generateVerseImage = async (prompt: string): Promise<string> => {
  const response = await ai.models.generateImages({
    model: 'imagen-3.0-generate-002',
    prompt: prompt,
    config: { numberOfImages: 1, outputMimeType: 'image/jpeg', aspectRatio: '1:1' },
  });
  const imageBytes = response.generatedImages?.[0]?.image?.imageBytes || '';
  if (!imageBytes) {
    throw new Error("A geração de imagem não retornou dados.");
  }
  return imageBytes;
};

export const getVerseOfTheDay = async (date: string, forceNew = false): Promise<FavoriteVerse> => {
  const prompt = forceNew
    ? `Gere um novo versículo do dia encorajador e diferente (tradução Almeida em português) para inspirar um jovem hoje (${date}).`
    : `Gere um versículo do dia encorajador (tradução Almeida em português) para o dia ${date}.`;

  const interaction = await withRetry(() =>
    ai.interactions.create({
      model: TEXT_MODEL,
      input: prompt,
      store: false,
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: {
          type: "object",
          properties: {
            bookName: { type: "string" },
            chapter: { type: "integer" },
            verse: { type: "integer" },
            text: { type: "string" },
          },
          required: ["bookName", "chapter", "verse", "text"],
        },
      },
    })
  );
  return parseJsonResponse<FavoriteVerse>(interaction.output_text, "versículo do dia");
};

export const generateBibleVideo = async (prompt: string): Promise<string> => {
  let operation = await ai.models.generateVideos({
    model: 'veo-3.1-lite-generate-preview',
    prompt: `Estilo cinematográfico, alta qualidade, cena bíblica: ${prompt}`,
    config: {
      numberOfVideos: 1,
      resolution: '720p',
      aspectRatio: '9:16',
    },
  });

  const maxAttempts = 30;
  let attempts = 0;
  while (!operation.done) {
    if (++attempts > maxAttempts) {
      throw new Error("Tempo limite excedido ao gerar o vídeo. Tente novamente.");
    }
    await new Promise(resolve => setTimeout(resolve, 10000));
    operation = await ai.operations.getVideosOperation({ operation });
  }

  const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
  if (!downloadLink) {
    throw new Error("Falha ao gerar vídeo.");
  }

  const parsedUri = new URL(downloadLink);
  if (
    parsedUri.protocol !== "https:" ||
    parsedUri.hostname !== "generativelanguage.googleapis.com"
  ) {
    throw new Error("Origem de vídeo inesperada.");
  }

  const response = await fetch(parsedUri, {
    headers: { "x-goog-api-key": process.env.GEMINI_API_KEY ?? "" },
  });
  if (!response.ok) {
    throw new Error(`Falha ao baixar o vídeo (HTTP ${response.status}).`);
  }
  const arrayBuffer = await response.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  return `data:video/mp4;base64,${buffer.toString('base64')}`;
};

export const narrateChapter = async (text: string): Promise<string> => {
  const safeText = text.trim().slice(0, 12000);
  const interaction = await withRetry(() =>
    audioAi.interactions.create({
      model: TTS_SINGLE_MODEL,
      input: [
        {
          type: "text",
          text: safeText,
          annotations: [
            {
              type: "speech_metadata",
              style: "Leitura bíblica solene, calma, clara e inspiradora em português brasileiro",
            },
          ],
        },
      ],
      response_format: { type: "audio" },
      generation_config: {
        speech_config: [
          {
            language: "pt-BR",
            voice: "Charon",
          },
        ],
      },
      store: false,
    })
  );

  const base64Audio = interaction.output_audio?.data;
  if (!base64Audio) {
    throw new Error("Falha na narração do capítulo.");
  }
  return base64Audio;
};

export const getBookSummary = async (bookName: string): Promise<string> => {
  const interaction = await withRetry(() =>
    ai.interactions.create({
      model: TEXT_MODEL,
      input: `Forneça um resumo geral do livro de ${bookName} da Bíblia em português, incluindo autor, propósito e temas principais.`,
      store: false,
    })
  );
  return interaction.output_text ?? "";
};

export const getChapterSummary = async (bookName: string, chapter: number): Promise<string> => {
  const interaction = await withRetry(() =>
    ai.interactions.create({
      model: TEXT_MODEL,
      input: `Faça um resumo curto e inspirador do capítulo ${bookName} ${chapter} da Bíblia em português.`,
      store: false,
    })
  );
  return interaction.output_text ?? "";
};

export const getChapterCrossReferences = async (bookName: string, chapter: number): Promise<string> => {
  const interaction = await withRetry(() =>
    ai.interactions.create({
      model: TEXT_MODEL,
      input: `Liste as principais referências cruzadas para ${bookName} ${chapter}. Use EXATAMENTE o formato:
- **Referência** - Explicação breve.
*** - **Referência Mais Importante** - Explicação breve.`,
      store: false,
    })
  );
  return interaction.output_text ?? "";
};

export const regenerateExamples = async (book: string, chapter: number, verse: number, text: string, currentExamples: string): Promise<string> => {
  const interaction = await withRetry(() =>
    ai.interactions.create({
      model: TEXT_MODEL,
      input: `Com base no versículo ${book} ${chapter}:${verse} - "${text}", gere 3 novos exemplos práticos e modernos de como aplicar este ensino hoje. Diferentes destes: ${currentExamples}`,
      store: false,
    })
  );
  return interaction.output_text ?? "";
};

export const getSermonThemes = async (book: string, chapter: number, verse: number, text: string): Promise<string> => {
  const prompt = `
Com base no versículo ${book} ${chapter}:${verse} - "${text}", sugira EXATAMENTE 4 temas de pregação ou estudo bíblico.
Os temas devem ser variados (ex: encorajamento, missões, família, santidade).

Para cada tema, use EXATAMENTE este formato de lista:
- **TÍTULO DO TEMA**: Uma breve descrição de uma frase explicando a abordagem.

Não adicione introduções ou conclusões, apenas a lista com os 4 temas.
`;
  const interaction = await withRetry(() =>
    ai.interactions.create({
      model: TEXT_MODEL,
      input: prompt,
      store: false,
    })
  );
  return interaction.output_text ?? "";
};

export const developSermonTheme = async (book: string, chapter: number, verse: number, text: string, theme: string): Promise<string> => {
  const prompt = `
Você é um mestre em homilética. Desenvolva um esboço de pregação EXTREMAMENTE ORGANIZADO para o tema: "${theme}".
Baseie-se no versículo: ${book} ${chapter}:${verse} - "${text}".

Siga RIGOROSAMENTE esta estrutura Markdown:

### INTRODUÇÃO
(Um parágrafo forte e cativante conectando o tema ao mundo real hoje)

### 1. PRIMEIRO PONTO: [TÍTULO DO PONTO]
- **O que a Bíblia diz:** (Explicação profunda do texto)
- **Como viver isso hoje:** (Aplicação prática para a vida moderna)

### 2. SEGUNDO PONTO: [TÍTULO DO PONTO]
- **O que a Bíblia diz:** (Explicação profunda do texto)
- **Como viver isso hoje:** (Aplicação prática para a vida moderna)

### 3. TERCEIRO PONTO: [TÍTULO DO PONTO]
- **O que a Bíblia diz:** (Explicação profunda do texto)
- **Como viver isso hoje:** (Aplicação prática para a vida moderna)

### CONCLUSÃO E APELO
(Uma mensagem final de impacto e um convite prático à mudança)

Use negrito para destacar palavras importantes.
`;
  const interaction = await withRetry(() =>
    ai.interactions.create({
      model: TEXT_MODEL,
      input: prompt,
      store: false,
    })
  );
  return interaction.output_text ?? "";
};
