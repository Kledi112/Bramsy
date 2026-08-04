import "./loadEnv.js";
import cors from "cors";
import cookieParser from "cookie-parser";
import express from "express";
import rateLimit from "express-rate-limit";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { pool, withUserContext } from "./db.js";
import {
  signInSchema,
  signUpSchema,
  formatZodError,
} from "./validation.js";

const app = express();
const port = Number(process.env.PORT ?? 3001);
const jwtSecret = process.env.JWT_SECRET ?? "dev-only-change-me";
const isProd = process.env.NODE_ENV === "production";
const cookieName = "bramsy_token";
const cookieMaxAgeMs = 7 * 24 * 60 * 60 * 1000;

const allowedOrigins = (
  process.env.CLIENT_ORIGINS ??
  "http://localhost:5173,http://127.0.0.1:5173"
)
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

app.set("trust proxy", 1);

app.use(
  cors({
    origin(origin, callback) {
      // Same-origin / non-browser tools (no Origin header)
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes(origin)) return callback(null, true);
      return callback(null, false);    },
    credentials: true,
  }),
);
app.use(express.json({ limit: "32kb" }));
app.use(cookieParser());

const signInLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: "Too many sign-in attempts. Try again in a minute.",
  },
});

function setAuthCookie(res: express.Response, token: string) {
  res.cookie(cookieName, token, {
    httpOnly: true,
    secure: isProd,
    sameSite: "lax",
    path: "/",
    maxAge: cookieMaxAgeMs,
  });
}

function clearAuthCookie(res: express.Response) {
  res.clearCookie(cookieName, {
    httpOnly: true,
    secure: isProd,
    sameSite: "lax",
    path: "/",
  });
}

function readAuthUserId(req: express.Request): number | null {
  const token = req.cookies?.[cookieName];
  if (!token || typeof token !== "string") return null;
  try {
    const payload = jwt.verify(token, jwtSecret) as { sub: number | string };
    const userId = Number(payload.sub);
    if (!Number.isInteger(userId) || userId < 1) return null;
    return userId;
  } catch {
    return null;
  }
}

function publicUser(row: {
  user_id: number;
  full_name: string;
  email: string;
}) {
  return {
    userId: row.user_id,
    fullName: row.full_name,
    email: row.email,
  };
}

app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});

app.post("/api/auth/signup", async (req, res) => {
  const parsed = signUpSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: formatZodError(parsed.error) });
  }

  const { fullName, email, password } = parsed.data;

  try {
    const passwordHash = await bcrypt.hash(password, 12);
    const { rows } = await pool.query(
      `SELECT user_id, full_name, email
       FROM register_user($1, $2, $3)`,
      [fullName, email, passwordHash],
    );

    const user = rows[0];
    if (!user) {
      return res.status(500).json({ error: "Could not create account." });
    }

    const token = jwt.sign(
      { sub: user.user_id, email: user.email },
      jwtSecret,
      { expiresIn: "7d" },
    );
    setAuthCookie(res, token);

    return res.status(201).json({ user: publicUser(user) });
  } catch (err: unknown) {
    const code =
      typeof err === "object" && err && "code" in err
        ? String((err as { code: string }).code)
        : "";
    if (code === "23505") {
      return res
        .status(409)
        .json({ error: "An account with this email already exists." });
    }
    console.error("signup failed", err);
    return res.status(500).json({ error: "Signup failed. Please try again." });
  }
});

app.post("/api/auth/signin", signInLimiter, async (req, res) => {
  const parsed = signInSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: formatZodError(parsed.error) });
  }

  const { email, password } = parsed.data;

  try {
    const { rows } = await pool.query(
      `SELECT user_id, full_name, email, password_hash
       FROM lookup_user_for_login($1)`,
      [email],
    );

    const user = rows[0];
    if (!user) {
      return res.status(401).json({ error: "Invalid email or password." });
    }

    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) {
      return res.status(401).json({ error: "Invalid email or password." });
    }

    const token = jwt.sign(
      { sub: user.user_id, email: user.email },
      jwtSecret,
      { expiresIn: "7d" },
    );
    setAuthCookie(res, token);

    return res.json({ user: publicUser(user) });
  } catch (err) {
    console.error("signin failed", err);
    return res.status(500).json({ error: "Sign in failed. Please try again." });
  }
});

app.post("/api/auth/signout", (_req, res) => {
  clearAuthCookie(res);
  return res.json({ ok: true });
});

app.get("/api/me", async (req, res) => {
  const userId = readAuthUserId(req);
  if (!userId) {
    return res.status(401).json({ error: "Not authenticated." });
  }

  try {
    const user = await withUserContext(userId, async (client) => {
      const { rows } = await client.query(
        `SELECT user_id, full_name, email FROM users WHERE user_id = $1`,
        [userId],
      );
      return rows[0] ?? null;
    });

    if (!user) {
      clearAuthCookie(res);
      return res.status(404).json({ error: "User not found." });
    }

    return res.json({ user: publicUser(user) });
  } catch {
    return res.status(401).json({ error: "Invalid or expired session." });
  }
});

app.listen(port, () => {
  console.log(`Bramsy API listening on http://localhost:${port}`);
});
