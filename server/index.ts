import "./loadEnv.js";
import cors from "cors";
import cookieParser from "cookie-parser";
import express from "express";
import rateLimit from "express-rate-limit";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import {
  clearUserAvatarFiles,
  parseAvatarDataUrl,
  saveUserAvatar,
  uploadsRoot,
} from "./avatar.js";
import { pool, withUserContext } from "./db.js";
import {
  avatarUploadSchema,
  changePasswordSchema,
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
  "http://localhost:3000,http://127.0.0.1:3000,http://localhost:5173,http://127.0.0.1:5173"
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
app.use(cookieParser());
app.use("/uploads", express.static(uploadsRoot, { fallthrough: false }));

const signInLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: "Too many sign-in attempts. Try again in a minute.",
  },
});

const changePasswordLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: "Too many password change attempts. Try again in a minute.",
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
  avatar_url?: string | null;
}) {
  return {
    userId: row.user_id,
    fullName: row.full_name,
    email: row.email,
    avatarUrl: row.avatar_url ?? null,
  };
}

function isMissingAvatarColumn(err: unknown) {
  return (
    typeof err === "object" &&
    err !== null &&
    "code" in err &&
    String((err as { code: string }).code) === "42703"
  );
}

async function loadPublicUser(
  userId: number,
  fallback?: {
    user_id: number;
    full_name: string;
    email: string;
  },
) {
  try {
    return await withUserContext(userId, async (client) => {
      const { rows } = await client.query(
        `SELECT user_id, full_name, email, avatar_url
         FROM users
         WHERE user_id = $1`,
        [userId],
      );
      return rows[0] ?? null;
    });
  } catch (err) {
    if (!isMissingAvatarColumn(err)) throw err;
    if (fallback) {
      return { ...fallback, avatar_url: null };
    }
    return await withUserContext(userId, async (client) => {
      const { rows } = await client.query(
        `SELECT user_id, full_name, email
         FROM users
         WHERE user_id = $1`,
        [userId],
      );
      const row = rows[0];
      return row ? { ...row, avatar_url: null } : null;
    });
  }
}

app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});

app.post(
  "/api/me/avatar",
  express.json({ limit: "2mb" }),
  async (req, res) => {
    const userId = readAuthUserId(req);
    if (!userId) {
      return res.status(401).json({ error: "Not authenticated." });
    }

    const parsed = avatarUploadSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: formatZodError(parsed.error) });
    }

    try {
      const { buffer, ext } = parseAvatarDataUrl(parsed.data.image);
      const avatarUrl = await saveUserAvatar(userId, buffer, ext);

      const user = await withUserContext(userId, async (client) => {
        const { rows } = await client.query(
          `UPDATE users
           SET avatar_url = $1
           WHERE user_id = $2
           RETURNING user_id, full_name, email, avatar_url`,
          [avatarUrl, userId],
        );
        return rows[0] ?? null;
      });

      if (!user) {
        return res.status(404).json({ error: "User not found." });
      }

      return res.json({ user: publicUser(user) });
    } catch (err) {
      if (isMissingAvatarColumn(err)) {
        return res.status(503).json({
          error:
            "Profile pictures need a database update. Run sql/002_user_avatar.sql as the table owner.",
        });
      }
      const message =
        err instanceof Error ? err.message : "Could not upload image.";
      if (
        message.includes("JPEG") ||
        message.includes("Image") ||
        message.includes("1 MB")
      ) {
        return res.status(400).json({ error: message });
      }
      console.error("avatar upload failed", err);
      return res.status(500).json({ error: "Could not upload image." });
    }
  },
);

app.use(express.json({ limit: "32kb" }));

app.post("/api/auth/signup", async (req, res) => {
  const parsed = signUpSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: formatZodError(parsed.error) });
  }

  const { fullName, email, password } = parsed.data;

  try {
    const passwordHash = await bcrypt.hash(password, 12);
    const { rows } = await pool.query(
      `SELECT user_id, full_name, email, NULL::text AS avatar_url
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

    const profile = await loadPublicUser(user.user_id, {
      user_id: user.user_id,
      full_name: user.full_name,
      email: user.email,
    });

    return res.json({
      user: publicUser(
        profile ?? {
          user_id: user.user_id,
          full_name: user.full_name,
          email: user.email,
          avatar_url: null,
        },
      ),
    });
  } catch (err) {
    console.error("signin failed", err);
    return res.status(500).json({ error: "Sign in failed. Please try again." });
  }
});

app.post("/api/auth/signout", (_req, res) => {
  clearAuthCookie(res);
  return res.json({ ok: true });
});

app.post(
  "/api/auth/change-password",
  changePasswordLimiter,
  async (req, res) => {
    const userId = readAuthUserId(req);
    if (!userId) {
      return res.status(401).json({ error: "Not authenticated." });
    }

    const parsed = changePasswordSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: formatZodError(parsed.error) });
    }

    const { currentPassword, newPassword } = parsed.data;

    try {
      await withUserContext(userId, async (client) => {
        const { rows } = await client.query(
          `SELECT password FROM users WHERE user_id = $1`,
          [userId],
        );
        const row = rows[0] as { password: string } | undefined;
        if (!row) {
          throw Object.assign(new Error("User not found."), { status: 404 });
        }

        const match = await bcrypt.compare(currentPassword, row.password);
        if (!match) {
          throw Object.assign(new Error("Current password is incorrect."), {
            status: 401,
          });
        }

        const passwordHash = await bcrypt.hash(newPassword, 12);
        await client.query(
          `UPDATE users SET password = $1 WHERE user_id = $2`,
          [passwordHash, userId],
        );
      });

      return res.json({ ok: true });
    } catch (err) {
      const status =
        typeof err === "object" &&
        err &&
        "status" in err &&
        typeof (err as { status: unknown }).status === "number"
          ? (err as { status: number }).status
          : 500;
      const message =
        err instanceof Error ? err.message : "Could not change password.";
      if (status !== 500) {
        return res.status(status).json({ error: message });
      }
      console.error("change-password failed", err);
      return res.status(500).json({ error: "Could not change password." });
    }
  },
);

app.delete("/api/me/avatar", async (req, res) => {
  const userId = readAuthUserId(req);
  if (!userId) {
    return res.status(401).json({ error: "Not authenticated." });
  }

  try {
    const user = await withUserContext(userId, async (client) => {
      const { rows } = await client.query(
        `UPDATE users
         SET avatar_url = NULL
         WHERE user_id = $1
         RETURNING user_id, full_name, email, avatar_url`,
        [userId],
      );
      return rows[0] ?? null;
    });

    if (!user) {
      return res.status(404).json({ error: "User not found." });
    }

    await clearUserAvatarFiles(userId);
    return res.json({ user: publicUser(user) });
  } catch (err) {
    console.error("avatar delete failed", err);
    return res.status(500).json({ error: "Could not remove image." });
  }
});

app.get("/api/me", async (req, res) => {
  const userId = readAuthUserId(req);
  if (!userId) {
    return res.status(401).json({ error: "Not authenticated." });
  }

  try {
    const user = await loadPublicUser(userId);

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
