"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { jwtDecode } from "jwt-decode";
import { generateCodeChallenge, generateCodeVerifier, randomState } from "./pkce";

type TokenPayload = { sub: string; realm_access?: { roles?: string[] } } & Record<string, any>;

type Session = { user: { id: string } | null; roles: string[]; token: string | null };

type AuthContextType = Session & {
  login: () => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [payload, setPayload] = useState<TokenPayload | null>(null);
  const refreshTimer = useRef<number | null>(null);

  const roles = useMemo(() => payload?.realm_access?.roles ?? [], [payload]);
  const user = useMemo(() => (payload?.sub ? { id: payload.sub } : null), [payload]);

  const keycloakBase = process.env.NEXT_PUBLIC_KEYCLOAK_URL!;
  const realm = process.env.NEXT_PUBLIC_KEYCLOAK_REALM!;
  const clientId = process.env.NEXT_PUBLIC_KEYCLOAK_CLIENT_ID!;
  const redirectUri = typeof window !== "undefined" ? window.location.origin + "/" : "";

  const login = useCallback(async () => {
    const verifier = await generateCodeVerifier();
    const challenge = await generateCodeChallenge(verifier);
    const state = randomState();
    sessionStorage.setItem("pkce_verifier", verifier);
    sessionStorage.setItem("oauth_state", state);
    const authUrl = new URL(`${keycloakBase}/realms/${realm}/protocol/openid-connect/auth`);
    authUrl.searchParams.set("client_id", clientId);
    authUrl.searchParams.set("response_type", "code");
    authUrl.searchParams.set("redirect_uri", redirectUri);
    authUrl.searchParams.set("scope", "openid profile email");
    authUrl.searchParams.set("code_challenge", challenge);
    authUrl.searchParams.set("code_challenge_method", "S256");
    authUrl.searchParams.set("state", state);
    window.location.href = authUrl.toString();
  }, [clientId, keycloakBase, realm, redirectUri]);

  const exchangeCode = useCallback(async (code: string, state: string) => {
    const expected = sessionStorage.getItem("oauth_state");
    if (!expected || expected !== state) throw new Error("state mismatch");
    const verifier = sessionStorage.getItem("pkce_verifier")!;
    const tokenUrl = `${keycloakBase}/realms/${realm}/protocol/openid-connect/token`;
    const body = new URLSearchParams();
    body.set("grant_type", "authorization_code");
    body.set("client_id", clientId);
    body.set("code", code);
    body.set("redirect_uri", redirectUri);
    body.set("code_verifier", verifier);
    const res = await fetch(tokenUrl, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body });
    if (!res.ok) throw new Error("token exchange failed");
    const data = await res.json();
    const t = data.access_token as string;
    setToken(t);
    setPayload(jwtDecode<TokenPayload>(t));
    scheduleRefresh(data.expires_in, data.refresh_token);
  }, [clientId, keycloakBase, realm, redirectUri]);

  const scheduleRefresh = useCallback((expiresIn: number, refreshToken?: string) => {
    if (refreshTimer.current) window.clearTimeout(refreshTimer.current);
    // Refresh at 80% of expiry
    const ms = Math.max(10_000, Math.floor(expiresIn * 1000 * 0.8));
    refreshTimer.current = window.setTimeout(async () => {
      try {
        const tokenUrl = `${keycloakBase}/realms/${realm}/protocol/openid-connect/token`;
        const body = new URLSearchParams();
        body.set("grant_type", "refresh_token");
        body.set("client_id", clientId);
        if (refreshToken) body.set("refresh_token", refreshToken);
        const res = await fetch(tokenUrl, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body, credentials: 'include' });
        if (!res.ok) throw new Error('refresh failed');
        const data = await res.json();
        const t = data.access_token as string;
        setToken(t);
        setPayload(jwtDecode<TokenPayload>(t));
        scheduleRefresh(data.expires_in, data.refresh_token);
      } catch (e) {
        console.warn('token refresh failed', e);
      }
    }, ms) as unknown as number;
  }, [clientId, keycloakBase, realm]);

  useEffect(() => {
    const url = new URL(window.location.href);
    const code = url.searchParams.get('code');
    const state = url.searchParams.get('state');
    if (code && state) {
      exchangeCode(code, state).finally(() => {
        url.search = '';
        window.history.replaceState({}, '', url.toString());
      });
    }
    return () => { if (refreshTimer.current) window.clearTimeout(refreshTimer.current); };
  }, [exchangeCode]);

  const value: AuthContextType = {
    user,
    roles,
    token,
    login,
    logout: () => { setToken(null); setPayload(null); },
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useSession(): Session {
  const ctx = useContext(AuthContext);
  if (!ctx) return { user: null, roles: [], token: null };
  const { user, roles, token } = ctx;
  return { user, roles, token };
}

export function withAuth<T>(Component: React.ComponentType<T>) {
  return function Wrapped(props: T) {
    const { user, login } = useContext(AuthContext)!;
    useEffect(() => { if (!user) { void login(); } }, [user, login]);
    if (!user) return null;
    return <Component {...props} />;
  };
}

export function RoleGuard({ roles: need, children }: { roles: string[]; children: React.ReactNode }) {
  const { roles } = useSession();
  const ok = need.some(r => roles.includes(r));
  if (!ok) return null;
  return <>{children}</>;
}
