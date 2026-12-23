import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  mkdir: vi.fn(),
  writeFile: vi.fn(),
  unlink: vi.fn(),
}));

vi.mock("node:fs/promises", () => ({ ...mocks, default: mocks }));

import {
  removeStoredVehiclePhotos,
  saveVehiclePhotos,
} from "./vehicle-photos";

function testFile(bytes: number[], type: string, name: string): File {
  const contents = Uint8Array.from(bytes);
  return {
    name,
    type,
    size: contents.byteLength,
    arrayBuffer: async () => contents.buffer,
  } as File;
}

function jpeg(name = "carro.jpg") {
  return testFile([0xff, 0xd8, 0xff, 0x00], "image/jpeg", name);
}

describe("saveVehiclePhotos", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.mkdir.mockResolvedValue(undefined);
    mocks.writeFile.mockResolvedValue(undefined);
  });

  it("exige al menos una foto", async () => {
    await expect(saveVehiclePhotos([])).resolves.toEqual({
      error: "Agrega al menos una foto.",
    });
  });

  it("rechaza más de ocho fotos", async () => {
    const result = await saveVehiclePhotos(
      Array.from({ length: 9 }, () => jpeg()),
    );
    expect(result).toEqual({ error: "Agrega máximo 8 fotos." });
  });

  it("comprueba el contenido real además del MIME", async () => {
    const fake = testFile([1, 2, 3, 4], "image/jpeg", "falsa.jpg");
    const result = await saveVehiclePhotos([fake]);
    expect(result).toEqual({ error: "Usa fotos JPEG, PNG o WebP válidas." });
  });

  it("guarda una foto válida con un nombre generado", async () => {
    const result = await saveVehiclePhotos([jpeg()]);

    expect(mocks.mkdir).toHaveBeenCalled();
    expect(mocks.writeFile).toHaveBeenCalledOnce();
    expect(result).toEqual({
      photos: [
        expect.objectContaining({
          url: expect.stringMatching(/^\/uploads\/vehicles\/.+\.jpg$/),
        }),
      ],
    });
  });

  it("ignora URLs externas o incompletas al limpiar fotos anteriores", async () => {
    mocks.unlink.mockResolvedValue(undefined);

    await removeStoredVehiclePhotos([
      undefined,
      null,
      "https://example.com/photo.jpg",
      "/uploads/vehicles/09986b9d-94ea-4425-950c-61cb23a5148e.png",
    ]);

    expect(mocks.unlink).toHaveBeenCalledOnce();
    expect(mocks.unlink).toHaveBeenCalledWith(
      expect.stringContaining(
        "09986b9d-94ea-4425-950c-61cb23a5148e.png",
      ),
    );
  });
});
