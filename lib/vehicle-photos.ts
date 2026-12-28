import sharp from "sharp";

import {
  MAX_PHOTO_BYTES,
  MAX_VEHICLE_PHOTOS,
  MIN_VEHICLE_PHOTOS,
} from "@/lib/vehicle-photo-constants";

export {
  MAX_PHOTO_BYTES,
  MAX_VEHICLE_PHOTOS,
  MIN_VEHICLE_PHOTOS,
} from "@/lib/vehicle-photo-constants";
const MAX_INPUT_PIXELS = 40_000_000;
const MAX_OUTPUT_EDGE = 2_000;

const acceptedTypes = new Set(["image/jpeg", "image/png", "image/webp"]);

export type ProcessedVehiclePhoto = {
  bytes: Uint8Array;
  contentType: "image/webp";
  byteSize: number;
  width: number;
  height: number;
};

export async function processVehiclePhoto(
  photo: File,
): Promise<ProcessedVehiclePhoto> {
  if (photo.size === 0 || photo.size > MAX_PHOTO_BYTES) {
    throw new Error("Cada foto debe pesar máximo 5 MB.");
  }
  if (!acceptedTypes.has(photo.type)) {
    throw new Error("Usa fotos JPEG, PNG o WebP válidas.");
  }

  const input = Buffer.from(await photo.arrayBuffer());
  const image = sharp(input, {
    failOn: "error",
    limitInputPixels: MAX_INPUT_PIXELS,
    animated: false,
  });
  const metadata = await image.metadata();
  if (
    !metadata.width ||
    !metadata.height ||
    (metadata.pages ?? 1) !== 1 ||
    !["jpeg", "png", "webp"].includes(metadata.format ?? "")
  ) {
    throw new Error("La foto no es una imagen válida o es animada.");
  }

  const { data, info } = await image
    .rotate()
    .resize({
      width: MAX_OUTPUT_EDGE,
      height: MAX_OUTPUT_EDGE,
      fit: "inside",
      withoutEnlargement: true,
    })
    .webp({ quality: 82 })
    .toBuffer({ resolveWithObject: true });

  return {
    bytes: data,
    contentType: "image/webp",
    byteSize: data.byteLength,
    width: info.width,
    height: info.height,
  };
}

export function validatePhotoCount(count: number) {
  if (count < MIN_VEHICLE_PHOTOS || count > MAX_VEHICLE_PHOTOS) {
    return `Debes dejar entre ${MIN_VEHICLE_PHOTOS} y ${MAX_VEHICLE_PHOTOS} fotos.`;
  }
  return null;
}

export function vehiclePhotoObjectKey(vehicleId: string, photoId: string) {
  return `vehicles/${vehicleId}/${photoId}.webp`;
}
