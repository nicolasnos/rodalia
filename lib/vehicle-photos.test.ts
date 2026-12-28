import sharp from "sharp";
import { describe, expect, it } from "vitest";

import { processVehiclePhoto, validatePhotoCount } from "./vehicle-photos";

function testFile(bytes: Uint8Array, type = "image/jpeg"): File {
  return {
    name: "vehiculo.jpg",
    type,
    size: bytes.byteLength,
    arrayBuffer: async () => bytes.buffer,
  } as File;
}

describe("validatePhotoCount", () => {
  it.each([
    [4, false],
    [5, true],
    [8, true],
    [9, false],
  ])("valida %i fotos", (count, valid) => {
    expect(validatePhotoCount(count) === null).toBe(valid);
  });
});

describe("processVehiclePhoto", () => {
  it("convierte a WebP y elimina EXIF, orientación y GPS", async () => {
    const source = await sharp({
      create: {
        width: 20,
        height: 10,
        channels: 3,
        background: "red",
      },
    })
      .jpeg()
      .withMetadata({ orientation: 6 })
      .withExif({
        IFD0: { Artist: "Rodalia" },
        IFD3: { GPSLatitudeRef: "N", GPSLongitudeRef: "W" },
      })
      .toBuffer();

    const result = await processVehiclePhoto(testFile(source));
    const metadata = await sharp(result.bytes).metadata();

    expect(result.contentType).toBe("image/webp");
    expect(metadata.format).toBe("webp");
    expect(metadata.exif).toBeUndefined();
    expect(metadata.orientation).toBeUndefined();
    expect(result.width).toBe(10);
    expect(result.height).toBe(20);
  });

  it("rechaza contenido que no es una imagen", async () => {
    await expect(
      processVehiclePhoto(testFile(Uint8Array.from([1, 2, 3]))),
    ).rejects.toThrow();
  });
});
