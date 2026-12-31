import { createHash } from "node:crypto";
import { mkdir, readdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { unzipSync } from "fflate";
import type { Release } from "./release.ts";

export type Download = (url: string) => Promise<Uint8Array>;

export const sha256Hex = (bytes: Uint8Array): string =>
  createHash("sha256").update(bytes).digest("hex");

/**
 * Turns a zip entry name into path segments below the install directory.
 * Upstream's zip separates folders with backslashes. Names that could land
 * outside the directory are rejected.
 */
export const entrySegments = (name: string): readonly string[] => {
  const segments = name.split(/[\\/]/).filter((s) => s !== "" && s !== ".");
  const unsafe =
    /^[\\/]/.test(name) || segments.some((s) => s === ".." || s.includes(":"));
  if (unsafe) throw new Error(`Unsafe path in archive: ${name}`);
  return segments;
};

const isDirectoryEntry = (name: string): boolean => /[\\/]$/.test(name);

const isEmptyOrMissing = async (dir: string): Promise<boolean> => {
  try {
    return (await readdir(dir)).length === 0;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return true;
    throw error;
  }
};

/**
 * Downloads, verifies and unpacks the emulator into an empty directory.
 * Returns the number of files written.
 */
export const install = async (
  target: string,
  release: Release,
  download: Download,
): Promise<number> => {
  if (!(await isEmptyOrMissing(target))) {
    throw new Error(`Refusing to install: ${target} is not empty`);
  }

  const archive = await download(release.url);
  const actual = sha256Hex(archive);
  if (actual !== release.sha256) {
    throw new Error(
      `Checksum mismatch: expected ${release.sha256}, got ${actual}`,
    );
  }

  // Every path is checked before the first file is written.
  const files = Object.entries(unzipSync(archive))
    .filter(([name]) => !isDirectoryEntry(name))
    .map(([name, data]) => ({
      path: join(target, ...entrySegments(name)),
      data,
    }));

  await mkdir(join(target, "games"), { recursive: true });
  for (const { path, data } of files) {
    await mkdir(dirname(path), { recursive: true });
    await writeFile(path, data, { flag: "wx" });
  }
  return files.length;
};
