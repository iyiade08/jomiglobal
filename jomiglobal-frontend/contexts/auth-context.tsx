"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

import {
  authApi,
  type AuthUser,
  type LoginInput,
  type RegisterInput,
} from "../lib/auth-api";

type AuthState = {
  user: AuthUser | null;
  isLoading: boolean;
  sessionError: string | null;
};

type AuthContextValue = AuthState & {
  login: (input: LoginInput) => Promise<void>;
  register: (input: RegisterInput) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function isUnauthenticatedError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "status" in error &&
    typeof error.status === "number" &&
    [401, 403].includes(error.status)
  );
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({
    user: null,
    isLoading: true,
    sessionError: null,
  });

  const revision = useRef(0);
  const mutationInProgress = useRef(false);

  const refreshUser = useCallback(async (signal?: AbortSignal) => {
    if (mutationInProgress.current) return;

    const currentRevision = ++revision.current;

    try {
      const response = await authApi.me(signal);

      if (currentRevision === revision.current && !signal?.aborted) {
        setState({
          user: response.user,
          isLoading: false,
          sessionError: null,
        });
      }
    } catch (error) {
      if (signal?.aborted || currentRevision !== revision.current) {
        return;
      }

      const anonymous = isUnauthenticatedError(error);

      setState((previous) => ({
        user: anonymous ? null : previous.user,
        isLoading: false,
        sessionError: anonymous
          ? null
          : "Unable to check your session. Please try again.",
      }));
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    void Promise.resolve().then(() => {
      if (!controller.signal.aborted) {
        return refreshUser(controller.signal);
      }
    });

    return () => {
      controller.abort();
      revision.current += 1;
    };
  }, [refreshUser]);

  const updateSession = useCallback(
    async (action: () => Promise<AuthUser | null>) => {
      if (mutationInProgress.current) {
        throw new Error("Please wait for the current request.");
      }

      mutationInProgress.current = true;
      const currentRevision = ++revision.current;

      setState((previous) => ({
        ...previous,
        isLoading: true,
        sessionError: null,
      }));

      try {
        const user = await action();

        if (currentRevision === revision.current) {
          setState({
            user,
            isLoading: false,
            sessionError: null,
          });
        }
      } catch (error) {
        if (currentRevision === revision.current) {
          setState((previous) => ({
            ...previous,
            isLoading: false,
          }));
        }

        throw error;
      } finally {
        mutationInProgress.current = false;
      }
    },
    [],
  );

  const login = useCallback(
    (input: LoginInput) =>
      updateSession(async () => (await authApi.login(input)).user),
    [updateSession],
  );

  const register = useCallback(
    (input: RegisterInput) =>
      updateSession(async () => (await authApi.register(input)).user),
    [updateSession],
  );

  const logout = useCallback(
    () =>
      updateSession(async () => {
        await authApi.logout();
        return null;
      }),
    [updateSession],
  );

  return (
    <AuthContext value={{ ...state, login, register, logout, refreshUser }}>
      {children}
    </AuthContext>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (context === undefined) {
    throw new Error("useAuth must be used inside AuthProvider.");
  }

  return context;
}