import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HASH_SUFFIX = /-[0-9a-f]{16}$/i;
const appRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const nextRoot = path.join(appRoot, ".next");
const standaloneRoot = path.join(appRoot, ".next", "standalone");
const hashedRoots = [
  path.join(nextRoot, "node_modules"),
  path.join(standaloneRoot, ".next", "node_modules"),
];

function isHashedExternal(name) {
  return HASH_SUFFIX.test(name);
}

function unhashedName(name) {
  return name.replace(HASH_SUFFIX, "");
}

async function lstatIfPresent(target) {
  try {
    return await fsp.lstat(target);
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === "ENOENT") {
      return null;
    }
    throw error;
  }
}

function getPnpmVirtualNodeModules(realPackagePath) {
  let current = realPackagePath;

  while (true) {
    const parent = path.dirname(current);
    if (
      path.basename(parent) === "node_modules" &&
      path.basename(path.dirname(path.dirname(parent))) === ".pnpm"
    ) {
      return parent;
    }
    if (parent === current) return null;
    current = parent;
  }
}

function packageNameFromVirtualPath(virtualNodeModules, realPackagePath) {
  return path.relative(virtualNodeModules, realPackagePath).split(path.sep).join("/");
}

async function copyDereferenced(source, destination) {
  await fsp.mkdir(path.dirname(destination), { recursive: true });
  await fsp.cp(source, destination, { recursive: true, dereference: true });
}

async function collectPackageEntries(nodeModulesDir) {
  const entries = [];

  for (const entry of await fsp.readdir(nodeModulesDir, { withFileTypes: true })) {
    if (entry.name === ".bin" || entry.name === "node_modules") continue;

    const entryPath = path.join(nodeModulesDir, entry.name);
    if (entry.name.startsWith("@")) {
      let scopedStat;
      try {
        scopedStat = await fsp.stat(entryPath);
      } catch {
        continue;
      }
      if (!scopedStat.isDirectory()) continue;

      for (const scoped of await fsp.readdir(entryPath)) {
        entries.push({
          name: `${entry.name}/${scoped}`,
          path: path.join(entryPath, scoped),
        });
      }
      continue;
    }

    entries.push({ name: entry.name, path: entryPath });
  }

  return entries;
}

async function collectDependencyClosure(packageRealPath) {
  const dependencies = new Map();
  const queue = [packageRealPath];
  const visited = new Set([packageRealPath]);

  while (queue.length > 0) {
    const current = queue.shift();
    const virtualNodeModules = getPnpmVirtualNodeModules(current);
    if (!virtualNodeModules) continue;

    const currentName = packageNameFromVirtualPath(virtualNodeModules, current);

    for (const entry of await collectPackageEntries(virtualNodeModules)) {
      if (entry.name === currentName) continue;

      let dependencyRealPath;
      try {
        dependencyRealPath = await fsp.realpath(entry.path);
      } catch {
        continue;
      }

      if (!dependencies.has(entry.name)) {
        dependencies.set(entry.name, dependencyRealPath);
      }

      if (!visited.has(dependencyRealPath)) {
        visited.add(dependencyRealPath);
        queue.push(dependencyRealPath);
      }
    }
  }

  return dependencies;
}

async function resolvePackageDir(hashedPath, hashedName) {
  const packageName = unhashedName(hashedName);
  const installedPackage = path.join(appRoot, "node_modules", packageName);

  try {
    return await fsp.realpath(installedPackage);
  } catch {
    // Fall back to the standalone tree when the package is not installed at the app root.
  }

  const stat = await lstatIfPresent(hashedPath);
  if (!stat) return null;

  if (stat.isSymbolicLink()) {
    try {
      return await fsp.realpath(hashedPath);
    } catch {
      // Fall through to the standalone package when the hashed alias is dangling.
    }
  } else if (stat.isDirectory()) {
    return hashedPath;
  }

  try {
    return await fsp.realpath(path.join(standaloneRoot, "node_modules", packageName));
  } catch {
    throw new Error(
      `No se pudo resolver el paquete externo ${hashedName} desde ${hashedPath}`,
    );
  }
}

async function materializeHashedPackage(hashedPath, hashedName) {
  const packageDir = await resolvePackageDir(hashedPath, hashedName);
  if (!packageDir) return false;

  const current = await fsp.lstat(hashedPath);
  if (!current.isSymbolicLink() && packageDir === hashedPath) return false;

  const dependencies = await collectDependencyClosure(packageDir);

  await fsp.rm(hashedPath, { recursive: true, force: true });
  await copyDereferenced(packageDir, hashedPath);

  for (const [dependencyName, dependencyRealPath] of dependencies) {
    await copyDereferenced(
      dependencyRealPath,
      path.join(hashedPath, "node_modules", dependencyName),
    );
  }

  return true;
}

async function collectHashedPackages(directory, hashedNamePrefix = "") {
  const collected = [];
  if (!(await lstatIfPresent(directory))) return collected;

  for (const entry of await fsp.readdir(directory, { withFileTypes: true })) {
    const entryPath = path.join(directory, entry.name);
    const hashedName = hashedNamePrefix
      ? `${hashedNamePrefix}/${entry.name}`
      : entry.name;

    if (entry.name.startsWith("@") && entry.isDirectory() && !entry.isSymbolicLink()) {
      collected.push(...(await collectHashedPackages(entryPath, entry.name)));
      continue;
    }

    if (isHashedExternal(entry.name)) {
      collected.push({ hashedPath: entryPath, hashedName });
    }
  }

  return collected;
}

async function main() {
  if (!fs.existsSync(standaloneRoot)) {
    throw new Error(
      'No existe .next/standalone. El build de Next.js debe usar output: "standalone".',
    );
  }

  let total = 0;
  let materialized = 0;

  for (const hashedRoot of hashedRoots) {
    const hashedPackages = await collectHashedPackages(hashedRoot);
    total += hashedPackages.length;

    for (const hashedPackage of hashedPackages) {
      console.log(`Materializando ${path.relative(appRoot, hashedPackage.hashedPath)}`);
      if (
        await materializeHashedPackage(
          hashedPackage.hashedPath,
          hashedPackage.hashedName,
        )
      ) {
        materialized += 1;
      }
    }
  }

  console.log(`Standalone externals materializados: ${materialized}/${total}`);
}

await main();
