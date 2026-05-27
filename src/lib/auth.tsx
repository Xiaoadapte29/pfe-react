// Auth context — backed by `authService`. No more email-prefix role detection.
// Tokens are managed by `tokenStorage` and attached automatically by the API client.

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { authService } from "@/services/auth.service";
import type { LoginRequest, SignupRequest, User, RoleSlug } from "@/types/models";
import { mockBookings } from "@/services/mock/mock-bookings";
import { USE_MOCK_API } from "@/services/api/client";

// Re-exports kept so existing imports `from "@/lib/auth"` continue to work.
export type Role = RoleSlug;
export type AuthUser = User;

interface AuthCtx {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string, _role?: Role) => Promise<User>;
  signup: (data: SignupRequest) => Promise<User>;
  logout: () => Promise<void>;
  updateProfile: (patch: Partial<User>) => Promise<void>;
}

const Ctx = createContext<AuthCtx | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const u = await authService.me();
        if (!cancelled) setUser(u);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const seedDemoBookings = (u: User) => {
    if (USE_MOCK_API) {
      mockBookings.ensureSeedForUser({ email: u.email, name: u.name, role: u.role });
    }
  };

  const login: AuthCtx["login"] = async (email, password) => {
    const { user: u } = await authService.login({
      email,
      password,
    } as LoginRequest);
    setUser(u);
    seedDemoBookings(u);
    return u;
  };

  const signup: AuthCtx["signup"] = async (data) => {
    const { user: u } = await authService.signup(data);
    setUser(u);
    seedDemoBookings(u);
    return u;
  };

  const logout = async () => {
    await authService.logout();
    setUser(null);
  };

  const updateProfile = async (patch: Partial<User>) => {
    const next = await authService.updateProfile(patch);
    setUser(next);
  };

  return (
    <Ctx.Provider value={{ user, loading, login, signup, logout, updateProfile }}>
      {children}
    </Ctx.Provider>
  );
}

export function useAuth() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useAuth must be inside AuthProvider");
  return c;
}
