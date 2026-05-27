// REST API client for the Amanah Spring Boot backend.
// - Reads base URL from VITE_API_URL.
// - Attaches JWT Bearer token from the token store.
// - Normalises errors into a typed ApiError.

import type { ApiError } from "@/types/models";
import { tokenStorage } from "./token-storage";

export const API_BASE_URL: string =
  (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, "") ??
  "http://localhost:8080/api";

export const USE_MOCK_API: boolean =
  (import.meta.env.VITE_USE_MOCK_API as string | undefined) !== "false";

export interface RequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  /** Skip auth header even if a token is present. */
  anonymous?: boolean;
  /** Override base URL for this call. */
  baseUrl?: string;
}

async function parseError(res: Response): Promise<ApiError> {
  let message = res.statusText || `HTTP ${res.status}`;
  let code: string | undefined;
  let details: unknown;
  try {
    const data = await res.json();
    if (data && typeof data === "object") {
      message = (data as { message?: string }).message ?? message;
      code = (data as { code?: string }).code;
      details = data;
    }
  } catch {
    // body wasn't JSON — keep status text
  }
  return { status: res.status, message, code, details };
}

export async function apiFetch<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const { body, anonymous, baseUrl, headers, ...rest } = options;
  const url = `${baseUrl ?? API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;

  const finalHeaders: Record<string, string> = {
    Accept: "application/json",
    ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
    ...((headers as Record<string, string> | undefined) ?? {}),
  };

  if (!anonymous) {
    const token = tokenStorage.getAccessToken();
    if (token) finalHeaders.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(url, {
    ...rest,
    headers: finalHeaders,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    const err = await parseError(res);
    if (err.status === 401) tokenStorage.clear();
    throw err;
  }

  if (res.status === 204) return undefined as T;
  const ct = res.headers.get("content-type") ?? "";
  if (ct.includes("application/json")) return (await res.json()) as T;
  return (await res.text()) as unknown as T;
}

export const api = {
  get: <T>(path: string, opts?: RequestOptions) =>
    apiFetch<T>(path, { ...opts, method: "GET" }),
  post: <T>(path: string, body?: unknown, opts?: RequestOptions) =>
    apiFetch<T>(path, { ...opts, method: "POST", body }),
  put: <T>(path: string, body?: unknown, opts?: RequestOptions) =>
    apiFetch<T>(path, { ...opts, method: "PUT", body }),
  patch: <T>(path: string, body?: unknown, opts?: RequestOptions) =>
    apiFetch<T>(path, { ...opts, method: "PATCH", body }),
  delete: <T>(path: string, opts?: RequestOptions) =>
    apiFetch<T>(path, { ...opts, method: "DELETE" }),
};
