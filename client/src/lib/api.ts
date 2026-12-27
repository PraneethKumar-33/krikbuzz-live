import type {
  AskResult,
  Ball,
  ChatMessage,
  LeaderboardEntry,
  MatchHistoryRecord,
  MatchInfo,
  MatchListItem,
  Prediction,
  PredictionBucket,
  Scorecard,
  User
} from "../types";

const TOKEN_KEY = "krikbuzz_token";
const USER_KEY = "krikbuzz_user";

export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/+$/, "");

export function getWsBaseUrl(): string {
  const explicit = (import.meta.env.VITE_WS_BASE_URL || "").replace(/\/+$/, "");
  if (explicit) return explicit;
  if (API_BASE_URL) {
    return API_BASE_URL.replace(/^http/i, "ws");
  }
  const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
  return `${protocol}//${window.location.host}`;
}

export function getStoredToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function getStoredUser(): User | null {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? (JSON.parse(raw) as User) : null;
  } catch {
    return null;
  }
}

export function saveAuth(token: string, user: User): void {
  try {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  } catch {
    // ignore storage quota errors
  }
}

export function clearAuth(): void {
  try {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  } catch {
    // ignore
  }
}

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly reason?: string
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function request<T>(
  path: string,
  options: RequestInit = {},
  token?: string | null
): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string> | undefined)
  };
  const activeToken = token ?? getStoredToken();
  if (activeToken) {
    headers.Authorization = `Bearer ${activeToken}`;
  }

  const url = path.startsWith("http") ? path : `${API_BASE_URL}${path}`;
  const res = await fetch(url, { ...options, headers });
  let data: Record<string, unknown> = {};
  try {
    data = (await res.json()) as Record<string, unknown>;
  } catch {
    data = {};
  }

  if (!res.ok) {
    throw new ApiError(
      res.status,
      String(data.error || `Request failed (${res.status})`),
      data.reason ? String(data.reason) : undefined
    );
  }
  return data as T;
}

export const api = {
  signup(email: string, password: string, name: string) {
    return request<{ token: string; user: User }>("/api/auth/signup", {
      method: "POST",
      body: JSON.stringify({ email, password, name })
    });
  },
  login(email: string, password: string) {
    return request<{ token: string; user: User }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password })
    });
  },
  listMatches() {
    return request<{ matches: MatchListItem[] }>("/api/matches");
  },
  getMatchHistory(params?: { format?: string; category?: string; search?: string }) {
    const qs = new URLSearchParams();
    if (params?.format && params.format !== "all") qs.set("format", params.format);
    if (params?.category && params.category !== "all") qs.set("category", params.category);
    if (params?.search?.trim()) qs.set("search", params.search.trim());
    const q = qs.toString();
    return request<{ history: MatchHistoryRecord[]; total: number }>(
      `/api/matches/history${q ? `?${q}` : ""}`
    );
  },
  getMatch(matchId: string) {
    return request<{ match: MatchInfo; scorecard: Scorecard; recentBalls: Ball[] }>(
      `/api/matches/${encodeURIComponent(matchId)}`
    );
  },
  getBallsSince(matchId: string, since: number) {
    return request<{ balls: Ball[]; lastSeq: number; loopNumber: number }>(
      `/api/matches/${encodeURIComponent(matchId)}/balls?since=${since}`
    );
  },
  getMyPredictions(matchId: string) {
    return request<{ predictions: Prediction[]; loopNumber: number }>(
      `/api/matches/${encodeURIComponent(matchId)}/predictions/me`
    );
  },
  submitPrediction(matchId: string, innings: number, over: number, bucket: PredictionBucket) {
    return request<{ prediction: Prediction }>(
      `/api/matches/${encodeURIComponent(matchId)}/predictions`,
      {
        method: "POST",
        body: JSON.stringify({ innings, over, bucket })
      }
    );
  },
  getLeaderboard(matchId: string) {
    return request<{ leaderboard: LeaderboardEntry[] }>(
      `/api/matches/${encodeURIComponent(matchId)}/leaderboard`
    );
  },
  getChat(matchId: string) {
    return request<{ messages: ChatMessage[] }>(`/api/matches/${encodeURIComponent(matchId)}/chat`);
  },
  sendChat(matchId: string, text: string) {
    return request<{ message: ChatMessage }>(`/api/matches/${encodeURIComponent(matchId)}/chat`, {
      method: "POST",
      body: JSON.stringify({ text })
    });
  },
  askMatch(matchId: string, question: string) {
    return request<AskResult>(`/api/matches/${encodeURIComponent(matchId)}/ask`, {
      method: "POST",
      body: JSON.stringify({ question })
    });
  },
  simulateBall(
    matchId: string,
    payload: {
      runs?: number;
      wicket?: boolean;
      extra?: "wide" | "no_ball" | "bye" | "leg_bye" | null;
    } = {}
  ) {
    return request<{ ball: Ball; scorecard: Scorecard }>(
      `/api/matches/${encodeURIComponent(matchId)}/simulate`,
      {
        method: "POST",
        body: JSON.stringify(payload)
      }
    );
  }
};
