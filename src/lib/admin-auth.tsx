import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

/* Demo-grade admin auth. Email + password hashed with SHA-256 and stored in
   localStorage. NOT production secure — replace with Lovable Cloud when ready. */

const ACCOUNT_KEY = "kamran_admin_account_v1";
const SESSION_KEY = "kamran_admin_session_v1";

type Account = { email: string; passHash: string };

async function sha256(text: string): Promise<string> {
  const enc = new TextEncoder().encode(text);
  const buf = await crypto.subtle.digest("SHA-256", enc);
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

type AuthContextValue = {
  ready: boolean;
  isAuthed: boolean;
  hasAccount: boolean;
  email: string | null;
  signup: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  login: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [account, setAccount] = useState<Account | null>(null);
  const [session, setSession] = useState<string | null>(null);

  useEffect(() => {
    try {
      const a = localStorage.getItem(ACCOUNT_KEY);
      if (a) setAccount(JSON.parse(a));
      const s = localStorage.getItem(SESSION_KEY);
      if (s) setSession(s);
    } catch {/* ignore */}
    setReady(true);
  }, []);

  const value: AuthContextValue = {
    ready,
    hasAccount: !!account,
    isAuthed: !!session && !!account && session === account.email,
    email: session,
    signup: async (email, password) => {
      if (account) return { ok: false, error: "Account already exists. Please log in." };
      if (!email || !email.includes("@")) return { ok: false, error: "Enter a valid email." };
      if (password.length < 6) return { ok: false, error: "Password must be at least 6 characters." };
      const passHash = await sha256(password);
      const acc = { email: email.toLowerCase().trim(), passHash };
      localStorage.setItem(ACCOUNT_KEY, JSON.stringify(acc));
      localStorage.setItem(SESSION_KEY, acc.email);
      setAccount(acc);
      setSession(acc.email);
      return { ok: true };
    },
    login: async (email, password) => {
      if (!account) return { ok: false, error: "No admin account yet. Create one first." };
      const passHash = await sha256(password);
      if (email.toLowerCase().trim() !== account.email || passHash !== account.passHash) {
        return { ok: false, error: "Incorrect email or password." };
      }
      localStorage.setItem(SESSION_KEY, account.email);
      setSession(account.email);
      return { ok: true };
    },
    logout: () => {
      localStorage.removeItem(SESSION_KEY);
      setSession(null);
    },
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAdminAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAdminAuth must be used within AdminAuthProvider");
  return ctx;
}
