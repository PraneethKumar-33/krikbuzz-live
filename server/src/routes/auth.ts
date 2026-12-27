import crypto from "node:crypto";
import { Router } from "express";
import { z } from "zod";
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
