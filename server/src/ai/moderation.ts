import { generateLlmText } from "./llmClient.js";

export interface ModerationResult {
  allowed: boolean;
  reason?: string;
  source: "rules" | "ai" | "fallback";
}

// Fast deterministic defense-in-depth blocklist (instant, catches obvious abuse even if LLM is down)
const ABUSE_PATTERNS: Array<{ pattern: RegExp; reason: string }> = [
  { pattern: /\b(kill\s+yourself|kys|go\s+die|i\s+will\s+kill|murder\s+you)\b/i, reason: "Threat or self-harm language detected." },
  { pattern: /\b(f+u+c+k+|sh+i+t+h+e+a+d|b+i+t+c+h+|a+s+s+h+o+l+e+|b+a+s+t+a+r+d+|c+u+n+t+|n+i+g+g+e*r+|f+a+g+g*o*t+|r+e+t+a+r+d+|w+h+o+r+e+|s+l+u+t+)\b/i, reason: "Abusive or hateful language detected." },
  { pattern: /\b(madarchod|bhenchod|chutiya|gaandu|harami|randi|bsdk|mc\s+bc)\b/i, reason: "Abusive language detected." },
  { pattern: /\b(idiot|moron|loser|scam|stupid\s+fans?|trash\s+human)\b/i, reason: "Harassment or insulting language detected." }
];

const SPAM_PATTERNS: RegExp[] = [
  /(https?:\/\/\S+){2,}/i,
  /(.)\1{10,}/i,
  /\b(free\s+money|crypto\s+giveaway|click\s+here\s+now|dm\s+for\s+betting)\b/i
];

export function checkRuleModeration(text: string): ModerationResult | null {
  const normalized = text.trim();
  for (const rule of ABUSE_PATTERNS) {
    if (rule.pattern.test(normalized)) {
      return { allowed: false, reason: rule.reason, source: "rules" };
    }
  }
  for (const pattern of SPAM_PATTERNS) {
    if (pattern.test(normalized)) {
      return { allowed: false, reason: "Spam or suspicious promotional content detected.", source: "rules" };
    }
  }
  return null;
}

/**
 * Moderates fan chat before persistence or WebSocket broadcast.
 * 1. Instant rule-based check (catches slurs/threats/spam in < 1ms).
 * 2. AI classification check (catches subtle harassment/hate speech).
 * Unsafe messages are blocked with HTTP 422.
 */
export async function moderateChatMessage(text: string): Promise<ModerationResult> {
  const ruleVerdict = checkRuleModeration(text);
  if (ruleVerdict) return ruleVerdict;

  const result = await generateLlmText({
    systemInstruction:
      'You are a strict chat moderator for a family-friendly live cricket fan chat. Classify whether the message contains abuse, harassment, hate speech, threats, profanity, sexual content, or spam. Mild sports banter like "what a shot" or "bad over" is ALLOWED. Respond ONLY with JSON: {"allowed": boolean, "reason": string}.',
    input: text,
    maxOutputTokens: 80,
    timeoutMs: 2800,
    jsonSchema: {
      type: "object",
      properties: {
        allowed: { type: "boolean" },
        reason: { type: "string" }
      },
      required: ["allowed", "reason"]
    }
  });

  if (result?.text) {
    try {
      const parsed = JSON.parse(result.text) as { allowed?: unknown; reason?: unknown };
      if (typeof parsed.allowed === "boolean") {
        return {
          allowed: parsed.allowed,
          reason: parsed.allowed ? undefined : String(parsed.reason || "Message violates community guidelines."),
          source: "ai"
        };
      }
    } catch {
      // Fall through to safe pass since rule check already cleared explicit abuse
    }
  }

  return { allowed: true, source: "fallback" };
}
