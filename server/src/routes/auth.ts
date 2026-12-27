import crypto from "node:crypto";
import { Router } from "express";
import { z } from "zod";
import { config } from "../config.js";
import { DuplicateError, type MatchRepository } from "../db/types.js";
import { requireAuth, type AuthenticatedRequest } from "../middleware/auth.js";
import { hashPassword, signToken, toPublicUser, verifyPassword } from "../utils/auth.js";

const signupSchema = z.object({
  email: z.string().trim().email("Valid email is required").max(160),
  password: z.string().min(6, "Password must be at least 6 characters").max(128),
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(60)
});

const loginSchema = z.object({
  email: z.string().trim().email("Valid email is required"),
  password: z.string().min(1, "Password is required")
});

const googleSchema = z.object({
  credential: z.string().min(20, "Missing Google ID token credential")
});

interface GoogleTokenInfo {
  aud?: string;
  iss?: string;
  exp?: string;
  email?: string;
  email_verified?: string | boolean;
  name?: string;
  given_name?: string;
}

async function verifyGoogleIdToken(idToken: string): Promise<GoogleTokenInfo> {
  const url = `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error("Invalid Google ID token.");
  }
  const info = (await res.json()) as GoogleTokenInfo;
  if (info.aud !== config.googleClientId) {
    throw new Error("Google token audience mismatch.");
  }
  if (info.iss !== "https://accounts.google.com" && info.iss !== "accounts.google.com") {
    throw new Error("Invalid Google token issuer.");
  }
  const verified = info.email_verified === true || info.email_verified === "true";
  if (!verified || !info.email) {
    throw new Error("Google account email is not verified.");
  }
  const expSec = Number(info.exp || 0);
  if (!Number.isFinite(expSec) || expSec * 1000 <= Date.now()) {
    throw new Error("Google token has expired.");
  }
  return info;
}

export function createAuthRouter(repo: MatchRepository): Router {
  const router = Router();

  router.post("/signup", async (req, res) => {
    const parsed = signupSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || "Invalid signup payload." });
      return;
    }

    const { email, password, name } = parsed.data;
    try {
      // Server ALWAYS forces role='fan' on signup — client can never escalate privileges.
      const user = await repo.createUser({
        id: `usr-${crypto.randomBytes(6).toString("hex")}`,
        email: email.toLowerCase(),
        passwordHash: hashPassword(password),
        name,
        role: "fan"
      });
      const token = signToken(user);
      res.status(201).json({ token, user: toPublicUser(user) });
    } catch (err) {
      if (err instanceof DuplicateError) {
        res.status(409).json({ error: err.message });
        return;
      }
      console.error("[auth] signup error:", err);
      res.status(500).json({ error: "Failed to create account." });
    }
  });

  router.post("/login", async (req, res) => {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || "Invalid login payload." });
      return;
    }

    const { email, password } = parsed.data;
    try {
      const user = await repo.findUserByEmail(email.toLowerCase());
      if (!user || !verifyPassword(password, user.passwordHash)) {
        res.status(401).json({ error: "Invalid email or password." });
        return;
      }
      const token = signToken(user);
      res.status(200).json({ token, user: toPublicUser(user) });
    } catch (err) {
      console.error("[auth] login error:", err);
      res.status(500).json({ error: "Failed to sign in." });
    }
  });

  router.get("/config", (_req, res) => {
    res.json({
      googleEnabled: Boolean(config.googleClientId),
      googleClientId: config.googleClientId || null
    });
  });

  router.post("/google", async (req, res) => {
    if (!config.googleClientId) {
      res.status(503).json({
        error: "Google Sign-In is not configured on this server yet. Add GOOGLE_CLIENT_ID to enable it."
      });
      return;
    }

    const parsed = googleSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || "Invalid Google auth payload." });
      return;
    }

    try {
      const info = await verifyGoogleIdToken(parsed.data.credential);
      const email = info.email!.toLowerCase();
      let user = await repo.findUserByEmail(email);

      if (!user) {
        const displayName = (info.name || info.given_name || email.split("@")[0] || "Fan")
          .trim()
          .slice(0, 60);
        // Server ALWAYS forces role='fan' for Google sign-ins too.
        user = await repo.createUser({
          id: `usr-${crypto.randomBytes(6).toString("hex")}`,
          email,
          passwordHash: hashPassword(crypto.randomBytes(32).toString("hex")),
          name: displayName.length >= 2 ? displayName : "Cricket Fan",
          role: "fan"
        });
      }

      const token = signToken(user);
      res.status(200).json({ token, user: toPublicUser(user) });
    } catch (err) {
      console.error("[auth] google sign-in error:", err);
      res.status(401).json({
        error: err instanceof Error ? err.message : "Google Sign-In verification failed."
      });
    }
  });

  router.get("/me", requireAuth, async (req: AuthenticatedRequest, res) => {
    const user = await repo.findUserById(req.user!.sub);
    if (!user) {
      res.status(404).json({ error: "User not found." });
      return;
    }
    res.json({ user: toPublicUser(user) });
  });

  return router;
}
