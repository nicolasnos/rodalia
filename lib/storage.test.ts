import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  send: vi.fn(),
  destroy: vi.fn(),
  lastClientConfig: undefined as unknown,
}));

vi.mock("@aws-sdk/client-s3", () => {
  class Command {
    input: unknown;
    constructor(input: unknown) {
      this.input = input;
    }
  }
  return {
    S3Client: class {
      send = mocks.send;
      destroy = mocks.destroy;
      constructor(config: unknown) {
        mocks.lastClientConfig = config;
      }
    },
    PutObjectCommand: Command,
    GetObjectCommand: Command,
    DeleteObjectsCommand: Command,
  };
});

import {
  deleteStorageObjects,
  putStorageObject,
  resetStorageClientForTests,
} from "./storage";

const variables = [
  "PRISMA_STORAGE_ENDPOINT",
  "PRISMA_STORAGE_BUCKET",
  "PRISMA_STORAGE_ACCESS_KEY_ID",
  "PRISMA_STORAGE_SECRET_ACCESS_KEY",
] as const;

describe("storage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.PRISMA_STORAGE_ENDPOINT = "https://storage.example.com";
    process.env.PRISMA_STORAGE_BUCKET = "vehicles";
    process.env.PRISMA_STORAGE_ACCESS_KEY_ID = "access";
    process.env.PRISMA_STORAGE_SECRET_ACCESS_KEY = "secret";
    resetStorageClientForTests();
  });

  afterEach(() => {
    resetStorageClientForTests();
    for (const variable of variables) {
      delete process.env[variable];
    }
  });

  it("usa configuración privada y evita sobrescribir objetos", async () => {
    await putStorageObject(
      "vehicles/v/p.webp",
      new Uint8Array([1]),
      "image/webp",
    );

    expect(mocks.lastClientConfig).toEqual(
      expect.objectContaining({
        endpoint: "https://storage.example.com",
        forcePathStyle: true,
      }),
    );
    expect(mocks.send).toHaveBeenCalledWith(
      expect.objectContaining({
        input: expect.objectContaining({
          Bucket: "vehicles",
          Key: "vehicles/v/p.webp",
          IfNoneMatch: "*",
        }),
      }),
    );
  });

  it("borra claves por lote y falla claramente si falta configuración", async () => {
    await deleteStorageObjects(["a", "b"]);
    expect(mocks.send).toHaveBeenCalledOnce();

    resetStorageClientForTests();
    delete process.env.PRISMA_STORAGE_BUCKET;
    await expect(
      putStorageObject("a", new Uint8Array([1]), "image/webp"),
    ).rejects.toThrow("bucket");
  });
});
