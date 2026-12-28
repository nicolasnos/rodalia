import {
  DeleteObjectsCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";

type StorageConfig = {
  endpoint: string;
  bucket: string;
  accessKeyId: string;
  secretAccessKey: string;
};

let client: S3Client | undefined;

function storageConfig(): StorageConfig {
  const config = {
    endpoint: process.env.PRISMA_STORAGE_ENDPOINT,
    bucket: process.env.PRISMA_STORAGE_BUCKET,
    accessKeyId: process.env.PRISMA_STORAGE_ACCESS_KEY_ID,
    secretAccessKey: process.env.PRISMA_STORAGE_SECRET_ACCESS_KEY,
  };

  const missing = Object.entries(config)
    .filter(([, value]) => !value)
    .map(([name]) => name);
  if (missing.length > 0) {
    throw new Error(`Falta configurar Prisma Storage: ${missing.join(", ")}.`);
  }

  return config as StorageConfig;
}

function storageClient() {
  const config = storageConfig();
  client ??= new S3Client({
    endpoint: config.endpoint,
    region: "auto",
    forcePathStyle: true,
    credentials: {
      accessKeyId: config.accessKeyId,
      secretAccessKey: config.secretAccessKey,
    },
  });
  return { client, bucket: config.bucket };
}

export async function putStorageObject(
  key: string,
  body: Uint8Array,
  contentType: string,
) {
  const storage = storageClient();
  await storage.client.send(
    new PutObjectCommand({
      Bucket: storage.bucket,
      Key: key,
      Body: body,
      ContentType: contentType,
      IfNoneMatch: "*",
    }),
  );
}

export async function getStorageObject(key: string) {
  const storage = storageClient();
  return storage.client.send(
    new GetObjectCommand({ Bucket: storage.bucket, Key: key }),
  );
}

export async function deleteStorageObjects(keys: string[]) {
  if (keys.length === 0) {
    return;
  }
  const storage = storageClient();
  await storage.client.send(
    new DeleteObjectsCommand({
      Bucket: storage.bucket,
      Delete: {
        Quiet: true,
        Objects: keys.map((Key) => ({ Key })),
      },
    }),
  );
}

export function resetStorageClientForTests() {
  client?.destroy();
  client = undefined;
}
