"use server";

import { redirect } from "next/navigation";

import {
  type AuthFormState,
  loginSchema,
  registerSchema,
} from "@/lib/auth-validation";
import { hashPassword, verifyPassword } from "@/lib/password";
import { prisma } from "@/lib/prisma";
import { createSession, deleteSession } from "@/lib/session";

const INVALID_CREDENTIALS =
  "No pudimos iniciar sesión con ese correo y contraseña.";
const DUMMY_PASSWORD_HASH = `scrypt$${"0".repeat(32)}$${"0".repeat(128)}`;

export async function registerSeller(
  _state: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const parsed = registerSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
    displayName: formData.get("displayName"),
    whatsapp: formData.get("whatsapp"),
    sellerType: formData.get("sellerType"),
    cityId: formData.get("cityId"),
  });

  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors };
  }

  const data = parsed.data;
  const [existingUser, city] = await Promise.all([
    prisma.user.findUnique({
      where: { email: data.email },
      select: { id: true },
    }),
    prisma.city.findUnique({
      where: { id: data.cityId },
      select: { id: true },
    }),
  ]);

  if (existingUser) {
    return {
      errors: { email: ["Ya existe una cuenta con este correo."] },
    };
  }

  if (!city) {
    return { errors: { cityId: ["La ciudad elegida ya no está disponible."] } };
  }

  const passwordHash = await hashPassword(data.password);

  try {
    const user = await prisma.user.create({
      data: {
        email: data.email,
        passwordHash,
        seller: {
          create: {
            displayName: data.displayName,
            whatsapp: data.whatsapp,
            type: data.sellerType,
            cityId: data.cityId,
          },
        },
      },
      select: { id: true },
    });

    await createSession(user.id);
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      return {
        errors: { email: ["Ya existe una cuenta con este correo."] },
      };
    }

    throw error;
  }

  redirect("/cuenta");
}

export async function loginSeller(
  _state: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors };
  }

  const user = await prisma.user.findUnique({
    where: { email: parsed.data.email },
    select: { id: true, passwordHash: true, status: true, seller: true },
  });
  const passwordMatches = await verifyPassword(
    parsed.data.password,
    user?.passwordHash ?? DUMMY_PASSWORD_HASH,
  );

  if (!user || user.status !== "ACTIVE" || !user.seller || !passwordMatches) {
    return { message: INVALID_CREDENTIALS };
  }

  await createSession(user.id);
  redirect("/cuenta");
}

export async function logoutSeller() {
  await deleteSession();
  redirect("/entrar");
}
