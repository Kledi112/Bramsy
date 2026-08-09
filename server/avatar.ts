import { mkdir, readdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const uploadsRoot = path.join(rootDir, "uploads");
export const avatarsDir = path.join(uploadsRoot, "avatars");

const MIME_TO_EXT = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
} as const;

type AllowedMime = keyof typeof MIME_TO_EXT;

const DATA_URL_RE =
  /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/]+={0,2})$/;

const MAX_BYTES = 1_000_000;

export function parseAvatarDataUrl(image: string): {
  mime: AllowedMime;
  buffer: Buffer;
  ext: string;
} {
  const match = DATA_URL_RE.exec(image.trim());
  if (!match) {
    throw new Error("Use a JPEG, PNG, or WebP image.");
  }

  const mime = match[1] as AllowedMime;
  const buffer = Buffer.from(match[2]!, "base64");
  if (buffer.byteLength === 0) {
    throw new Error("Image file is empty.");
  }
  if (buffer.byteLength > MAX_BYTES) {
    throw new Error("Image must be 1 MB or smaller.");
  }

  return { mime, buffer, ext: MIME_TO_EXT[mime] };
}

export async function ensureAvatarsDir() {
  await mkdir(avatarsDir, { recursive: true });
}

export function avatarPublicPath(userId: number, ext: string) {
  return `/uploads/avatars/${userId}.${ext}`;
}

export async function saveUserAvatar(
  userId: number,
  buffer: Buffer,
  ext: string,
) {
  await ensureAvatarsDir();
  await clearUserAvatarFiles(userId);
  const filePath = path.join(avatarsDir, `${userId}.${ext}`);
  await writeFile(filePath, buffer);
  return avatarPublicPath(userId, ext);
}

export async function clearUserAvatarFiles(userId: number) {
  await ensureAvatarsDir();
  const prefix = `${userId}.`;
  const files = await readdir(avatarsDir);
  await Promise.all(
    files
      .filter((file) => file.startsWith(prefix))
      .map((file) => unlink(path.join(avatarsDir, file)).catch(() => undefined)),
  );
}
