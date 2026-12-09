import "dotenv/config";

import { randomUUID } from "node:crypto";
import pg from "pg";

const { Client } = pg;
const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is required to seed the database.");
}

const client = new Client({ connectionString });

try {
  await client.connect();
  await client.query("BEGIN");

  const departmentResult = await client.query(
    `
      INSERT INTO "Department" ("id", "daneCode", "name", "updatedAt")
      VALUES ($1, '11', 'Bogotá, D.C.', CURRENT_TIMESTAMP)
      ON CONFLICT ("daneCode") DO UPDATE
      SET "name" = EXCLUDED."name", "updatedAt" = CURRENT_TIMESTAMP
      RETURNING "id"
    `,
    [randomUUID()],
  );

  const departmentId = departmentResult.rows[0].id;

  await client.query(
    `
      INSERT INTO "City" (
        "id", "daneCode", "name", "departmentId", "updatedAt"
      )
      VALUES ($1, '11001', 'Bogotá, D.C.', $2, CURRENT_TIMESTAMP)
      ON CONFLICT ("daneCode") DO UPDATE
      SET
        "name" = EXCLUDED."name",
        "departmentId" = EXCLUDED."departmentId",
        "updatedAt" = CURRENT_TIMESTAMP
    `,
    [randomUUID(), departmentId],
  );

  await client.query(`
    INSERT INTO "PlatformSettings" ("id", "updatedAt")
    VALUES ('default', CURRENT_TIMESTAMP)
    ON CONFLICT ("id") DO NOTHING
  `);

  await client.query("COMMIT");
} catch (error) {
  await client.query("ROLLBACK");
  throw error;
} finally {
  await client.end();
}
