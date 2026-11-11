"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

import { useAuth } from "../../contexts/auth-context";
import { ApiError } from "../../lib/api-client";

type ParsedErrors = {
  general: string | null;
  fields: Record<string, string[]>;
};

type AuthMethod = "signIn" | "signUp";

function readErrors(error: unknown): ParsedErrors {
  if (
    error instanceof ApiError &&
    typeof error.data === "object" &&
    error.data !== null
  ) {
    const fields: Record<string, string[]> = {};
    const general: string[] = [];

    for (const [key, value] of Object.entries(
      error.data as Record<string, unknown>,
    )) {
      const messages = Array.isArray(value)
        ? value.map(String)
        : [String(value)];

      if (key === "non_field_errors" || key === "detail") {
        general.push(...messages);
      } else {
        fields[key] = messages;
      }
    }

    if (general.length > 0 || Object.keys(fields).length > 0) {
      return {
        general: general.length > 0 ? general.join(" ") : null,
        fields,
      };
    }
  }

  return {
    general: "Something went wrong. Please try again.",
    fields: {},
  };
}

function FieldError({ messages }: { messages?: string[] }) {
  if (!messages || messages.length === 0) return null;

  return (
    <p className="mt-1 text-sm text-red-700" role="alert">
      {messages.join(" ")}
    </p>
  );
}

function FormAlert({ message }: { message: string | null }) {
  if (!message) return null;

  return (
    <p
      className="mb-4 rounded-md bg-red-50 px-4 py-3 text-sm text-red-800"
      role="alert"
    >
      {message}
    </p>
  );
}

const inputClass =
  "mb-1 w-full rounded-md border border-[#cfcfcf] bg-white px-4 py-3 text-base disabled:opacity-60";

const labelClass = "mb-1 mt-4 block text-sm font-medium";

const primaryButton =
  "mt-6 w-full rounded-full bg-[#17110A] px-6 py-4 text-sm font-medium uppercase tracking-widest text-[#FCC542] disabled:opacity-60";

const cardClass =
  "w-full rounded-md border border-[#e3e3e3] bg-white p-5 shadow-2xl sm:p-7";

export default function LoginPage() {
  const { user, isLoading, sessionError, login, register, logout } = useAuth();
  const router = useRouter();

  const [busy, setBusy] = useState(false);
  const [signInErrors, setSignInErrors] = useState<ParsedErrors | null>(null);
  const [signUpErrors, setSignUpErrors] = useState<ParsedErrors | null>(null);
  const [accountError, setAccountError] = useState<string | null>(null);
  const [method, setMethod] = useState<AuthMethod>("signUp");

  function switchMethod(next: AuthMethod) {
    setSignInErrors(null);
    setSignUpErrors(null);
    setMethod(next);
  }

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (busy) return;

    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") ?? "");
    const password = String(form.get("password") ?? "");

    setBusy(true);
    setSignInErrors(null);

    try {
      await login({ email, password });
      router.replace("/");
    } catch (error) {
      setSignInErrors(readErrors(error));
    } finally {
      setBusy(false);
    }
  }

  async function handleRegister(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (busy) return;

    const form = new FormData(event.currentTarget);
    const full_name = String(form.get("full_name") ?? "");
    const email = String(form.get("email") ?? "");
    const phone = String(form.get("phone_number") ?? "").trim();
    const password = String(form.get("password") ?? "");

    setBusy(true);
    setSignUpErrors(null);

    try {
      await register({
        full_name,
        email,
        phone_number: phone === "" ? undefined : phone,
        password,
      });
      router.replace("/");
    } catch (error) {
      setSignUpErrors(readErrors(error));
    } finally {
      setBusy(false);
    }
  }

  async function handleLogout() {
    if (busy) return;

    setBusy(true);
    setAccountError(null);

    try {
      await logout();
    } catch (error) {
      setAccountError(readErrors(error).general);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-[1280px] flex-col items-center justify-center px-4 py-10 sm:px-6 md:px-10">
      <h1 className="mb-6 text-center font-serif text-3xl font-medium sm:text-4xl md:mb-8 md:text-5xl">
        {method === "signIn"
          ? "Sign in to your account"
          : "Create a new account"}
      </h1>

      {sessionError && (
        <div className="w-full max-w-md">
          <FormAlert message={sessionError} />
        </div>
      )}

      {isLoading && !user ? (
        <p className="text-neutral-600">Checking your session…</p>
      ) : user ? (
        <section className={`${cardClass} max-w-md`}>
          <h2 className="mb-3 text-xl font-semibold">You are signed in</h2>
          <p className="text-neutral-700">{user.full_name}</p>
          <p className="text-neutral-700">{user.email}</p>
          <p className="mb-2 text-sm text-neutral-500">
            Staff account: {user.is_staff ? "yes" : "no"}
          </p>

          <FormAlert message={accountError} />

          <button
            type="button"
            className={primaryButton}
            onClick={handleLogout}
            disabled={busy}
          >
            {busy ? "Please wait…" : "Sign out"}
          </button>
        </section>
      ) : (
        <div className="w-full max-w-md">
          {method === "signIn" && (
            <section className={cardClass}>
              <h2 className="mb-2 text-xl font-semibold">Sign in</h2>

              <form onSubmit={handleLogin} noValidate>
                <FormAlert message={signInErrors?.general ?? null} />

                <label htmlFor="login-email" className={labelClass}>
                  Email
                </label>
                <input
                  id="login-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  className={inputClass}
                  disabled={busy}
                  required
                />
                <FieldError messages={signInErrors?.fields.email} />

                <label htmlFor="login-password" className={labelClass}>
                  Password
                </label>
                <input
                  id="login-password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  className={inputClass}
                  disabled={busy}
                  required
                />
                <FieldError messages={signInErrors?.fields.password} />

                <button type="submit" className={primaryButton} disabled={busy}>
                  {busy ? "Please wait…" : "Sign in"}
                </button>

                <p className="mt-4 text-center text-sm text-neutral-600">
                  Don&apos;t have an account?{" "}
                  <button
                    type="button"
                    onClick={() => switchMethod("signUp")}
                    className="text-blue-600 hover:text-blue-800"
                  >
                    Sign up
                  </button>
                </p>
              </form>
            </section>
          )}

          {method === "signUp" && (
            <section className={cardClass}>
              <h2 className="mb-2 text-xl font-semibold">Create account</h2>

              <form onSubmit={handleRegister} noValidate>
                <FormAlert message={signUpErrors?.general ?? null} />

                <label htmlFor="reg-name" className={labelClass}>
                  Full name
                </label>
                <input
                  id="reg-name"
                  name="full_name"
                  type="text"
                  autoComplete="name"
                  className={inputClass}
                  disabled={busy}
                  required
                />
                <FieldError messages={signUpErrors?.fields.full_name} />

                <label htmlFor="reg-email" className={labelClass}>
                  Email
                </label>
                <input
                  id="reg-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  className={inputClass}
                  disabled={busy}
                  required
                />
                <FieldError messages={signUpErrors?.fields.email} />

                <label htmlFor="reg-phone" className={labelClass}>
                  Phone (optional)
                </label>
                <input
                  id="reg-phone"
                  name="phone_number"
                  type="tel"
                  autoComplete="tel"
                  className={inputClass}
                  disabled={busy}
                />
                <FieldError messages={signUpErrors?.fields.phone_number} />

                <label htmlFor="reg-password" className={labelClass}>
                  Password
                </label>
                <input
                  id="reg-password"
                  name="password"
                  type="password"
                  autoComplete="new-password"
                  className={inputClass}
                  disabled={busy}
                  required
                />
                <FieldError messages={signUpErrors?.fields.password} />

                <button type="submit" className={primaryButton} disabled={busy}>
                  {busy ? "Please wait…" : "Create account"}
                </button>

                <p className="mt-4 text-center text-sm text-neutral-600">
                  Already have an account?{" "}
                  <button
                    type="button"
                    onClick={() => switchMethod("signIn")}
                    className="text-blue-600 hover:text-blue-800"
                  >
                    Sign in
                  </button>
                </p>
              </form>
            </section>
          )}
        </div>
      )}
    </main>
  );
}
