import express, { type Request, type Response, type NextFunction } from "express";
import path from "path";
import * as gemini from "./server/gemini";
import type { ChatMessage } from "./types";

const MAX_SHORT_STR = 300;
const MAX_MED_STR = 4_000;
const MAX_LONG_STR = 30_000;

function asString(value: unknown, label: string, maxLen = MAX_MED_STR, allowEmpty = false): string {
  if (typeof value !== "string") {
    throw new HttpError(400, `Parâmetro inválido: ${label}.`);
  }
  const trimmed = value.trim();
  if (!allowEmpty && trimmed.length === 0) {
    throw new HttpError(400, `Parâmetro obrigatório vazio: ${label}.`);
  }
  if (value.length > maxLen) {
    throw new HttpError(400, `Parâmetro muito longo: ${label}.`);
  }
  return value;
}

function asPositiveInt(value: unknown, label: string, max = 1000): number {
  const num = Number(value);
  if (!Number.isInteger(num) || num < 1 || num > max) {
    throw new HttpError(400, `Número inválido: ${label}.`);
  }
  return num;
}

function asChatHistory(value: unknown): ChatMessage[] {
  if (!Array.isArray(value)) return [];
  return value
    .slice(-30)
    .filter((item): item is ChatMessage => {
      if (!item || typeof item !== "object") return false;
      const msg = item as Record<string, unknown>;
      return (
        (msg.role === "user" || msg.role === "character") &&
        typeof msg.content === "string"
      );
    })
    .map((msg) => ({
      id: typeof msg.id === "string" ? msg.id : "",
      role: msg.role,
      content: msg.content.slice(0, MAX_MED_STR),
      timestamp: typeof msg.timestamp === "number" ? msg.timestamp : 0,
    }));
}

class HttpError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

type ActionHandler = (args: unknown[]) => Promise<unknown>;

// Explicit allowlist of permitted Gemini actions with typed argument validation.
const ACTION_HANDLERS: Record<string, ActionHandler> = {
  getChapterVerses: (args) =>
    gemini.getChapterVerses(
      asString(args[0], "livro", MAX_SHORT_STR),
      asPositiveInt(args[1], "capítulo", 200)
    ),
  getPentecostalOutline: (args) =>
    gemini.getPentecostalOutline(
      asString(args[0], "livro", MAX_SHORT_STR),
      asPositiveInt(args[1], "capítulo", 200),
      asPositiveInt(args[2], "versículo", 200),
      asString(args[3], "texto", MAX_MED_STR)
    ),
  generatePentecostalPodcast: (args) =>
    gemini.generatePentecostalPodcast(
      asString(args[0], "tema", MAX_SHORT_STR),
      asString(args[1], "esboço", MAX_LONG_STR)
    ),
  generateSermonPodcast: (args) =>
    gemini.generateSermonPodcast(
      asString(args[0], "tema", MAX_SHORT_STR),
      asString(args[1], "sermão", MAX_LONG_STR)
    ),
  getVerseExplanation: (args) =>
    gemini.getVerseExplanation(
      asString(args[0], "livro", MAX_SHORT_STR),
      asPositiveInt(args[1], "capítulo", 200),
      asPositiveInt(args[2], "versículo", 200),
      asString(args[3], "texto", MAX_MED_STR)
    ),
  getDailyDevotional: (args) =>
    gemini.getDailyDevotional(
      asString(args[0], "data", 64),
      Boolean(args[1])
    ),
  getLocationInfo: (args) =>
    gemini.getLocationInfo(asString(args[0], "local", MAX_SHORT_STR)),
  generateChapterQuiz: (args) =>
    gemini.generateChapterQuiz(
      asString(args[0], "livro", MAX_SHORT_STR),
      asPositiveInt(args[1], "capítulo", 200)
    ),
  searchVerses: (args) =>
    gemini.searchVerses(asString(args[0], "busca", MAX_SHORT_STR)),
  sendCharacterMessage: (args) =>
    gemini.sendCharacterMessage(
      asString(args[0], "sistema", MAX_MED_STR),
      asChatHistory(args[1]),
      asString(args[2], "mensagem", MAX_MED_STR)
    ),
  generateVerseImage: (args) =>
    gemini.generateVerseImage(asString(args[0], "prompt", MAX_MED_STR)),
  getVerseOfTheDay: (args) =>
    gemini.getVerseOfTheDay(
      asString(args[0], "data", 64),
      Boolean(args[1])
    ),
  generateBibleVideo: (args) =>
    gemini.generateBibleVideo(asString(args[0], "prompt", MAX_MED_STR)),
  narrateChapter: (args) =>
    gemini.narrateChapter(asString(args[0], "texto", MAX_LONG_STR)),
  getBookSummary: (args) =>
    gemini.getBookSummary(asString(args[0], "livro", MAX_SHORT_STR)),
  getChapterSummary: (args) =>
    gemini.getChapterSummary(
      asString(args[0], "livro", MAX_SHORT_STR),
      asPositiveInt(args[1], "capítulo", 200)
    ),
  getChapterCrossReferences: (args) =>
    gemini.getChapterCrossReferences(
      asString(args[0], "livro", MAX_SHORT_STR),
      asPositiveInt(args[1], "capítulo", 200)
    ),
  regenerateExamples: (args) =>
    gemini.regenerateExamples(
      asString(args[0], "livro", MAX_SHORT_STR),
      asPositiveInt(args[1], "capítulo", 200),
      asPositiveInt(args[2], "versículo", 200),
      asString(args[3], "texto", MAX_MED_STR),
      asString(args[4], "exemplos", MAX_LONG_STR, true)
    ),
  getSermonThemes: (args) =>
    gemini.getSermonThemes(
      asString(args[0], "livro", MAX_SHORT_STR),
      asPositiveInt(args[1], "capítulo", 200),
      asPositiveInt(args[2], "versículo", 200),
      asString(args[3], "texto", MAX_MED_STR)
    ),
  developSermonTheme: (args) =>
    gemini.developSermonTheme(
      asString(args[0], "livro", MAX_SHORT_STR),
      asPositiveInt(args[1], "capítulo", 200),
      asPositiveInt(args[2], "versículo", 200),
      asString(args[3], "texto", MAX_MED_STR),
      asString(args[4], "tema", MAX_SHORT_STR)
    ),
};

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.disable("x-powered-by");
  app.use(express.json({ limit: "2mb" }));
  app.use(express.urlencoded({ limit: "2mb", extended: true }));

  // Basic security headers safe for iframe preview
  app.use((_req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    next();
  });

  // Health check endpoint
  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  // API endpoint for server-side Gemini processing
  app.post("/api/gemini", async (req, res) => {
    const body = req.body as { action?: unknown; args?: unknown } | undefined;
    const action = typeof body?.action === "string" ? body.action : "";

    if (!Object.prototype.hasOwnProperty.call(ACTION_HANDLERS, action)) {
      return res.status(400).json({ error: `Ação inválida: ${action || "(vazia)"}` });
    }

    const args = Array.isArray(body?.args)
      ? body.args
      : body?.args !== undefined
        ? [body.args]
        : [];

    try {
      const result = await ACTION_HANDLERS[action](args);
      return res.json(result);
    } catch (error: unknown) {
      if (error instanceof HttpError) {
        return res.status(error.status).json({ error: error.message });
      }
      const message =
        error instanceof Error ? error.message : "Erro de servidor ao processar solicitação.";
      console.error(`Erro ao processar ação Gemini (${action}):`, message);
      const status =
        message.includes("RESOURCE_EXHAUSTED") || message.includes("429")
          ? 429
          : message.includes("503") || message.includes("UNAVAILABLE") || message.includes("high demand")
            ? 503
            : message.includes("API_KEY_INVALID") || message.includes("PERMISSION_DENIED")
              ? 502
              : 500;
      const friendlyMessage =
        status === 429
          ? "Limite de uso da IA atingido no momento. Tente novamente em instantes."
          : status === 503
            ? "O serviço de IA está temporariamente com alta demanda. Tente novamente em alguns segundos."
            : status === 502
              ? "Não foi possível autenticar com o serviço de IA. Verifique a chave em Settings > Secrets."
              : message;
      return res.status(status).json({ error: friendlyMessage });
    }
  });

  // Return JSON 404 for unknown API routes
  app.use("/api", (_req, res) => {
    res.status(404).json({ error: "Rota de API não encontrada." });
  });

  // Handle malformed JSON payloads gracefully
  app.use((err: Error & { status?: number; type?: string }, _req: Request, res: Response, next: NextFunction) => {
    if (err.type === "entity.parse.failed") {
      return res.status(400).json({ error: "Corpo JSON inválido." });
    }
    if (err.type === "entity.too.large") {
      return res.status(413).json({ error: "Requisição muito grande." });
    }
    return next(err);
  });

  // Vite development vs production asset serving
  if (process.env.NODE_ENV !== "production") {
    const { createServer } = await import("vite");
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    // Express 5 compatible SPA fallback (avoids path-to-regexp wildcard crash on app.get("*"))
    app.use((req, res) => {
      if (req.method !== "GET" && req.method !== "HEAD") {
        return res.status(404).json({ error: "Não encontrado." });
      }
      return res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Falha ao iniciar o servidor:", err);
  process.exit(1);
});
