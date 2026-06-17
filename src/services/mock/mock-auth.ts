import type {
  AuthSession,
  LoginRequest,
  SignupRequest,
  StatutValidation,
  User,
  RoleSlug,
} from "@/types/models";

const USERS_KEY = "amanah.mock.users";
const SESSION_KEY = "amanah.mock.session";

interface StoredUser extends User {
  password: string;
}

function generateId(): string {
  return (
    Date.now().toString() +
    "-" +
    Math.random().toString(36).substring(2, 11)
  );
}

function read(): StoredUser[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY) ?? "[]") as StoredUser[];
  } catch {
    return [];
  }
}

function write(list: StoredUser[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(USERS_KEY, JSON.stringify(list));
  window.dispatchEvent(new CustomEvent("amanah:users"));
}

function ensureSeed() {
  const list = read();

  if (list.some((u) => u.role === "admin")) return;

  list.push({
    id: "admin-seed",
    name: "Admin AMANAH",
    email: "admin@amanah.ma",
    password: "admin",
    role: "admin",
    createdAt: new Date().toISOString(),
  });

  write(list);
}

function fakeTokens(userId: string) {
  return {
    accessToken: `mock.${btoa(userId)}.${Date.now()}`,
    refreshToken: `mock-refresh.${userId}`,
    tokenType: "Bearer",
    expiresIn: 3600,
  };
}

function persistSession(user: User) {
  if (typeof window === "undefined") return;
  localStorage.setItem(SESSION_KEY, JSON.stringify(user));
}

function readSession(): User | null {
  if (typeof window === "undefined") return null;

  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as User) : null;
  } catch {
    return null;
  }
}

export const mockAuth = {
  async login({ email, password }: LoginRequest): Promise<AuthSession> {
    ensureSeed();

    const users = read();

    let u = users.find(
      (x) => x.email.toLowerCase() === email.toLowerCase()
    );

    if (!u) {
      const role: RoleSlug = "famille";

      u = {
        id: generateId(),
        name: email.split("@")[0].replace(/\./g, " "),
        email,
        password,
        role,
        createdAt: new Date().toISOString(),
      };

      write([...users, u]);
    } else if (u.password && u.password !== password) {
      throw { status: 401, message: "Identifiants invalides" };
    }

    if (u.suspended) {
      throw { status: 403, message: "Compte suspendu" };
    }

    const { password: _pw, ...user } = u;

    persistSession(user);

    return {
      user,
      tokens: fakeTokens(u.id),
    };
  },

  async signup(payload: SignupRequest & Partial<User>): Promise<AuthSession> {
    ensureSeed();

    const users = read();

    if (
      users.some(
        (x) => x.email.toLowerCase() === payload.email.toLowerCase()
      )
    ) {
      throw {
        status: 409,
        message: "Cet email est déjà utilisé",
      };
    }

    const requiresValidation =
      payload.role === "famille" ||
      payload.role === "beneficiaire";

    const u: StoredUser = {
      id: generateId(),
      name: payload.name,
      email: payload.email,
      password: payload.password,
      role: payload.role,
      city: payload.city,
      phone: payload.phone,
      specialite: payload.specialite,
      zoneIntervention: payload.zoneIntervention,
      disponibilite: payload.disponibilite,
      description: payload.description,
      notesMedicales: payload.notesMedicales,
      relation: payload.relation,
      documentUrl: payload.documentUrl,
      statutValidation: requiresValidation
        ? "EN_ATTENTE"
        : payload.statutValidation,
      createdAt: new Date().toISOString(),
    };

    write([...users, u]);

    const { password: _pw, ...user } = u;

    persistSession(user);

    return {
      user,
      tokens: fakeTokens(u.id),
    };
  },

  async me(): Promise<User | null> {
    return readSession();
  },

  async updateProfile(patch: Partial<User>): Promise<User> {
    const cur = readSession();

    if (!cur) {
      throw {
        status: 401,
        message: "Non authentifié",
      };
    }

    const next = {
      ...cur,
      ...patch,
    };

    persistSession(next);

    const users = read().map((u) =>
      u.id === cur.id ? { ...u, ...patch } : u
    );

    write(users);

    return next;
  },

  async listUsers(): Promise<User[]> {
    ensureSeed();

    return read().map(({ password: _p, ...u }) => u);
  },

  async suspendUser(
    id: string,
    suspended: boolean
  ): Promise<User> {
    const list = read().map((u) =>
      u.id === id ? { ...u, suspended } : u
    );

    write(list);

    const u = list.find((x) => x.id === id);

    if (!u) {
      throw {
        status: 404,
        message: "Utilisateur introuvable",
      };
    }

    const { password: _pw, ...rest } = u;

    return rest;
  },

  async validateUser(id: string): Promise<User> {
    const list = read().map((u) =>
      u.id === id
        ? {
            ...u,
            statutValidation: "VALIDE" as StatutValidation,
            refusalReason: undefined,
          }
        : u
    );

    write(list);

    const u = list.find((x) => x.id === id);

    if (!u) {
      throw {
        status: 404,
        message: "Utilisateur introuvable",
      };
    }

    const { password: _pw, ...rest } = u;

    const cur = readSession();

    if (cur && cur.id === id) {
      persistSession(rest);
    }

    return rest;
  },

  async rejectUser(
    id: string,
    reason?: string
  ): Promise<User> {
    const list = read().map((u) =>
      u.id === id
        ? {
            ...u,
            statutValidation: "REFUSE" as StatutValidation,
            refusalReason: reason,
          }
        : u
    );

    write(list);

    const u = list.find((x) => x.id === id);

    if (!u) {
      throw {
        status: 404,
        message: "Utilisateur introuvable",
      };
    }

    const { password: _pw, ...rest } = u;

    const cur = readSession();

    if (cur && cur.id === id) {
      persistSession(rest);
    }

    return rest;
  },

  async deleteUser(id: string): Promise<void> {
    write(read().filter((u) => u.id !== id));
  },

  async logout(): Promise<void> {
    if (typeof window !== "undefined") {
      localStorage.removeItem(SESSION_KEY);
    }
  },
};