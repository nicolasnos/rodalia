"use client";

import { useActionState } from "react";

import { loginSeller } from "@/app/actions/auth";
import { authInputClassName } from "@/components/auth-shell";
import { SubmitButton } from "@/components/submit-button";
import type { AuthFormState } from "@/lib/auth-validation";

const initialState: AuthFormState = {};

export function LoginForm() {
  const [state, action] = useActionState(loginSeller, initialState);

  return (
    <form action={action} className="flex flex-col gap-5">
      {state.message ? (
        <p
          role="alert"
          className="rounded-control text-nota border border-red-200 bg-red-50 px-4 py-3 text-red-800"
        >
          {state.message}
        </p>
      ) : null}

      <div>
        <label htmlFor="email" className="mb-2 block font-medium">
          Correo
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          className={authInputClassName}
          aria-describedby="email-error"
          required
        />
        {state.errors?.email?.[0] ? (
          <p id="email-error" className="text-nota mt-1 text-red-700">
            {state.errors.email[0]}
          </p>
        ) : null}
      </div>

      <div>
        <label htmlFor="password" className="mb-2 block font-medium">
          Contraseña
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          className={authInputClassName}
          aria-describedby="password-error"
          required
        />
        {state.errors?.password?.[0] ? (
          <p id="password-error" className="text-nota mt-1 text-red-700">
            {state.errors.password[0]}
          </p>
        ) : null}
      </div>

      <SubmitButton pendingLabel="Entrando…">Entrar</SubmitButton>
    </form>
  );
}
