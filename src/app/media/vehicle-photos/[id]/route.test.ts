import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  findPhoto: vi.fn(),
  getCurrentSeller: vi.fn(),
  getStorageObject: vi.fn(),
}));

vi.mock("@/lib/prisma", () => ({
  prisma: { vehiclePhoto: { findUnique: mocks.findPhoto } },
}));
vi.mock("@/lib/auth", () => ({
  getCurrentSeller: mocks.getCurrentSeller,
}));
vi.mock("@/lib/storage", () => ({
  getStorageObject: mocks.getStorageObject,
}));

import { GET } from "./route";

const context = {
  params: Promise.resolve({ id: "00000000-0000-4000-8000-000000000001" }),
} as RouteContext<"/media/vehicle-photos/[id]">;

describe("vehicle photo route", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.getStorageObject.mockResolvedValue({
      Body: {
        transformToWebStream: () =>
          new ReadableStream({
            start(controller) {
              controller.enqueue(new Uint8Array([1, 2]));
              controller.close();
            },
          }),
      },
    });
  });

  it("sirve fotos publicadas con encabezados seguros", async () => {
    mocks.findPhoto.mockResolvedValue({
      objectKey: "vehicles/v/p.webp",
      url: null,
      contentType: "image/webp",
      byteSize: 2,
      vehicle: { status: "PUBLISHED", sellerId: "seller-1" },
    });

    const response = await GET(
      new Request("http://localhost/media/vehicle-photos/id"),
      context,
    );

    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toBe("image/webp");
    expect(response.headers.get("x-content-type-options")).toBe("nosniff");
    expect(response.headers.get("cache-control")).toContain("public");
    expect(mocks.getCurrentSeller).not.toHaveBeenCalled();
  });

  it("oculta fotos privadas a quienes no son propietarios", async () => {
    mocks.findPhoto.mockResolvedValue({
      objectKey: "vehicles/v/p.webp",
      url: null,
      contentType: "image/webp",
      byteSize: 2,
      vehicle: { status: "DRAFT", sellerId: "seller-1" },
    });
    mocks.getCurrentSeller.mockResolvedValue({
      seller: { id: "seller-2" },
    });

    const response = await GET(
      new Request("http://localhost/media/vehicle-photos/id"),
      context,
    );

    expect(response.status).toBe(404);
    expect(mocks.getStorageObject).not.toHaveBeenCalled();
  });

  it("permite al propietario leer una foto privada sin caché", async () => {
    mocks.findPhoto.mockResolvedValue({
      objectKey: "vehicles/v/p.webp",
      url: null,
      contentType: "image/webp",
      byteSize: 2,
      vehicle: { status: "ARCHIVED", sellerId: "seller-1" },
    });
    mocks.getCurrentSeller.mockResolvedValue({
      seller: { id: "seller-1" },
    });

    const response = await GET(
      new Request("http://localhost/media/vehicle-photos/id"),
      context,
    );

    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toBe("private, no-store");
  });
});
