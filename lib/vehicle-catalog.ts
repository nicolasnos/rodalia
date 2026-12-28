import "server-only";

import { prisma } from "@/lib/prisma";

export function getVehicleDepartments() {
  return prisma.department.findMany({
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
      cities: {
        orderBy: { name: "asc" },
        select: { id: true, name: true },
      },
    },
  });
}
