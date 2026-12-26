import { GoogleGenAI } from "@google/genai";
import { config } from "../config.js";

let geminiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI | null {
  if (!config.geminiApiKey) return null;
  if (!geminiClient) {
    geminiClient = new GoogleGenAI({ apiKey: config.geminiApiKey });
  }
  return geminiClient;
}

export interface LlmTextRequest {
  systemInstruction: string;
  input: string;
  maxOutputTokens?: number;
  timeoutMs?: number;
  jsonSchema?: Record<string, unknown>;
}

export interface LlmTextResult {
  text: string;
  provider: "gemini" | "openai-compat";
  model: string;
}

export function isLlmConfigured(): boolean {
  return Boolean(config.geminiApiKey || config.openaiCompatApiKey);
}

export function getActiveLlmInfo(): { configured: boolean; provider: string; model: string } {
  if (config.geminiApiKey) {
    return { configured: true, provider: "gemini", model: config.geminiModel };
  }
  if (config.openaiCompatApiKey) {
    return { configured: true, provider: "openai-compat", model: config.openaiCompatModel };
  }
  return { configured: false, provider: "deterministic-fallback", model: "none" };
}

function withTimeout<T>(promise: Promise<T>, timeoutMs: number, label: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`${label} timed out after ${timeoutMs}ms`)), timeoutMs);
    promise.then(
      (val) => {
        clearTimeout(timer);
        resolve(val);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      }
    );
  });
}

/**
 * Calls the configured LLM provider (Gemini @google/genai Interactions API primary,
 * optional OpenAI-compatible Groq/OpenRouter fallback). Returns null on failure/timeout
 * so callers gracefully fall back without ever blocking the live feed.
 */
export async function generateLlmText(req: LlmTextRequest): Promise<LlmTextResult | null> {
  const timeoutMs = req.timeoutMs ?? 4500;
  const maxTokens = req.maxOutputTokens ?? 250;

  // 1. Primary: Google Gemini via official @google/genai Interactions API
  const gemini = getGeminiClient();
  if (gemini) {
    try {
      const interaction = await withTimeout(
        gemini.interactions.create({
          model: config.geminiModel,
          system_instruction: req.systemInstruction,
          input: req.input,
          store: false,
          generation_config: {
            max_output_tokens: maxTokens
          },
          ...(req.jsonSchema
            ? {
                response_format: {
                  type: "text" as const,
                  mime_type: "application/json" as const,
                  schema: req.jsonSchema
                }
              }
            : {})
        }),
        timeoutMs,
        "Gemini API"
      );

      const text = (interaction.output_text || "").trim();
      if (text) {
        return { text, provider: "gemini", model: config.geminiModel };
      }
    } catch (err) {
      console.warn("[ai] Gemini request failed:", (err as Error).message);
    }
  }

  // 2. Optional fallback: OpenAI-compatible provider (Groq, OpenRouter, etc.)
  if (config.openaiCompatApiKey) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeoutMs);
      try {
        const res = await fetch(`${config.openaiCompatBaseUrl.replace(/\/$/, "")}/chat/completions`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${config.openaiCompatApiKey}`
          },
          body: JSON.stringify({
            model: config.openaiCompatModel,
            messages: [
              { role: "system", content: req.systemInstruction },
              { role: "user", content: req.input }
            ],
            max_tokens: maxTokens,
            ...(req.jsonSchema ? { response_format: { type: "json_object" } } : {})
          }),
          signal: controller.signal
        });
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        const data = (await res.json()) as {
          choices?: Array<{ message?: { content?: string } }>;
        };
        const text = (data.choices?.[0]?.message?.content || "").trim();
        if (text) {
          return { text, provider: "openai-compat", model: config.openaiCompatModel };
        }
      } finally {
        clearTimeout(timer);
      }
    } catch (err) {
      console.warn("[ai] OpenAI-compat request failed:", (err as Error).message);
    }
  }

  return null;
}
