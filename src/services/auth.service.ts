  // Auth service — REST endpoints (Spring Boot):
  //   POST /auth/login       { email, password }   -> { user, tokens }
  //   POST /auth/signup      SignupRequest          -> { user, tokens }
  //   POST /auth/logout                              -> 204
  //   GET  /auth/me                                  -> User
  //   PATCH /users/me        Partial<User>           -> User
  //
  // When VITE_USE_MOCK_API is true, falls back to the in-memory mock adapter.

  import { api, USE_MOCK_API } from "./api/client";
  import { tokenStorage } from "./api/token-storage";
  import type {
    AuthSession,
    LoginRequest,
    SignupRequest,
    User,
  } from "@/types/models";
  import { mockAuth } from "./mock/mock-auth";

  export const authService = {
    async login(payload: LoginRequest): Promise<AuthSession> {
      const session = USE_MOCK_API
        ? await mockAuth.login(payload)
        : await api.post<AuthSession>("/auth/login", payload, { anonymous: true });
      tokenStorage.set(session.tokens);
      return session;
    },

   async signup(payload: SignupRequest): Promise<AuthSession> {

const body = {
...payload,
role: payload.role.toUpperCase()
};

const session =
USE_MOCK_API
? await mockAuth.signup(payload)
: await api.post<AuthSession>("/auth/signup", body, { anonymous: true });

tokenStorage.set(session.tokens);

return session;
},

    async me(): Promise<User | null> {
      if (!tokenStorage.getAccessToken()) return null;
      try {
        return USE_MOCK_API
          ? await mockAuth.me()
          : await api.get<User>("/auth/me");
      } catch {
        return null;
      }
    },

    async updateProfile(patch: Partial<User>): Promise<User> {
      return USE_MOCK_API
        ? await mockAuth.updateProfile(patch)
        : await api.patch<User>("/users/me", patch);
    },

    async logout(): Promise<void> {
      try {
        if (!USE_MOCK_API) await api.post<void>("/auth/logout");
      } catch {
        // ignore — clear local state anyway
      } finally {
        tokenStorage.clear();
        if (USE_MOCK_API) await mockAuth.logout();
      }
    },

    // -------- Admin user management --------
    async listUsers(): Promise<User[]> {
      return USE_MOCK_API ? mockAuth.listUsers() : api.get<User[]>("/admin/users");
    },
    async suspendUser(id: string, suspended: boolean): Promise<User> {
      return USE_MOCK_API
        ? mockAuth.suspendUser(id, suspended)
        : api.patch<User>(`/admin/users/${id}`, { suspended });
    },
    async deleteUser(id: string): Promise<void> {
      return USE_MOCK_API
        ? mockAuth.deleteUser(id)
        : api.delete<void>(`/admin/users/${id}`);
    },
    async validateUser(id: string): Promise<User> {
      const u = USE_MOCK_API
        ? await mockAuth.validateUser(id)
        : await api.post<User>(`/admin/users/${id}/validate`);
      // Fire-and-forget notification.
      try {
        const { notificationsService } = await import("./notifications.service");
        await notificationsService.push({
          userId: id,
          type: "SYSTEM",
          title: "Identité vérifiée ✓",
          message: "Votre pièce d'identité a été validée. Vous pouvez désormais utiliser AMANAH pleinement.",
        });
      } catch { /* ignore */ }
      return u;
    },
    async rejectUser(id: string, reason?: string): Promise<User> {
      const u = USE_MOCK_API
        ? await mockAuth.rejectUser(id, reason)
        : await api.post<User>(`/admin/users/${id}/reject`, { reason });
      try {
        const { notificationsService } = await import("./notifications.service");
        await notificationsService.push({
          userId: id,
          type: "SYSTEM",
          title: "Document refusé",
          message: reason
            ? `Pièce d'identité refusée : ${reason}`
            : "Votre pièce d'identité a été refusée. Merci de soumettre un nouveau document.",
        });
      } catch { /* ignore */ }
      return u;
    },
  };
