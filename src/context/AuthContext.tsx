import { createContext, useContext, useState, type ReactNode } from "react";

export interface PharmacyProfile {
  pharmacyName: string;
  pharmacistName: string;
  email: string;
  phone?: string;
  location: string;
  latitude: number;
  longitude: number;
}

interface AuthContextValue {
  /** The signed-in pharmacy, or null when signed out */
  profile: PharmacyProfile | null;
  /** Returns "duplicate" when the email already has an account */
  register: (profile: PharmacyProfile, password: string) => Promise<"ok" | "duplicate">;
  /** Returns false when credentials don't match a stored account */
  signIn: (email: string, password: string) => Promise<boolean>;
  signOut: () => void;
}

/**
 * MVP authentication backed by this browser's localStorage (no backend yet).
 * Passwords are stored only as SHA-256 hashes — never in plaintext.
 * Replace register / signIn / signOut with API calls when the backend is ready —
 * the rest of the app only reads `profile`.
 */
const ACCOUNTS_KEY = "sanad-accounts";
const SESSION_KEY = "sanad-session";

const AuthContext = createContext<AuthContextValue | null>(null);

interface StoredAccount {
  profile: PharmacyProfile;
  passwordHash: string;
}

type Accounts = Record<string, StoredAccount>;

async function hashPassword(password: string, salt: string): Promise<string> {
  const data = new TextEncoder().encode(`${salt}:${password}`);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

function readAccounts(): Accounts {
  try {
    const raw = JSON.parse(localStorage.getItem(ACCOUNTS_KEY) ?? "{}") as Accounts;
    // Tolerate the old format where the profile was stored without a hash
    return Object.fromEntries(
      Object.entries(raw).map(([k, v]) => [
        k,
        "passwordHash" in v ? v : ({ profile: v as unknown as PharmacyProfile, passwordHash: "" } as StoredAccount),
      ]),
    );
  } catch {
    return {};
  }
}

function writeAccounts(accounts: Accounts) {
  try {
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch {
    /* storage unavailable */
  }
}

function readSession(): PharmacyProfile | null {
  try {
    const email = localStorage.getItem(SESSION_KEY);
    if (!email) return null;
    const account = readAccounts()[email];
    return account?.passwordHash ? account.profile : null;
  } catch {
    return null;
  }
}

const key = (email: string) => email.trim().toLowerCase();

export function AuthProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<PharmacyProfile | null>(readSession);

  const register: AuthContextValue["register"] = async (p, password) => {
    const accounts = readAccounts();
    const k = key(p.email);
    if (accounts[k]?.passwordHash) return "duplicate";

    accounts[k] = { profile: p, passwordHash: await hashPassword(password, k) };
    writeAccounts(accounts);
    try {
      localStorage.setItem(SESSION_KEY, k);
    } catch {
      /* storage unavailable: session lasts until refresh */
    }
    setProfile(p);
    return "ok";
  };

  const signIn: AuthContextValue["signIn"] = async (email, password) => {
    const account = readAccounts()[key(email)];
    if (!account?.passwordHash) return false;
    if ((await hashPassword(password, key(email))) !== account.passwordHash) return false;

    try {
      localStorage.setItem(SESSION_KEY, key(email));
    } catch {
      /* ignore */
    }
    setProfile(account.profile);
    return true;
  };

  const signOut = () => {
    try {
      localStorage.removeItem(SESSION_KEY);
    } catch {
      /* ignore */
    }
    setProfile(null);
  };

  return <AuthContext.Provider value={{ profile, register, signIn, signOut }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}
