import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import type { Identity } from "@icp-sdk/core/agent";
import { type ReactNode, createContext, useContext } from "react";

interface AuthContextValue {
  isLoggedIn: boolean;
  identity: Identity | null;
  login: () => void;
  logout: () => void;
  loginStatus: string;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const { identity, login, clear, loginStatus, isLoginSuccess } =
    useInternetIdentity();

  const isLoggedIn =
    isLoginSuccess &&
    identity != null &&
    !identity.getPrincipal().isAnonymous();

  return (
    <AuthContext.Provider
      value={{
        isLoggedIn,
        identity: identity ?? null,
        login,
        logout: clear,
        loginStatus,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
