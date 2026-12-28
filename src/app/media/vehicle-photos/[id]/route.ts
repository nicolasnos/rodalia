import { getCurrentSeller } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getStorageObject } from "@/lib/storage";

const publicStatuses = new Set(["PUBLISHED", "RESERVED", "SOLD"]);

function notFound() {
  return new Response(null, { status: 404 });
}

async function findAuthorizedPhoto(id: string) {
  const photo = await prisma.vehiclePhoto.findUnique({
    where: { id },
    select: {
      objectKey: true,
      url: true,
      contentType: true,
      byteSize: true,
      vehicle: {
        select: {
          status: true,
          sellerId: true,
        },
      },
    },
  });
  if (!photo) {
    return null;
  }
  if (publicStatuses.has(photo.vehicle.status)) {
    return { photo, isPublic: true };
  }
  const seller = await getCurrentSeller();
  if (seller?.seller?.id !== photo.vehicle.sellerId) {
    return null;
  }
  return { photo, isPublic: false };
}

function headersFor(
  contentType: string | null,
  byteSize: number | null,
  isPublic: boolean,
) {
  const headers = new Headers({
    "Content-Type": contentType ?? "image/webp",
    "Content-Disposition": "inline",
    "X-Content-Type-Options": "nosniff",
    "Cache-Control": isPublic
      ? "public, max-age=3600, stale-while-revalidate=86400"
      : "private, no-store",
  });
  if (byteSize !== null) {
    headers.set("Content-Length", String(byteSize));
  }
  return headers;
}

async function legacyResponse(
  request: Request,
  url: string | null,
  isPublic: boolean,
) {
  if (!url) {
    return notFound();
  }
  let destination: URL;
  if (url.startsWith("/uploads/vehicles/")) {
    destination = new URL(url, request.url);
  } else {
    try {
      destination = new URL(url);
    } catch {
      return notFound();
    }
    if (destination.protocol !== "https:") {
      return notFound();
    }
  }
  const response = Response.redirect(destination, 307);
  response.headers.set(
    "Cache-Control",
    isPublic ? "public, max-age=3600" : "private, no-store",
  );
  return response;
}

export async function GET(
  request: Request,
  context: RouteContext<"/media/vehicle-photos/[id]">,
) {
  const { id } = await context.params;
  const authorized = await findAuthorizedPhoto(id);
  if (!authorized) {
    return notFound();
  }
  const { photo } = authorized;
  if (!photo.objectKey) {
    return legacyResponse(request, photo.url, authorized.isPublic);
  }
  try {
    const object = await getStorageObject(photo.objectKey);
    if (!object.Body) {
      return notFound();
    }
    return new Response(object.Body.transformToWebStream(), {
      headers: headersFor(
        photo.contentType ?? object.ContentType ?? null,
        photo.byteSize ?? object.ContentLength ?? null,
        authorized.isPublic,
      ),
    });
  } catch {
    return notFound();
  }
}

export async function HEAD(
  request: Request,
  context: RouteContext<"/media/vehicle-photos/[id]">,
) {
  const { id } = await context.params;
  const authorized = await findAuthorizedPhoto(id);
  if (!authorized) {
    return notFound();
  }
  const { photo } = authorized;
  if (!photo.objectKey) {
    return legacyResponse(request, photo.url, authorized.isPublic);
  }
  return new Response(null, {
    headers: headersFor(photo.contentType, photo.byteSize, authorized.isPublic),
  });
}
