"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { getCurrentSeller } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  removeStoredVehiclePhotos,
  removeVehiclePhotos,
  saveVehiclePhotos,
} from "@/lib/vehicle-photos";
import {
  type VehicleFormState,
  vehicleInputFromFormData,
  vehicleSchema,
} from "@/lib/vehicle-validation";

function slugPart(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function photosFromFormData(formData: FormData) {
  return formData
    .getAll("photos")
    .filter((entry): entry is File => entry instanceof File && entry.size > 0);
}

export async function createVehicle(
  _state: VehicleFormState,
  formData: FormData,
): Promise<VehicleFormState> {
  const user = await getCurrentSeller();
  if (!user?.seller || user.seller.status !== "ACTIVE") {
    return { message: "Debes iniciar sesión como vendedor para publicar." };
  }
  if (!user.seller.whatsapp) {
    return {
      message:
        "Necesitas un WhatsApp en tu perfil antes de publicar el vehículo.",
    };
  }

  const parsed = vehicleSchema.safeParse(vehicleInputFromFormData(formData));
  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors };
  }

  const photos = photosFromFormData(formData);
  const upload = await saveVehiclePhotos(photos);
  if ("error" in upload) {
    return { errors: { photos: [upload.error] } };
  }

  const data = parsed.data;
  const slug = `${slugPart(data.make)}-${slugPart(data.model)}-${data.year}-${randomUUID().slice(0, 8)}`;

  try {
    await prisma.vehicle.create({
      data: {
        sellerId: user.seller.id,
        cityId: user.seller.cityId,
        neighborhoodId: user.seller.neighborhoodId,
        slug,
        status: "PUBLISHED",
        publishedAt: new Date(),
        vehicleType: data.vehicleType,
        condition: data.condition,
        make: data.make,
        model: data.model,
        trim: data.trim,
        year: data.year,
        bodyType: data.vehicleType === "MOTORCYCLE" ? undefined : data.bodyType,
        description: data.description,
        mileageKm: data.mileageKm,
        fuelType: data.fuelType,
        transmission: data.transmission,
        drivetrain:
          data.vehicleType === "MOTORCYCLE" ? undefined : data.drivetrain,
        exteriorColor: data.exteriorColor,
        interiorColor:
          data.vehicleType === "MOTORCYCLE" ? undefined : data.interiorColor,
        doors: data.vehicleType === "MOTORCYCLE" ? undefined : data.doors,
        seats: data.vehicleType === "MOTORCYCLE" ? undefined : data.seats,
        licensePlate: data.licensePlate,
        price: data.price,
        isNegotiable: data.isNegotiable,
        acceptsTrade: data.acceptsTrade,
        relevantLinks: data.relevantLinks,
        photos: {
          create: upload.photos.map((photo, index) => ({
            url: photo.url,
            sortOrder: index,
            isPrimary: index === 0,
            altText: `${data.make} ${data.model} ${data.year}`,
          })),
        },
      },
    });
  } catch {
    await removeVehiclePhotos(upload.photos);
    return {
      message:
        "No pudimos publicar el vehículo. Tus fotos no se guardaron; intenta de nuevo.",
    };
  }

  revalidatePath("/vehiculos");
  redirect("/vehiculos");
}

export async function updateVehicle(
  vehicleId: string,
  _state: VehicleFormState,
  formData: FormData,
): Promise<VehicleFormState> {
  const user = await getCurrentSeller();
  if (!user?.seller || user.seller.status !== "ACTIVE") {
    return { message: "Debes iniciar sesión como vendedor para editar." };
  }

  const existing = await prisma.vehicle.findFirst({
    where: { id: vehicleId, sellerId: user.seller.id },
    select: {
      id: true,
      photos: { select: { url: true } },
    },
  });
  if (!existing) {
    return { message: "No encontramos una publicación tuya con ese código." };
  }

  const parsed = vehicleSchema.safeParse(vehicleInputFromFormData(formData));
  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors };
  }

  const newFiles = photosFromFormData(formData);
  const upload =
    newFiles.length > 0 ? await saveVehiclePhotos(newFiles) : undefined;
  if (upload && "error" in upload) {
    return { errors: { photos: [upload.error] } };
  }

  const data = parsed.data;
  const newPhotos = upload && "photos" in upload ? upload.photos : undefined;

  try {
    await prisma.vehicle.update({
      where: { id: existing.id },
      data: {
        vehicleType: data.vehicleType,
        condition: data.condition,
        make: data.make,
        model: data.model,
        trim: data.trim,
        year: data.year,
        bodyType: data.vehicleType === "MOTORCYCLE" ? null : data.bodyType,
        description: data.description,
        mileageKm: data.mileageKm,
        fuelType: data.fuelType,
        transmission: data.transmission,
        drivetrain: data.vehicleType === "MOTORCYCLE" ? null : data.drivetrain,
        exteriorColor: data.exteriorColor,
        interiorColor:
          data.vehicleType === "MOTORCYCLE" ? null : data.interiorColor,
        doors: data.vehicleType === "MOTORCYCLE" ? null : data.doors,
        seats: data.vehicleType === "MOTORCYCLE" ? null : data.seats,
        licensePlate: data.licensePlate,
        price: data.price,
        isNegotiable: data.isNegotiable,
        acceptsTrade: data.acceptsTrade,
        relevantLinks: data.relevantLinks,
        photos: newPhotos
          ? {
              deleteMany: {},
              create: newPhotos.map((photo, index) => ({
                url: photo.url,
                sortOrder: index,
                isPrimary: index === 0,
                altText: `${data.make} ${data.model} ${data.year}`,
              })),
            }
          : undefined,
      },
    });
  } catch {
    if (newPhotos) {
      await removeVehiclePhotos(newPhotos);
    }
    return {
      message: "No pudimos actualizar la publicación. Intenta de nuevo.",
    };
  }

  if (newPhotos) {
    try {
      await removeStoredVehiclePhotos(existing.photos.map(({ url }) => url));
    } catch {
      // The database already points to the new photos. Old-file cleanup is
      // best-effort and must not make a successful update look like a failure.
    }
  }

  revalidatePath("/vehiculos");
  redirect("/vehiculos");
}
