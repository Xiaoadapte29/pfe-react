// Persists JWT tokens. Uses localStorage; can be swapped for httpOnly cookies
// when the backend is migrated to cookie-based sessions.

import type { AuthTokens } from "@/types/models";

const ACCESS = "amanah.accessToken";
const REFRESH = "amanah.refreshToken";

function safeLocalStorage(): Storage | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export const tokenStorage = {
  getAccessToken(): string | null {
    return safeLocalStorage()?.getItem(ACCESS) ?? null;
  },
  getRefreshToken(): string | null {
    return safeLocalStorage()?.getItem(REFRESH) ?? null;
  },
  set(tokens: AuthTokens) {
    const ls = safeLocalStorage();
    if (!ls) return;
    ls.setItem(ACCESS, tokens.accessToken);
    if (tokens.refreshToken) ls.setItem(REFRESH, tokens.refreshToken);
  },
  clear() {
    const ls = safeLocalStorage();
    if (!ls) return;
    ls.removeItem(ACCESS);
    ls.removeItem(REFRESH);
  },
};
