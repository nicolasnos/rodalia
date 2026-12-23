import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";

const MAX_PHOTOS = 8;
const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
const uploadDirectory = path.join(
  process.cwd(),
  "public",
  "uploads",
  "vehicles",
);

type PhotoKind = { extension: "jpg" | "png" | "webp"; mime: string };

function detectPhoto(bytes: Uint8Array): PhotoKind | null {
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return { extension: "jpg", mime: "image/jpeg" };
  }
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47
  ) {
    return { extension: "png", mime: "image/png" };
  }
  if (
    String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" &&
    String.fromCharCode(...bytes.slice(8, 12)) === "WEBP"
  ) {
    return { extension: "webp", mime: "image/webp" };
  }
  return null;
}

export type SavedVehiclePhoto = {
  url: string;
  absolutePath: string;
};

export function localVehiclePhoto(url: unknown): SavedVehiclePhoto | null {
  if (typeof url !== "string") {
    return null;
  }
  const match = url.match(
    /^\/uploads\/vehicles\/([0-9a-f-]+\.(?:jpg|png|webp))$/,
  );
  const filename = match?.[1];
  if (!filename) {
    return null;
  }
  return {
    url,
    absolutePath: path.join(uploadDirectory, filename),
  };
}

export async function saveVehiclePhotos(
  photos: File[],
): Promise<{ photos: SavedVehiclePhoto[] } | { error: string }> {
  if (photos.length === 0) {
    return { error: "Agrega al menos una foto." };
  }
  if (photos.length > MAX_PHOTOS) {
    return { error: `Agrega máximo ${MAX_PHOTOS} fotos.` };
  }

  const validated: { bytes: Uint8Array; kind: PhotoKind }[] = [];
  for (const photo of photos) {
    if (photo.size > MAX_PHOTO_BYTES) {
      return { error: "Cada foto debe pesar máximo 5 MB." };
    }

    const bytes = new Uint8Array(await photo.arrayBuffer());
    const kind = detectPhoto(bytes);
    if (!kind || photo.type !== kind.mime) {
      return { error: "Usa fotos JPEG, PNG o WebP válidas." };
    }
    validated.push({ bytes, kind });
  }

  await mkdir(uploadDirectory, { recursive: true });
  const saved: SavedVehiclePhoto[] = [];

  try {
    for (const photo of validated) {
      const filename = `${randomUUID()}.${photo.kind.extension}`;
      const absolutePath = path.join(uploadDirectory, filename);
      await writeFile(absolutePath, photo.bytes, { flag: "wx" });
      saved.push({
        absolutePath,
        url: `/uploads/vehicles/${filename}`,
      });
    }
    return { photos: saved };
  } catch (error) {
    await removeVehiclePhotos(saved);
    throw error;
  }
}

export async function removeVehiclePhotos(photos: SavedVehiclePhoto[]) {
  await Promise.all(
    photos.map((photo) => unlink(photo.absolutePath).catch(() => undefined)),
  );
}

export async function removeStoredVehiclePhotos(urls: readonly unknown[]) {
  const localPhotos = urls
    .map(localVehiclePhoto)
    .filter((photo): photo is SavedVehiclePhoto => photo !== null);

  await removeVehiclePhotos(localPhotos);
}
