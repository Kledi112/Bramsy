export type AuthUser = {
  userId: number;
  fullName: string;
  email: string;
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

export function getStoredUser(): AuthUser | null {
  clearLegacyToken();
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
}

function cacheUser(user: AuthUser) {
  localStorage.setItem(USER_KEY, JSON.stringify(user));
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

  cacheUser(data.user);
  return data.user;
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
  cacheUser(data.user);
  return data.user;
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
