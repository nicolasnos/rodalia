"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { getCurrentSeller } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  processVehiclePhoto,
  validatePhotoCount,
  vehiclePhotoObjectKey,
} from "@/lib/vehicle-photos";
import { deleteStorageObjects, putStorageObject } from "@/lib/storage";
import {
  type VehicleFormState,
  type VehicleSubmittedValues,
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

const photoManifestSchema = z.object({
  items: z.array(
    z.discriminatedUnion("kind", [
      z.object({ kind: z.literal("existing"), id: z.uuid() }),
      z.object({ kind: z.literal("new"), index: z.number().int().min(0) }),
    ]),
  ),
  primary: z.string().min(1),
});

type PhotoManifest = z.infer<typeof photoManifestSchema>;

function photoToken(item: PhotoManifest["items"][number]) {
  return item.kind === "existing" ? `existing:${item.id}` : `new:${item.index}`;
}

function failedState(
  state: VehicleFormState,
  values: VehicleSubmittedValues,
  failure: Omit<VehicleFormState, "values" | "revision">,
): VehicleFormState {
  return {
    ...failure,
    values,
    revision: (state.revision ?? 0) + 1,
  };
}

function parsePhotoManifest(
  raw: string,
  files: File[],
  existingIds: Set<string>,
): { manifest: PhotoManifest } | { error: string } {
  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return { error: "Revisa la selección de fotos." };
  }
  const parsed = photoManifestSchema.safeParse(json);
  if (!parsed.success) {
    return { error: "Revisa la selección de fotos." };
  }

  const tokens = parsed.data.items.map(photoToken);
  if (
    new Set(tokens).size !== tokens.length ||
    !tokens.includes(parsed.data.primary)
  ) {
    return { error: "La selección de fotos contiene datos repetidos." };
  }
  if (
    parsed.data.items.some(
      (item) =>
        (item.kind === "existing" && !existingIds.has(item.id)) ||
        (item.kind === "new" && !files[item.index]),
    )
  ) {
    return { error: "Una de las fotos ya no está disponible." };
  }
  const usedNew = parsed.data.items
    .filter((item) => item.kind === "new")
    .map((item) => item.index);
  if (
    usedNew.length !== files.length ||
    new Set(usedNew).size !== files.length
  ) {
    return { error: "Revisa las fotos nuevas antes de guardar." };
  }
  const countError = validatePhotoCount(parsed.data.items.length);
  return countError ? { error: countError } : { manifest: parsed.data };
}

function editableVehicleData(data: z.infer<typeof vehicleSchema>) {
  return {
    vehicleType: data.vehicleType,
    condition: data.condition,
    make: data.make,
    model: data.model,
    trim: data.trim ?? null,
    year: data.year,
    bodyType: data.vehicleType === "MOTORCYCLE" ? null : data.bodyType,
    description: data.description,
    mileageKm: data.mileageKm,
    fuelType: data.fuelType,
    transmission: data.transmission,
    drivetrain:
      data.vehicleType === "MOTORCYCLE" ? null : (data.drivetrain ?? null),
    exteriorColor: data.exteriorColor,
    interiorColor:
      data.vehicleType === "MOTORCYCLE" ? null : (data.interiorColor ?? null),
    doors: data.vehicleType === "MOTORCYCLE" ? null : (data.doors ?? null),
    seats: data.vehicleType === "MOTORCYCLE" ? null : (data.seats ?? null),
    ownersCount: data.ownersCount ?? null,
    licensePlate: data.licensePlate ?? null,
    plateCityId: data.plateCityId ?? null,
    price: data.price,
    isNegotiable: data.isNegotiable,
    acceptsTrade: data.acceptsTrade,
  };
}

async function validateReferences(data: z.infer<typeof vehicleSchema>) {
  const [plateCity, marketplace] = await Promise.all([
    data.plateCityId
      ? prisma.city.findFirst({
          where: {
            id: data.plateCityId,
            departmentId: data.plateDepartmentId,
          },
          select: { id: true },
        })
      : Promise.resolve(null),
    prisma.marketplace.findUnique({
      where: { slug: "other-site", isActive: true },
      select: { id: true },
    }),
  ]);
  if (data.plateCityId && !plateCity) {
    return {
      error: "La ciudad de placa no pertenece al departamento elegido.",
    };
  }
  if (!marketplace) {
    return { error: "No está configurado el destino para enlaces externos." };
  }
  return { marketplaceId: marketplace.id };
}

async function uploadNewPhotos(
  vehicleId: string,
  files: File[],
  make: string,
  model: string,
  year: number,
) {
  const uploaded: Array<{
    id: string;
    objectKey: string;
    contentType: string;
    byteSize: number;
    width: number;
    height: number;
    altText: string;
  }> = [];
  try {
    for (const file of files) {
      const id = randomUUID();
      const objectKey = vehiclePhotoObjectKey(vehicleId, id);
      const processed = await processVehiclePhoto(file);
      await putStorageObject(objectKey, processed.bytes, processed.contentType);
      uploaded.push({
        id,
        objectKey,
        contentType: processed.contentType,
        byteSize: processed.byteSize,
        width: processed.width,
        height: processed.height,
        altText: `${make} ${model} ${year}`,
      });
    }
    return { uploaded };
  } catch (error) {
    await deleteStorageObjects(
      uploaded.map(({ objectKey }) => objectKey),
    ).catch(() => undefined);
    return {
      error:
        error instanceof Error
          ? error.message
          : "No pudimos procesar las fotos.",
    };
  }
}

export async function createVehicle(
  state: VehicleFormState,
  formData: FormData,
): Promise<VehicleFormState> {
  const values = vehicleInputFromFormData(formData);
  const user = await getCurrentSeller();
  if (!user?.seller || user.seller.status !== "ACTIVE") {
    return failedState(state, values, {
      message: "Debes iniciar sesión como vendedor para publicar.",
    });
  }
  if (!user.seller.whatsapp) {
    return failedState(state, values, {
      message:
        "Necesitas un WhatsApp en tu perfil antes de publicar el vehículo.",
    });
  }

  const parsed = vehicleSchema.safeParse(values);
  if (!parsed.success) {
    return failedState(state, values, {
      errors: parsed.error.flatten().fieldErrors,
      message:
        "Conservamos los datos escritos. Por seguridad, vuelve a seleccionar las fotos nuevas.",
    });
  }

  const files = photosFromFormData(formData);
  const selection = parsePhotoManifest(
    parsed.data.photoManifest,
    files,
    new Set(),
  );
  if ("error" in selection) {
    return failedState(state, values, {
      errors: { photos: [selection.error] },
    });
  }

  const data = parsed.data;
  const references = await validateReferences(data);
  if ("error" in references) {
    return failedState(state, values, { message: references.error });
  }
  const vehicleId = randomUUID();
  const upload = await uploadNewPhotos(
    vehicleId,
    files,
    data.make,
    data.model,
    data.year,
  );
  if ("error" in upload) {
    return failedState(state, values, {
      errors: { photos: [upload.error ?? "No pudimos procesar las fotos."] },
    });
  }
  const slug = `${slugPart(data.make)}-${slugPart(data.model)}-${data.year}-${vehicleId.slice(0, 8)}`;

  try {
    await prisma.vehicle.create({
      data: {
        id: vehicleId,
        sellerId: user.seller.id,
        cityId: user.seller.cityId,
        neighborhoodId: user.seller.neighborhoodId,
        slug,
        status: "PUBLISHED",
        publishedAt: new Date(),
        ...editableVehicleData(data),
        externalLinks: {
          create: data.externalLinks.map((url, sortOrder) => ({
            marketplaceId: references.marketplaceId,
            url,
            sortOrder,
          })),
        },
        photos: {
          create: selection.manifest.items.map((item, sortOrder) => {
            const photo =
              upload.uploaded[item.kind === "new" ? item.index : -1];
            if (!photo) {
              throw new Error("INVALID_CREATE_PHOTO_MANIFEST");
            }
            return {
              ...photo,
              sortOrder,
              isPrimary: photoToken(item) === selection.manifest.primary,
            };
          }),
        },
      },
    });
  } catch {
    await deleteStorageObjects(
      upload.uploaded.map(({ objectKey }) => objectKey),
    ).catch(() => undefined);
    return failedState(state, values, {
      message:
        "No pudimos publicar el vehículo. Tus fotos no se guardaron; intenta de nuevo.",
    });
  }

  revalidatePath("/vehiculos");
  redirect("/vehiculos");
}

export async function updateVehicle(
  vehicleId: string,
  state: VehicleFormState,
  formData: FormData,
): Promise<VehicleFormState> {
  const values = vehicleInputFromFormData(formData);
  const user = await getCurrentSeller();
  if (!user?.seller || user.seller.status !== "ACTIVE") {
    return failedState(state, values, {
      message: "Debes iniciar sesión como vendedor para editar.",
    });
  }
  const sellerId = user.seller.id;

  const existing = await prisma.vehicle.findFirst({
    where: { id: vehicleId, sellerId },
    select: {
      id: true,
      status: true,
      photos: { select: { id: true, objectKey: true } },
    },
  });
  if (!existing) {
    return failedState(state, values, {
      message: "No encontramos una publicación tuya con ese código.",
    });
  }
  if (existing.status === "SOLD" || existing.status === "ARCHIVED") {
    return failedState(state, values, {
      message: "Una publicación vendida o archivada ya no se puede editar.",
    });
  }

  const parsed = vehicleSchema.safeParse(values);
  if (!parsed.success) {
    return failedState(state, values, {
      errors: parsed.error.flatten().fieldErrors,
      message:
        "Conservamos los datos escritos y las fotos existentes. Por seguridad, vuelve a seleccionar las fotos nuevas.",
    });
  }

  const files = photosFromFormData(formData);
  const existingIds = new Set(existing.photos.map(({ id }) => id));
  const selection = parsePhotoManifest(
    parsed.data.photoManifest,
    files,
    existingIds,
  );
  if ("error" in selection) {
    return failedState(state, values, {
      errors: { photos: [selection.error] },
    });
  }

  const data = parsed.data;
  const references = await validateReferences(data);
  if ("error" in references) {
    return failedState(state, values, { message: references.error });
  }
  const upload = await uploadNewPhotos(
    vehicleId,
    files,
    data.make,
    data.model,
    data.year,
  );
  if ("error" in upload) {
    return failedState(state, values, {
      errors: { photos: [upload.error ?? "No pudimos procesar las fotos."] },
    });
  }
  const keptIds = new Set(
    selection.manifest.items
      .filter((item) => item.kind === "existing")
      .map((item) => item.id),
  );
  const removed = existing.photos.filter(({ id }) => !keptIds.has(id));
  try {
    await prisma.$transaction(async (transaction) => {
      const changed = await transaction.vehicle.updateMany({
        where: {
          id: existing.id,
          sellerId,
          status: { notIn: ["SOLD", "ARCHIVED"] },
        },
        data: editableVehicleData(data),
      });
      if (changed.count !== 1) {
        throw new Error("VEHICLE_NOT_EDITABLE");
      }

      await transaction.vehicleExternalLink.deleteMany({
        where: { vehicleId: existing.id },
      });
      if (data.externalLinks.length > 0) {
        await transaction.vehicleExternalLink.createMany({
          data: data.externalLinks.map((url, sortOrder) => ({
            vehicleId: existing.id,
            marketplaceId: references.marketplaceId,
            url,
            sortOrder,
          })),
        });
      }

      await transaction.vehiclePhoto.updateMany({
        where: { vehicleId: existing.id },
        data: { sortOrder: { increment: 100 }, isPrimary: false },
      });
      if (removed.length > 0) {
        await transaction.vehiclePhoto.deleteMany({
          where: { id: { in: removed.map(({ id }) => id) } },
        });
      }
      if (upload.uploaded.length > 0) {
        await transaction.vehiclePhoto.createMany({
          data: upload.uploaded.map((photo, index) => ({
            ...photo,
            vehicleId: existing.id,
            sortOrder: 1_000 + index,
            isPrimary: false,
          })),
        });
      }
      for (const [sortOrder, item] of selection.manifest.items.entries()) {
        const id =
          item.kind === "existing" ? item.id : upload.uploaded[item.index].id;
        await transaction.vehiclePhoto.update({
          where: { id, vehicleId: existing.id },
          data: {
            sortOrder,
            isPrimary: photoToken(item) === selection.manifest.primary,
          },
        });
      }
    });
  } catch {
    await deleteStorageObjects(
      upload.uploaded.map(({ objectKey }) => objectKey),
    ).catch(() => undefined);
    return failedState(state, values, {
      message: "No pudimos actualizar la publicación. Intenta de nuevo.",
    });
  }

  await deleteStorageObjects(
    removed
      .map(({ objectKey }) => objectKey)
      .filter((key): key is string => Boolean(key)),
  ).catch(() => undefined);

  revalidatePath("/vehiculos");
  redirect("/vehiculos");
}
