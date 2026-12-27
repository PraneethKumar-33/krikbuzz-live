import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { ApiError, api, saveAuth } from "../lib/api";
import type { User } from "../types";

interface Props {
  open: boolean;
  onClose: () => void;
  onAuthenticated: (user: User) => void;
}

declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: {
          initialize: (opts: {
            client_id: string;
            callback: (resp: { credential?: string }) => void;
            auto_select?: boolean;
          }) => void;
          renderButton: (
            el: HTMLElement,
            opts: {
              theme?: "outline" | "filled_blue" | "filled_black";
              size?: "large" | "medium" | "small";
              width?: number;
              text?: "signin_with" | "signup_with" | "continue_with";
              shape?: "rectangular" | "pill";
            }
          ) => void;
        };
      };
    };
  }
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
      />
    </svg>
  );
}

export function AuthModal({ open, onClose, onAuthenticated }: Props) {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [googleClientId, setGoogleClientId] = useState<string | null>(null);
  const [googleReady, setGoogleReady] = useState(false);
  const [googleNotice, setGoogleNotice] = useState<string | null>(null);
  const googleBtnRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    setGoogleNotice(null);
    setError(null);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);

    let cancelled = false;
    api
      .getAuthConfig()
      .then((cfg) => {
        if (!cancelled && cfg.googleEnabled && cfg.googleClientId) {
          setGoogleClientId(cfg.googleClientId);
        }
      })
      .catch(() => undefined);

    return () => {
      cancelled = true;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  useEffect(() => {
    if (!open || !googleClientId || !googleBtnRef.current) return;

    const handleCredential = async (resp: { credential?: string }) => {
      if (!resp.credential) return;
      setBusy(true);
      setError(null);
      try {
        const res = await api.loginWithGoogle(resp.credential);
        saveAuth(res.token, res.user);
        onAuthenticated(res.user);
        onClose();
      } catch (err) {
        setError(err instanceof ApiError ? err.message : "Google Sign-In failed.");
      } finally {
        setBusy(false);
      }
    };

    const renderGoogle = () => {
      if (!window.google?.accounts?.id || !googleBtnRef.current) return;
      window.google.accounts.id.initialize({
        client_id: googleClientId,
        callback: (r) => void handleCredential(r)
      });
      googleBtnRef.current.innerHTML = "";
      window.google.accounts.id.renderButton(googleBtnRef.current, {
        theme: "filled_black",
        size: "large",
        width: 340,
        text: "continue_with",
        shape: "rectangular"
      });
      setGoogleReady(true);
    };

    if (window.google?.accounts?.id) {
      renderGoogle();
      return;
    }

    const existing = document.getElementById("google-gsi-client");
    if (existing) {
      existing.addEventListener("load", renderGoogle, { once: true });
      return;
    }

    const script = document.createElement("script");
    script.id = "google-gsi-client";
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = renderGoogle;
    document.head.appendChild(script);
  }, [open, googleClientId, onAuthenticated, onClose]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setGoogleNotice(null);
    try {
      const res =
        mode === "login"
          ? await api.login(email, password)
          : await api.signup(email, password, name);
      saveAuth(res.token, res.user);
      onAuthenticated(res.user);
      onClose();
      setEmail("");
      setPassword("");
      setName("");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Authentication failed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      onClick={onClose}
    >
      <div
        className="crex-card w-full max-w-sm rounded-2xl p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 id="auth-modal-title" className="text-base font-bold text-white">
            {mode === "login" ? "Sign in to Krikbuzz Live" : "Create your fan account"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Google Sign-In Section */}
        <div className="mt-4">
          {googleClientId ? (
            <div className="flex flex-col items-center">
              <div ref={googleBtnRef} className="flex min-h-[40px] w-full justify-center" />
              {!googleReady && (
                <div className="mt-1 text-[11px] text-slate-400">Loading Google Sign-In...</div>
              )}
            </div>
          ) : (
            <button
              type="button"
              disabled={busy}
              onClick={() =>
                setGoogleNotice(
                  "Google Sign-In is ready on both server & client. Add GOOGLE_CLIENT_ID (from Google Cloud Console → OAuth 2.0 Web Client) to .env / Render environment variables to activate live Google login."
                )
              }
              className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-white/15 bg-white px-4 py-2.5 text-sm font-semibold text-slate-900 shadow-sm transition hover:bg-slate-100 disabled:opacity-50"
            >
              <GoogleIcon />
              <span>Continue with Google</span>
            </button>
          )}

          {googleNotice && (
            <p
              role="status"
              className="mt-2 rounded-lg border border-[#EDD500]/35 bg-[#EDD500]/10 px-3 py-2 text-[11px] leading-relaxed text-[#EDD500]"
            >
              {googleNotice}
            </p>
          )}
        </div>

        {/* Divider */}
        <div className="my-4 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
          <span className="h-px flex-1 bg-white/10" />
          <span>or</span>
          <span className="h-px flex-1 bg-white/10" />
        </div>

        <div className="grid grid-cols-2 rounded-xl bg-[#0F141A] p-1 text-xs font-semibold">
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setError(null);
            }}
            className={`rounded-lg py-1.5 transition ${
              mode === "login" ? "bg-[#00A260] text-white" : "text-slate-400 hover:text-white"
            }`}
          >
            Log In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("signup");
              setError(null);
            }}
            className={`rounded-lg py-1.5 transition ${
              mode === "signup" ? "bg-[#00A260] text-white" : "text-slate-400 hover:text-white"
            }`}
          >
            Sign Up
          </button>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="mt-4 space-y-3">
          {mode === "signup" && (
            <div>
              <label className="mb-1 block text-xs text-slate-400" htmlFor="auth-name">
                Display Name
              </label>
              <input
                id="auth-name"
                type="text"
                required
                minLength={2}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Kohli Fan"
                className="w-full rounded-xl border border-white/15 bg-[#0F141A] px-3 py-2 text-sm text-white focus:border-[#00A260] focus:outline-none"
              />
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs text-slate-400" htmlFor="auth-email">
              Email
            </label>
            <input
              id="auth-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="fan@krikbuzz.live"
              className="w-full rounded-xl border border-white/15 bg-[#0F141A] px-3 py-2 text-sm text-white focus:border-[#00A260] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs text-slate-400" htmlFor="auth-password">
              Password
            </label>
            <input
              id="auth-password"
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-white/15 bg-[#0F141A] px-3 py-2 text-sm text-white focus:border-[#00A260] focus:outline-none"
            />
          </div>

          {error && (
            <p role="alert" className="rounded-lg bg-[#FF3B30]/15 px-2.5 py-1.5 text-xs text-[#FF3B30]">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-xl bg-[#00A260] py-2.5 text-sm font-bold text-white transition hover:bg-[#00A260]/90 disabled:opacity-50"
          >
            {busy ? "Please wait..." : mode === "login" ? "Log In" : "Create Fan Account"}
          </button>
        </form>

        <p className="mt-3 text-center text-[11px] text-slate-500">
          Demo fan: <span className="font-mono text-slate-400">fan@krikbuzz.live</span> /{" "}
          <span className="font-mono text-slate-400">Fan@Krikbuzz2026</span>
        </p>
      </div>
    </div>
  );
}
