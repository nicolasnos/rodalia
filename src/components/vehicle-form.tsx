"use client";

import { useActionState, useState } from "react";

import { createVehicle, updateVehicle } from "@/app/actions/vehicles";
import { authInputClassName } from "@/components/auth-shell";
import { SubmitButton } from "@/components/submit-button";
import {
  type ExistingVehiclePhoto,
  VehiclePhotoEditor,
} from "@/components/vehicle-photo-editor";
import type { VehicleFormState } from "@/lib/vehicle-validation";

const initialState: VehicleFormState = {};
const currentYear = new Date().getFullYear();
const years = Array.from(
  { length: currentYear + 2 - 1990 },
  (_, index) => currentYear + 1 - index,
);

export type VehicleFormValues = {
  id: string;
  vehicleType: "CAR" | "MOTORCYCLE" | "CAMIONETA";
  condition: "NEW" | "USED";
  make: string;
  model: string;
  trim: string | null;
  year: number;
  bodyType:
    | "SEDAN"
    | "HATCHBACK"
    | "SUV"
    | "PICKUP"
    | "COUPE"
    | "CONVERTIBLE"
    | "VAN"
    | "WAGON"
    | "OTHER"
    | null;
  description: string;
  mileageKm: number;
  fuelType:
    | "GASOLINE"
    | "DIESEL"
    | "HYBRID"
    | "PLUG_IN_HYBRID"
    | "ELECTRIC"
    | "LPG"
    | "OTHER";
  transmission: "MANUAL" | "AUTOMATIC" | "CVT" | "DUAL_CLUTCH" | "OTHER";
  drivetrain: "FWD" | "RWD" | "AWD" | "FOUR_WD" | "OTHER" | null;
  exteriorColor: string;
  interiorColor: string | null;
  doors: number | null;
  seats: number | null;
  ownersCount: number | null;
  licensePlate: string | null;
  plateCity: { id: string; departmentId: string } | null;
  price: string;
  isNegotiable: boolean;
  acceptsTrade: boolean;
  externalLinks: string[];
  photos: ExistingVehiclePhoto[];
};

export type VehicleDepartmentOption = {
  id: string;
  name: string;
  cities: Array<{ id: string; name: string }>;
};

function FieldError({
  name,
  state,
}: {
  name: string;
  state: VehicleFormState;
}) {
  const error = state.errors?.[name]?.[0];
  return error ? (
    <p id={`${name}-error`} className="text-nota mt-1 text-red-700">
      {error}
    </p>
  ) : null;
}

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <fieldset className="rounded-tarjeta border-linea border p-5 sm:p-6">
      <legend className="font-display text-subtitulo text-confianza px-2 font-bold">
        {title}
      </legend>
      {description ? (
        <p className="text-nota text-secundario mb-5">{description}</p>
      ) : null}
      <div className="grid gap-5 sm:grid-cols-2">{children}</div>
    </fieldset>
  );
}

function Label({
  htmlFor,
  children,
  optional,
}: {
  htmlFor: string;
  children: React.ReactNode;
  optional?: boolean;
}) {
  return (
    <label htmlFor={htmlFor} className="mb-2 block font-medium">
      {children}
      {optional ? (
        <span className="text-nota text-secundario font-normal">
          {" "}
          (opcional)
        </span>
      ) : null}
    </label>
  );
}

type VehicleFormProps =
  | {
      mode: "create";
      hasWhatsapp: boolean;
      departments: VehicleDepartmentOption[];
      vehicle?: never;
    }
  | {
      mode: "edit";
      hasWhatsapp: boolean;
      departments: VehicleDepartmentOption[];
      vehicle: VehicleFormValues;
    };

export function CreateVehicleForm({
  hasWhatsapp,
  departments,
}: {
  hasWhatsapp: boolean;
  departments: VehicleDepartmentOption[];
}) {
  return (
    <VehicleForm
      mode="create"
      hasWhatsapp={hasWhatsapp}
      departments={departments}
    />
  );
}

export function EditVehicleForm({
  hasWhatsapp,
  departments,
  vehicle,
}: {
  hasWhatsapp: boolean;
  departments: VehicleDepartmentOption[];
  vehicle: VehicleFormValues;
}) {
  return (
    <VehicleForm
      mode="edit"
      hasWhatsapp={hasWhatsapp}
      departments={departments}
      vehicle={vehicle}
    />
  );
}

function VehicleForm(props: VehicleFormProps) {
  const { hasWhatsapp } = props;
  const editing = props.mode === "edit";
  const vehicle = editing ? props.vehicle : undefined;
  const formAction =
    props.mode === "edit"
      ? updateVehicle.bind(null, props.vehicle.id)
      : createVehicle;
  const [state, action] = useActionState(formAction, initialState);
  const submittedText = (name: string, fallback = "") => {
    const value = state.values?.[name];
    return typeof value === "string" ? value : fallback;
  };
  const submittedBoolean = (name: string, fallback = false) => {
    const value = state.values?.[name];
    return typeof value === "boolean" ? value : fallback;
  };
  const submittedLines = (name: string, fallback: string[] = []) => {
    const value = state.values?.[name];
    return Array.isArray(value) ? value.join("\n") : fallback.join("\n");
  };
  const initialVehicleType = submittedText(
    "vehicleType",
    vehicle?.vehicleType ?? "CAR",
  ) as VehicleFormValues["vehicleType"];
  const [vehicleType, setVehicleType] = useState(initialVehicleType);
  const initialDepartmentId = submittedText(
    "plateDepartmentId",
    vehicle?.plateCity?.departmentId ?? "",
  );
  const [plateDepartmentId, setPlateDepartmentId] =
    useState(initialDepartmentId);
  const isMotorcycle = vehicleType === "MOTORCYCLE";
  const cities =
    props.departments.find(({ id }) => id === plateDepartmentId)?.cities ?? [];

  if (!hasWhatsapp) {
    return (
      <div className="rounded-control border border-amber-300 bg-amber-50 p-4 text-amber-950">
        Agrega un número de WhatsApp a tu perfil antes de publicar. Ese será el
        canal para que los compradores te contacten.
      </div>
    );
  }

  return (
    <form
      key={state.revision ?? 0}
      action={action}
      className="flex flex-col gap-6"
    >
      {state.message ? (
        <p
          role="alert"
          className="rounded-control border border-red-300 bg-red-50 p-4 text-red-800"
        >
          {state.message}
        </p>
      ) : null}

      <Section title="Identificación">
        <div>
          <Label htmlFor="vehicleType">Tipo</Label>
          <select
            id="vehicleType"
            name="vehicleType"
            className={authInputClassName}
            value={vehicleType}
            onChange={(event) =>
              setVehicleType(
                event.target.value as VehicleFormValues["vehicleType"],
              )
            }
            aria-describedby="vehicleType-error"
          >
            <option value="CAR">Carro</option>
            <option value="MOTORCYCLE">Moto</option>
            <option value="CAMIONETA">Camioneta</option>
          </select>
          <FieldError name="vehicleType" state={state} />
        </div>
        <div>
          <Label htmlFor="make">Marca</Label>
          <input
            id="make"
            name="make"
            className={authInputClassName}
            placeholder="Ej. Mazda"
            defaultValue={submittedText("make", vehicle?.make ?? "")}
            required
            aria-describedby="make-error"
          />
          <FieldError name="make" state={state} />
        </div>
        <div>
          <Label htmlFor="model">Línea o modelo</Label>
          <input
            id="model"
            name="model"
            className={authInputClassName}
            placeholder="Ej. 3"
            defaultValue={submittedText("model", vehicle?.model ?? "")}
            required
            aria-describedby="model-error"
          />
          <FieldError name="model" state={state} />
        </div>
        <div>
          <Label htmlFor="trim" optional>
            Versión
          </Label>
          <input
            id="trim"
            name="trim"
            className={authInputClassName}
            placeholder="Ej. Touring"
            defaultValue={submittedText("trim", vehicle?.trim ?? "")}
            aria-describedby="trim-error"
          />
          <FieldError name="trim" state={state} />
        </div>
        <div>
          <Label htmlFor="year">Año</Label>
          <select
            id="year"
            name="year"
            className={authInputClassName}
            defaultValue={submittedText(
              "year",
              vehicle?.year ? String(vehicle.year) : "",
            )}
            required
            aria-describedby="year-error"
          >
            <option value="" disabled>
              Elige el año
            </option>
            {years.map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>
          <FieldError name="year" state={state} />
        </div>
        <div>
          <Label htmlFor="condition">Estado</Label>
          <select
            id="condition"
            name="condition"
            className={authInputClassName}
            defaultValue={submittedText(
              "condition",
              vehicle?.condition ?? "USED",
            )}
          >
            <option value="USED">Usado</option>
            <option value="NEW">Nuevo</option>
          </select>
          <FieldError name="condition" state={state} />
        </div>
      </Section>

      <Section title="Uso y mecánica">
        <div>
          <Label htmlFor="mileageKm">Kilometraje</Label>
          <input
            id="mileageKm"
            name="mileageKm"
            type="number"
            min="0"
            max="2000000"
            inputMode="numeric"
            className={authInputClassName}
            placeholder="Ej. 62000"
            defaultValue={submittedText(
              "mileageKm",
              vehicle ? String(vehicle.mileageKm) : "",
            )}
            required
            aria-describedby="mileageKm-error"
          />
          <FieldError name="mileageKm" state={state} />
        </div>
        <div>
          <Label htmlFor="ownersCount" optional>
            Número de propietarios anteriores
          </Label>
          <input
            id="ownersCount"
            name="ownersCount"
            type="number"
            min="0"
            max="20"
            inputMode="numeric"
            className={authInputClassName}
            defaultValue={submittedText(
              "ownersCount",
              vehicle?.ownersCount !== null &&
                vehicle?.ownersCount !== undefined
                ? String(vehicle.ownersCount)
                : "",
            )}
            aria-describedby="ownersCount-error"
          />
          <FieldError name="ownersCount" state={state} />
        </div>
        <div>
          <Label htmlFor="fuelType">Combustible</Label>
          <select
            id="fuelType"
            name="fuelType"
            className={authInputClassName}
            defaultValue={submittedText(
              "fuelType",
              vehicle?.fuelType ?? "GASOLINE",
            )}
          >
            <option value="GASOLINE">Gasolina</option>
            <option value="DIESEL">Diésel</option>
            <option value="HYBRID">Híbrido</option>
            <option value="PLUG_IN_HYBRID">Híbrido enchufable</option>
            <option value="ELECTRIC">Eléctrico</option>
            <option value="LPG">Gas</option>
            <option value="OTHER">Otro</option>
          </select>
        </div>
        <div>
          <Label htmlFor="transmission">Caja</Label>
          <select
            id="transmission"
            name="transmission"
            className={authInputClassName}
            defaultValue={submittedText(
              "transmission",
              vehicle?.transmission ?? "AUTOMATIC",
            )}
          >
            <option value="MANUAL">Manual</option>
            <option value="AUTOMATIC">Automática</option>
            <option value="CVT">CVT</option>
            <option value="DUAL_CLUTCH">Doble embrague</option>
            <option value="OTHER">Otra</option>
          </select>
        </div>
        {!isMotorcycle ? (
          <>
            <div>
              <Label htmlFor="bodyType">Carrocería</Label>
              <select
                id="bodyType"
                name="bodyType"
                className={authInputClassName}
                defaultValue={submittedText(
                  "bodyType",
                  vehicle?.bodyType ?? "",
                )}
                required
                aria-describedby="bodyType-error"
              >
                <option value="" disabled>
                  Elige la carrocería
                </option>
                <option value="SEDAN">Sedán</option>
                <option value="HATCHBACK">Hatchback</option>
                <option value="SUV">SUV</option>
                <option value="PICKUP">Pickup</option>
                <option value="COUPE">Coupé</option>
                <option value="CONVERTIBLE">Convertible</option>
                <option value="VAN">Van</option>
                <option value="WAGON">Camioneta familiar</option>
                <option value="OTHER">Otra</option>
              </select>
              <FieldError name="bodyType" state={state} />
            </div>
            <div>
              <Label htmlFor="drivetrain" optional>
                Tracción
              </Label>
              <select
                id="drivetrain"
                name="drivetrain"
                className={authInputClassName}
                defaultValue={submittedText(
                  "drivetrain",
                  vehicle?.drivetrain ?? "",
                )}
              >
                <option value="">Sin especificar</option>
                <option value="FWD">Delantera</option>
                <option value="RWD">Trasera</option>
                <option value="AWD">AWD</option>
                <option value="FOUR_WD">4x4</option>
                <option value="OTHER">Otra</option>
              </select>
            </div>
          </>
        ) : null}
      </Section>

      <Section title="Apariencia">
        <div>
          <Label htmlFor="exteriorColor">Color exterior</Label>
          <input
            id="exteriorColor"
            name="exteriorColor"
            className={authInputClassName}
            defaultValue={submittedText(
              "exteriorColor",
              vehicle?.exteriorColor ?? "",
            )}
            required
            aria-describedby="exteriorColor-error"
          />
          <FieldError name="exteriorColor" state={state} />
        </div>
        {!isMotorcycle ? (
          <>
            <div>
              <Label htmlFor="interiorColor" optional>
                Color interior
              </Label>
              <input
                id="interiorColor"
                name="interiorColor"
                className={authInputClassName}
                defaultValue={submittedText(
                  "interiorColor",
                  vehicle?.interiorColor ?? "",
                )}
              />
            </div>
            <div>
              <Label htmlFor="doors" optional>
                Puertas
              </Label>
              <input
                id="doors"
                name="doors"
                type="number"
                min="1"
                max="10"
                className={authInputClassName}
                defaultValue={submittedText(
                  "doors",
                  vehicle?.doors ? String(vehicle.doors) : "",
                )}
              />
            </div>
            <div>
              <Label htmlFor="seats" optional>
                Puestos
              </Label>
              <input
                id="seats"
                name="seats"
                type="number"
                min="1"
                max="30"
                className={authInputClassName}
                defaultValue={submittedText(
                  "seats",
                  vehicle?.seats ? String(vehicle.seats) : "",
                )}
              />
            </div>
          </>
        ) : null}
      </Section>

      <Section title="Precio y contacto">
        <div>
          <Label htmlFor="price">Precio en pesos</Label>
          <input
            id="price"
            name="price"
            type="number"
            min="1"
            step="1"
            inputMode="numeric"
            className={authInputClassName}
            placeholder="Ej. 58900000"
            defaultValue={submittedText("price", vehicle?.price ?? "")}
            required
            aria-describedby="price-error"
          />
          <FieldError name="price" state={state} />
        </div>
        <div>
          <Label htmlFor="licensePlate" optional>
            Placa
          </Label>
          <input
            id="licensePlate"
            name="licensePlate"
            className={authInputClassName}
            maxLength={10}
            placeholder="Ej. ABC123"
            defaultValue={submittedText(
              "licensePlate",
              vehicle?.licensePlate ?? "",
            )}
            aria-describedby="plate-help licensePlate-error"
          />
          <p id="plate-help" className="text-nota text-secundario mt-1">
            Es privada y no se mostrará en la publicación.
          </p>
          <FieldError name="licensePlate" state={state} />
        </div>
        <div>
          <Label htmlFor="plateDepartmentId" optional>
            Departamento de la placa
          </Label>
          <select
            id="plateDepartmentId"
            name="plateDepartmentId"
            className={authInputClassName}
            value={plateDepartmentId}
            onChange={(event) => setPlateDepartmentId(event.target.value)}
          >
            <option value="">Sin especificar</option>
            {props.departments.map((department) => (
              <option key={department.id} value={department.id}>
                {department.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <Label htmlFor="plateCityId" optional>
            Ciudad de la placa
          </Label>
          <select
            key={plateDepartmentId}
            id="plateCityId"
            name="plateCityId"
            className={authInputClassName}
            defaultValue={submittedText(
              "plateCityId",
              vehicle?.plateCity?.id ?? "",
            )}
            disabled={!plateDepartmentId}
            aria-describedby="plateCityId-error"
          >
            <option value="">Sin especificar</option>
            {cities.map((city) => (
              <option key={city.id} value={city.id}>
                {city.name}
              </option>
            ))}
          </select>
          <FieldError name="plateCityId" state={state} />
        </div>
        <label className="flex min-h-12 items-center gap-3">
          <input
            type="checkbox"
            name="isNegotiable"
            className="accent-primario size-5"
            defaultChecked={submittedBoolean(
              "isNegotiable",
              vehicle?.isNegotiable ?? false,
            )}
          />
          El precio es negociable
        </label>
        <label className="flex min-h-12 items-center gap-3">
          <input
            type="checkbox"
            name="acceptsTrade"
            className="accent-primario size-5"
            defaultChecked={submittedBoolean(
              "acceptsTrade",
              vehicle?.acceptsTrade ?? false,
            )}
          />
          Acepta permuta
        </label>
      </Section>

      <Section
        title="Descripción y enlaces"
        description="Cuenta lo importante con claridad: estado, papeles y detalles que deba conocer el comprador."
      >
        <div className="sm:col-span-2">
          <Label htmlFor="description">Descripción</Label>
          <textarea
            id="description"
            name="description"
            rows={5}
            minLength={20}
            maxLength={2000}
            className={`${authInputClassName} h-auto py-3`}
            defaultValue={submittedText(
              "description",
              vehicle?.description ?? "",
            )}
            required
            aria-describedby="description-error"
          />
          <FieldError name="description" state={state} />
        </div>
        <div className="sm:col-span-2">
          <Label htmlFor="externalLinks" optional>
            Enlaces adicionales
          </Label>
          <textarea
            id="externalLinks"
            name="externalLinks"
            rows={3}
            className={`${authInputClassName} h-auto py-3`}
            placeholder={"https://ejemplo.com/publicacion"}
            defaultValue={submittedLines(
              "externalLinks",
              vehicle?.externalLinks,
            )}
            aria-describedby="links-help externalLinks-error"
          />
          <p id="links-help" className="text-nota text-secundario mt-1">
            Un enlace HTTPS por línea, máximo 5. No se aceptan credenciales en
            la dirección.
          </p>
          <FieldError name="externalLinks" state={state} />
        </div>
      </Section>

      <Section
        title="Fotos"
        description="Cada publicación debe conservar entre 5 y 8 fotos JPEG, PNG o WebP de máximo 5 MB."
      >
        <VehiclePhotoEditor
          key={state.revision ?? 0}
          existingPhotos={vehicle?.photos}
          error={state.errors?.photos?.[0]}
        />
      </Section>

      <div className="self-end sm:w-64">
        <SubmitButton
          pendingLabel={editing ? "Guardando cambios…" : "Publicando…"}
        >
          {editing ? "Guardar cambios" : "Publicar vehículo"}
        </SubmitButton>
      </div>
    </form>
  );
}
