import { useRef, useState } from "react";
import { Mic, MicOff, ShieldCheck, Sparkles, Volume2 } from "lucide-react";
import { ApiError, api } from "../lib/api";
import type { AskResult } from "../types";

interface Props {
  matchId: string;
}

interface QaItem {
  id: string;
  question: string;
  result: AskResult;
}

const SUGGESTIONS = [
  "Who won the toss?",
  "What is the weather?",
  "Stadium capacity?",
  "Win probability?",
  "Who is the top scorer?",
  "What will the weather be tomorrow?"
];

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start(): void;
  stop(): void;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
}

function getSpeechCtor(): (new () => SpeechRecognitionLike) | null {
  const w = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
  };
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

export function AskPanel({ matchId }: Props) {
  const [question, setQuestion] = useState("");
  const [asking, setAsking] = useState(false);
  const [items, setItems] = useState<QaItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const speechSupported = typeof window !== "undefined" && Boolean(getSpeechCtor());

  const runAsk = async (q: string) => {
    const clean = q.trim();
    if (!clean) return;
    setAsking(true);
    setError(null);
    try {
      const result = await api.askMatch(matchId, clean);
      setItems((prev) => [
        { id: `${Date.now()}-${Math.random()}`, question: clean, result },
        ...prev
      ]);
      setQuestion("");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Unable to answer right now.");
    } finally {
      setAsking(false);
    }
  };

  const toggleVoice = () => {
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }
    const Ctor = getSpeechCtor();
    if (!Ctor) {
      setError("Voice input is not supported in this browser.");
      return;
    }
    const rec = new Ctor();
    rec.lang = "en-IN";
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript || "";
      if (transcript) {
        setQuestion(transcript);
        void runAsk(transcript);
      }
    };
    rec.onerror = () => {
      setListening(false);
      setError("Could not capture audio. Please try typing instead.");
    };
    rec.onend = () => setListening(false);
    recognitionRef.current = rec;
    setListening(true);
    rec.start();
  };

  const speakAnswer = (text: string) => {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = "en-IN";
    window.speechSynthesis.speak(utter);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-[11px] text-slate-400">
        <span className="inline-flex items-center gap-1">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
          Strictly grounded in live DB stats
        </span>
        {speechSupported && <span className="text-violet-300">Voice ready</span>}
      </div>

      {/* Suggestion chips */}
      <div className="flex flex-wrap gap-1.5">
        {SUGGESTIONS.map((s) => (
          <button
            key={s}
            type="button"
            disabled={asking}
            onClick={() => void runAsk(s)}
            className="rounded-full border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] text-slate-300 transition hover:border-sky-400/60 hover:text-sky-200 disabled:opacity-50"
          >
            {s}
          </button>
        ))}
      </div>

      {/* Input form with Bonus Voice Mic */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void runAsk(question);
        }}
        className="flex gap-2"
      >
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask anything about this match..."
          aria-label="Ask the match"
          className="min-w-0 flex-1 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none focus:ring-1 focus:ring-sky-400"
        />
        {speechSupported && (
          <button
            type="button"
            onClick={toggleVoice}
            aria-label={listening ? "Stop voice input" : "Ask using voice"}
            title={listening ? "Listening..." : "Voice Ask"}
            className={`inline-flex shrink-0 items-center justify-center rounded-xl border px-2.5 py-2 text-xs transition ${
              listening
                ? "border-red-400 bg-red-500/20 text-red-300 animate-pulse"
                : "border-slate-700 bg-slate-900 text-slate-300 hover:border-violet-400 hover:text-violet-300"
            }`}
          >
            {listening ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
          </button>
        )}
        <button
          type="submit"
          disabled={asking}
          className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-sky-500 px-3 py-2 text-xs font-bold text-slate-950 transition hover:bg-sky-400 disabled:opacity-50"
        >
          <Sparkles className="h-3.5 w-3.5" />
          {asking ? "..." : "Ask"}
        </button>
      </form>

      {error && (
        <p role="alert" className="rounded-lg bg-red-500/15 px-2.5 py-1.5 text-xs text-red-300">
          {error}
        </p>
      )}

      {/* Answers */}
      <div className="max-h-[260px] space-y-2 overflow-y-auto pr-1">
        {items.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-800 py-8 text-center text-xs text-slate-500">
            Ask a stat question — or test a guardrail with an off-topic prompt!
          </p>
        ) : (
          items.map((item) => (
            <div
              key={item.id}
              className="rounded-xl border border-slate-800 bg-stadium-850/70 p-3 text-xs"
            >
              <div className="font-semibold text-sky-300">“{item.question}”</div>
              <p className="mt-1.5 leading-relaxed text-slate-200">{item.result.answer}</p>
              <div className="mt-2 flex items-center justify-between text-[10px]">
                <span
                  className={`rounded px-1.5 py-0.5 font-medium ${
                    item.result.refused
                      ? "bg-amber-500/15 text-amber-300"
                      : item.result.source === "ai"
                        ? "bg-violet-500/15 text-violet-300"
                        : "bg-emerald-500/15 text-emerald-300"
                  }`}
                >
                  {item.result.refused
                    ? "Refused · Not in match data"
                    : item.result.source === "ai"
                      ? "AI Verified · Grounded"
                      : "DB Stats Verified"}
                </span>
                {"speechSynthesis" in window && (
                  <button
                    type="button"
                    onClick={() => speakAnswer(item.result.answer)}
                    aria-label="Read answer aloud"
                    className="inline-flex items-center gap-1 text-slate-400 hover:text-slate-200"
                  >
                    <Volume2 className="h-3 w-3" /> Listen
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
