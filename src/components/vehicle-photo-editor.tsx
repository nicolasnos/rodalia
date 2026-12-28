"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import {
  MAX_VEHICLE_PHOTOS,
  MIN_VEHICLE_PHOTOS,
} from "@/lib/vehicle-photo-constants";

export type ExistingVehiclePhoto = {
  id: string;
  url: string;
  isPrimary: boolean;
};

type PhotoItem =
  | { kind: "existing"; key: string; id: string; preview: string }
  | { kind: "new"; key: string; file: File; preview: string };

type VehiclePhotoEditorProps = {
  existingPhotos?: ExistingVehiclePhoto[];
  error?: string;
};

export function VehiclePhotoEditor({
  existingPhotos = [],
  error,
}: VehiclePhotoEditorProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const objectUrls = useRef(new Set<string>());
  const [items, setItems] = useState<PhotoItem[]>(() =>
    existingPhotos.map((photo) => ({
      kind: "existing",
      key: `existing:${photo.id}`,
      id: photo.id,
      preview: photo.url,
    })),
  );
  const [primary, setPrimary] = useState(
    existingPhotos.find(({ isPrimary }) => isPrimary)
      ? `existing:${existingPhotos.find(({ isPrimary }) => isPrimary)!.id}`
      : existingPhotos[0]
        ? `existing:${existingPhotos[0].id}`
        : "",
  );

  const manifest = useMemo(() => {
    let newIndex = 0;
    return JSON.stringify({
      items: items.map((item) =>
        item.kind === "existing"
          ? { kind: "existing", id: item.id }
          : { kind: "new", index: newIndex++ },
      ),
      primary,
    });
  }, [items, primary]);

  useEffect(() => {
    const input = inputRef.current;
    if (!input || typeof DataTransfer === "undefined") {
      return;
    }
    const transfer = new DataTransfer();
    for (const item of items) {
      if (item.kind === "new") {
        transfer.items.add(item.file);
      }
    }
    input.files = transfer.files;
  }, [items]);

  useEffect(
    () => () => {
      for (const url of objectUrls.current) {
        URL.revokeObjectURL(url);
      }
    },
    [],
  );

  function addFiles(files: FileList | null) {
    if (!files) {
      return;
    }
    const available = Math.max(0, MAX_VEHICLE_PHOTOS - items.length);
    const additions = Array.from(files)
      .slice(0, available)
      .map((file) => {
        const preview = URL.createObjectURL(file);
        objectUrls.current.add(preview);
        return {
          kind: "new" as const,
          key: `new:${crypto.randomUUID()}`,
          file,
          preview,
        };
      });
    if (additions.length === 0) {
      return;
    }
    setItems((current) => [...current, ...additions]);
    setPrimary((current) => current || additions[0].key);
  }

  function remove(key: string) {
    setItems((current) => {
      const removed = current.find((item) => item.key === key);
      if (removed?.kind === "new") {
        URL.revokeObjectURL(removed.preview);
        objectUrls.current.delete(removed.preview);
      }
      const next = current.filter((item) => item.key !== key);
      setPrimary((currentPrimary) =>
        currentPrimary === key ? (next[0]?.key ?? "") : currentPrimary,
      );
      return next;
    });
  }

  function move(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= items.length) {
      return;
    }
    setItems((current) => {
      const next = [...current];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  return (
    <div className="sm:col-span-2">
      <input type="hidden" name="photoManifest" value={manifest} />
      <label htmlFor="photos" className="mb-2 block font-medium">
        Fotos del vehículo
      </label>
      <input
        ref={inputRef}
        id="photos"
        name="photos"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        className="input-field"
        onChange={(event) => addFiles(event.currentTarget.files)}
        aria-describedby="photos-help photos-error"
      />
      <p id="photos-help" className="text-nota text-secundario mt-2">
        Conserva, agrega, elimina y ordena entre {MIN_VEHICLE_PHOTOS} y{" "}
        {MAX_VEHICLE_PHOTOS} fotos. Marca una como portada. Las fotos nuevas se
        convierten a WebP y se elimina su ubicación GPS.
      </p>
      <p className="text-nota mt-2 font-semibold">
        {items.length} de {MAX_VEHICLE_PHOTOS} fotos
      </p>
      {items.length > 0 ? (
        <ul className="mt-4 grid gap-4 sm:grid-cols-2">
          {items.map((item, index) => (
            <li
              key={item.key}
              className="border-borde overflow-hidden rounded-xl border bg-white"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.preview}
                alt={`Foto ${index + 1} del vehículo`}
                className="h-40 w-full object-cover"
              />
              <div className="flex flex-wrap items-center gap-2 p-3">
                <label className="mr-auto flex items-center gap-2 text-sm font-semibold">
                  <input
                    type="radio"
                    name="photoCover"
                    checked={primary === item.key}
                    onChange={() => setPrimary(item.key)}
                  />
                  Portada
                </label>
                <button
                  type="button"
                  className="btn-secondary px-3 py-1 text-sm"
                  onClick={() => move(index, -1)}
                  disabled={index === 0}
                  aria-label={`Mover foto ${index + 1} antes`}
                >
                  ←
                </button>
                <button
                  type="button"
                  className="btn-secondary px-3 py-1 text-sm"
                  onClick={() => move(index, 1)}
                  disabled={index === items.length - 1}
                  aria-label={`Mover foto ${index + 1} después`}
                >
                  →
                </button>
                <button
                  type="button"
                  className="btn-secondary px-3 py-1 text-sm"
                  onClick={() => remove(item.key)}
                >
                  Eliminar
                </button>
              </div>
            </li>
          ))}
        </ul>
      ) : null}
      {error ? (
        <p id="photos-error" className="field-error" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
