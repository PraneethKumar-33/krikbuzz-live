import { useEffect, useRef, useState } from "react";
import { Send, ShieldAlert } from "lucide-react";
import { ApiError, api } from "../lib/api";
import { formatTimeAgo } from "../lib/format";
import type { ChatMessage, User } from "../types";

interface Props {
  matchId: string;
  messages: ChatMessage[];
  user: User | null;
  onRequestAuth: () => void;
}

export function ChatPanel({ matchId, messages, user, onRequestAuth }: Props) {
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<{ status?: number; msg: string } | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages.length]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      onRequestAuth();
      return;
    }
    const clean = text.trim();
    if (!clean) return;
    setSending(true);
    setError(null);
    try {
      await api.sendChat(matchId, clean);
      setText("");
    } catch (err) {
      if (err instanceof ApiError) {
        setError({
          status: err.status,
          msg: err.reason ? `${err.message} ${err.reason}` : err.message
        });
      } else {
        setError({ msg: "Failed to send message." });
      }
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex h-[390px] flex-col">
      <div className="mb-2 flex items-center justify-between text-[11px] text-slate-400">
        <span>AI-moderated live chat</span>
        <span className="font-mono">Limit: 5 msgs / 10s</span>
      </div>

      <div className="flex-1 space-y-2 overflow-y-auto rounded-xl border border-slate-800/80 bg-slate-950/50 p-3">
        {messages.length === 0 ? (
          <p className="py-12 text-center text-xs text-slate-500">
            Be the first fan to cheer in the chat!
          </p>
        ) : (
          messages.map((m) => {
            const mine = user?.id === m.userId;
            return (
              <div
                key={m.id}
                className={`rounded-xl px-3 py-2 text-xs ${
                  mine
                    ? "ml-6 bg-emerald-500/15 text-emerald-50 ring-1 ring-emerald-500/25"
                    : "mr-6 bg-stadium-850 text-slate-200 ring-1 ring-slate-800"
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-[10px]">
                  <span className={`font-semibold ${mine ? "text-emerald-300" : "text-sky-300"}`}>
                    {m.userName}
                  </span>
                  <span className="text-slate-500">{formatTimeAgo(m.createdAt)}</span>
                </div>
                <p className="mt-0.5 break-words leading-relaxed">{m.text}</p>
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      {error && (
        <div
          role="alert"
          className="mt-2 flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-2.5 py-2 text-xs text-red-200"
        >
          <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-red-400" />
          <span>
            {error.status ? <strong>[{error.status}] </strong> : null}
            {error.msg}
          </span>
        </div>
      )}

      <form onSubmit={(e) => void handleSubmit(e)} className="mt-2 flex gap-2">
        <input
          type="text"
          value={text}
          maxLength={300}
          onChange={(e) => setText(e.target.value)}
          placeholder={user ? "Say something about the match..." : "Sign in to join fan chat"}
          aria-label="Chat message"
          className="min-w-0 flex-1 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none focus:ring-1 focus:ring-emerald-400"
        />
        <button
          type="submit"
          disabled={sending}
          aria-label="Send message"
          className="inline-flex shrink-0 items-center justify-center rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-bold text-slate-950 transition hover:bg-emerald-400 disabled:opacity-50"
        >
          <Send className="h-3.5 w-3.5" />
        </button>
      </form>
    </div>
  );
}
