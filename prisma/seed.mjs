import "dotenv/config";

import { readFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { fileURLToPath } from "node:url";
import pg from "pg";

const { Client } = pg;
const connectionString = process.env.DATABASE_URL;
const divipola = JSON.parse(
  await readFile(
    fileURLToPath(new URL("./data/divipola.json", import.meta.url)),
    "utf8",
  ),
);

if (!connectionString) {
  throw new Error("DATABASE_URL is required to seed the database.");
}

const client = new Client({ connectionString });

try {
  await client.connect();

  await client.query(
    `
      INSERT INTO "Department" ("id", "daneCode", "name", "updatedAt")
      SELECT "id", "daneCode", "name", CURRENT_TIMESTAMP
      FROM UNNEST($1::uuid[], $2::varchar[], $3::varchar[])
        AS departments("id", "daneCode", "name")
      ON CONFLICT ("daneCode") DO UPDATE
      SET "name" = EXCLUDED."name", "updatedAt" = CURRENT_TIMESTAMP
    `,
    [
      divipola.departments.map(() => randomUUID()),
      divipola.departments.map(({ daneCode }) => daneCode),
      divipola.departments.map(({ name }) => name),
    ],
  );

  const cityBatchSize = 100;
  for (let index = 0; index < divipola.cities.length; index += cityBatchSize) {
    const cities = divipola.cities.slice(index, index + cityBatchSize);

    await client.query(
      `
      INSERT INTO "City" (
        "id", "daneCode", "name", "departmentId", "updatedAt"
      )
      SELECT cities."id", cities."daneCode", cities."name", departments."id", CURRENT_TIMESTAMP
      FROM UNNEST($1::uuid[], $2::varchar[], $3::varchar[], $4::varchar[])
        AS cities("id", "daneCode", "name", "departmentDaneCode")
      JOIN "Department" AS departments
        ON departments."daneCode" = cities."departmentDaneCode"
      ON CONFLICT ("daneCode") DO UPDATE
      SET
        "name" = EXCLUDED."name",
        "departmentId" = EXCLUDED."departmentId",
        "updatedAt" = CURRENT_TIMESTAMP
      `,
      [
        cities.map(() => randomUUID()),
        cities.map(({ daneCode }) => daneCode),
        cities.map(({ name }) => name),
        cities.map(({ departmentDaneCode }) => departmentDaneCode),
      ],
    );
  }

  await client.query(`
    INSERT INTO "Marketplace" (
      "id", "slug", "name", "baseUrl", "urlPattern", "updatedAt"
    )
    VALUES (
      '00000000-0000-4000-8000-000000000001',
      'other-site',
      'Otro sitio',
      NULL,
      '^https://',
      CURRENT_TIMESTAMP
    )
    ON CONFLICT ("slug") DO UPDATE
    SET
      "name" = EXCLUDED."name",
      "baseUrl" = EXCLUDED."baseUrl",
      "urlPattern" = EXCLUDED."urlPattern",
      "isActive" = true,
      "updatedAt" = CURRENT_TIMESTAMP
  `);

  await client.query(`
    INSERT INTO "PlatformSettings" ("id", "updatedAt")
    VALUES ('default', CURRENT_TIMESTAMP)
    ON CONFLICT ("id") DO NOTHING
  `);
} catch (error) {
  throw error;
} finally {
  await client.end();
}
