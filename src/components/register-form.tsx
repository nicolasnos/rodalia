"use client";

import { useActionState, useMemo, useState } from "react";

import { registerSeller } from "@/app/actions/auth";
import { authInputClassName } from "@/components/auth-shell";
import { SubmitButton } from "@/components/submit-button";
import type { AuthFormState } from "@/lib/auth-validation";

type DepartmentOption = {
  id: string;
  name: string;
  cities: { id: string; name: string }[];
};

const initialState: AuthFormState = {};

function FieldError({ id, errors }: { id: string; errors?: string[] }) {
  if (!errors?.length) {
    return null;
  }

  return (
    <p id={id} className="text-nota mt-1 text-red-700">
      {errors[0]}
    </p>
  );
}

export function RegisterForm({
  departments,
}: {
  departments: DepartmentOption[];
}) {
  const [state, action] = useActionState(registerSeller, initialState);
  const [departmentId, setDepartmentId] = useState(departments[0]?.id ?? "");
  const cities = useMemo(
    () =>
      departments.find((department) => department.id === departmentId)
        ?.cities ?? [],
    [departmentId, departments],
  );

  return (
    <form action={action} className="flex flex-col gap-5">
      <div>
        <label htmlFor="displayName" className="mb-2 block font-medium">
          Nombre para mostrar
        </label>
        <input
          id="displayName"
          name="displayName"
          autoComplete="name"
          className={authInputClassName}
          aria-describedby="displayName-error"
          required
        />
        <FieldError id="displayName-error" errors={state.errors?.displayName} />
      </div>

      <div>
        <label htmlFor="whatsapp" className="mb-2 block font-medium">
          WhatsApp
        </label>
        <input
          id="whatsapp"
          name="whatsapp"
          type="tel"
          inputMode="numeric"
          autoComplete="tel"
          placeholder="3001234567"
          className={authInputClassName}
          aria-describedby="whatsapp-help whatsapp-error"
          required
        />
        <p id="whatsapp-help" className="text-nota text-secundario mt-1">
          Celular colombiano de 10 dígitos. No será público sin tu permiso.
        </p>
        <FieldError id="whatsapp-error" errors={state.errors?.whatsapp} />
      </div>

      <div>
        <label htmlFor="sellerType" className="mb-2 block font-medium">
          Tipo de vendedor
        </label>
        <select
          id="sellerType"
          name="sellerType"
          className={authInputClassName}
          aria-describedby="sellerType-error"
          defaultValue=""
          required
        >
          <option value="" disabled>
            Elige una opción
          </option>
          <option value="CASUAL">Particular</option>
          <option value="RECURRING">Vendedor recurrente</option>
          <option value="DEALERSHIP">Compraventa o negocio</option>
        </select>
        <FieldError id="sellerType-error" errors={state.errors?.sellerType} />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="department" className="mb-2 block font-medium">
            Departamento
          </label>
          <select
            id="department"
            value={departmentId}
            onChange={(event) => setDepartmentId(event.target.value)}
            className={authInputClassName}
          >
            {departments.map((department) => (
              <option key={department.id} value={department.id}>
                {department.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="cityId" className="mb-2 block font-medium">
            Ciudad o municipio
          </label>
          <select
            id="cityId"
            name="cityId"
            className={authInputClassName}
            aria-describedby="cityId-error"
            defaultValue=""
            key={departmentId}
            required
          >
            <option value="" disabled>
              Elige tu ciudad
            </option>
            {cities.map((city) => (
              <option key={city.id} value={city.id}>
                {city.name}
              </option>
            ))}
          </select>
          <FieldError id="cityId-error" errors={state.errors?.cityId} />
        </div>
      </div>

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
        <FieldError id="email-error" errors={state.errors?.email} />
      </div>

      <div>
        <label htmlFor="password" className="mb-2 block font-medium">
          Contraseña
        </label>
        <input
          id="password"
          name="password"
          type="password"
          minLength={8}
          autoComplete="new-password"
          className={authInputClassName}
          aria-describedby="password-help password-error"
          required
        />
        <p id="password-help" className="text-nota text-secundario mt-1">
          Mínimo 8 caracteres.
        </p>
        <FieldError id="password-error" errors={state.errors?.password} />
      </div>

      <div>
        <label htmlFor="confirmPassword" className="mb-2 block font-medium">
          Confirma tu contraseña
        </label>
        <input
          id="confirmPassword"
          name="confirmPassword"
          type="password"
          minLength={8}
          autoComplete="new-password"
          className={authInputClassName}
          aria-describedby="confirmPassword-error"
          required
        />
        <FieldError
          id="confirmPassword-error"
          errors={state.errors?.confirmPassword}
        />
      </div>

      <SubmitButton pendingLabel="Creando cuenta…">Crear cuenta</SubmitButton>
    </form>
  );
}
