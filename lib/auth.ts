import "server-only";

import { cache } from "react";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

export const getCurrentSeller = cache(async () => {
  const session = await getSession();

  if (!session) {
    return null;
  }

  return prisma.user.findFirst({
    where: {
      id: session.userId,
      status: "ACTIVE",
      seller: { isNot: null },
    },
    select: {
      id: true,
      email: true,
      seller: {
        select: {
          displayName: true,
          whatsapp: true,
          type: true,
          city: {
            select: {
              name: true,
              department: { select: { name: true } },
            },
          },
        },
      },
    },
  });
});
