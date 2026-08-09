export type AuthUser = {
  userId: number;
  fullName: string;
  email: string;
  avatarUrl: string | null;
};

type AuthResponse = {
  user: AuthUser;
};

type ErrorResponse = {
  error?: string;
};

const USER_KEY = "bramsy_user";

/** Clear legacy token storage from earlier auth versions. */
function clearLegacyToken() {
  localStorage.removeItem("bramsy_token");
}

function normalizeUser(user: AuthUser): AuthUser {
  return {
    userId: user.userId,
    fullName: user.fullName,
    email: user.email,
    avatarUrl: user.avatarUrl ?? null,
  };
}

export function getStoredUser(): AuthUser | null {
  clearLegacyToken();
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return normalizeUser(JSON.parse(raw) as AuthUser);
  } catch {
    return null;
  }
}

function cacheUser(user: AuthUser) {
  localStorage.setItem(USER_KEY, JSON.stringify(normalizeUser(user)));
}

export function clearLocalSession() {
  clearLegacyToken();
  localStorage.removeItem(USER_KEY);
}

async function parseJson<T>(res: Response): Promise<T & ErrorResponse> {
  return (await res.json().catch(() => ({}))) as T & ErrorResponse;
}

async function postAuth(
  path: "/api/auth/signup" | "/api/auth/signin",
  body: Record<string, string>,
): Promise<AuthUser> {
  const res = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(body),
  });

  const data = await parseJson<AuthResponse>(res);
  if (!res.ok) {
    throw new Error(data.error ?? "Request failed.");
  }
  if (!data.user) {
    throw new Error("Invalid server response.");
  }

  const user = normalizeUser(data.user);
  cacheUser(user);
  return user;
}

export function signUp(input: {
  fullName: string;
  email: string;
  password: string;
}) {
  return postAuth("/api/auth/signup", input);
}

export function signIn(input: { email: string; password: string }) {
  return postAuth("/api/auth/signin", input);
}

/** Confirm session with the server (HttpOnly cookie). */
export async function fetchMe(): Promise<AuthUser | null> {
  const res = await fetch("/api/me", { credentials: "include" });
  if (!res.ok) {
    clearLocalSession();
    return null;
  }
  const data = await parseJson<AuthResponse>(res);
  if (!data.user) {
    clearLocalSession();
    return null;
  }
  const user = normalizeUser(data.user);
  cacheUser(user);
  return user;
}

export async function changePassword(input: {
  currentPassword: string;
  newPassword: string;
}) {
  const res = await fetch("/api/auth/change-password", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(input),
  });
  const data = await parseJson<{ ok?: boolean }>(res);
  if (!res.ok) {
    throw new Error(data.error ?? "Could not change password.");
  }
}

function readFileAsDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result);
      else reject(new Error("Could not read image."));
    };
    reader.onerror = () => reject(new Error("Could not read image."));
    reader.readAsDataURL(file);
  });
}

export async function uploadAvatar(file: File): Promise<AuthUser> {
  if (!file.type.startsWith("image/")) {
    throw new Error("Choose a JPEG, PNG, or WebP image.");
  }
  if (file.size > 1_000_000) {
    throw new Error("Image must be 1 MB or smaller.");
  }

  const image = await readFileAsDataUrl(file);
  const res = await fetch("/api/me/avatar", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ image }),
  });
  const data = await parseJson<AuthResponse>(res);
  if (!res.ok) {
    throw new Error(data.error ?? "Could not upload image.");
  }
  if (!data.user) {
    throw new Error("Invalid server response.");
  }
  const user = normalizeUser(data.user);
  cacheUser(user);
  return user;
}

export async function removeAvatar(): Promise<AuthUser> {
  const res = await fetch("/api/me/avatar", {
    method: "DELETE",
    credentials: "include",
  });
  const data = await parseJson<AuthResponse>(res);
  if (!res.ok) {
    throw new Error(data.error ?? "Could not remove image.");
  }
  if (!data.user) {
    throw new Error("Invalid server response.");
  }
  const user = normalizeUser(data.user);
  cacheUser(user);
  return user;
}

export async function signOut() {
  try {
    await fetch("/api/auth/signout", {
      method: "POST",
      credentials: "include",
    });
  } finally {
    clearLocalSession();
  }
}
