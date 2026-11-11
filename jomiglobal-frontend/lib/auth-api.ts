import { apiFetch } from "./api-client";

export type AuthUser = {
  id: number;
  email: string;
  full_name: string;
  phone_number: string;
  is_staff: boolean;
};

export type LoginInput = {
  email: string;
  password: string;
};

export type RegisterInput = {
  full_name: string;
  email: string;
  phone_number?: string;
  password: string;
};

type AuthResponse = {
  user: AuthUser;
  csrfToken: string;
};

type LogoutResponse = {
  detail: string;
  csrfToken: string;
};

export const authApi = {
  me(signal?: AbortSignal) {
    return apiFetch<{ user: AuthUser }>("/api/auth/me/", {
      signal,
    });
  },

  login(data: LoginInput) {
    return apiFetch<AuthResponse>("/api/auth/login/", {
      method: "POST",
      body: data,
    });
  },

  register(data: RegisterInput) {
    return apiFetch<AuthResponse>("/api/auth/register/", {
      method: "POST",
      body: data,
    });
  },

  logout() {
    return apiFetch<LogoutResponse>("/api/auth/logout/", {
      method: "POST",
    });
  },
};
