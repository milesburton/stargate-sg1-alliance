import { mkdtemp, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { strToU8, zipSync } from "fflate";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { entrySegments, install, sha256Hex } from "../src/install.ts";
import { type Release, XBASED } from "../src/release.ts";

const releaseFor = (bytes: Uint8Array): Release => ({
  version: "test",
  url: "https://example.invalid/test.zip",
  sha256: sha256Hex(bytes),
});

describe("entrySegments", () => {
  it("splits on backslashes and forward slashes", () => {
    expect(entrySegments("cheats\\4A570006/a b.etm")).toEqual([
      "cheats",
      "4A570006",
      "a b.etm",
    ]);
  });

  it.each(["..\\evil", "a/../../evil", "/etc/passwd", "\\evil", "C:\\evil"])(
    "rejects %s",
    (name) => {
      expect(() => entrySegments(name)).toThrow("Unsafe path");
    },
  );
});

describe("install", () => {
  const state = { root: "" };

  beforeEach(async () => {
    state.root = await mkdtemp(join(tmpdir(), "sg1-"));
  });

  afterEach(async () => {
    await rm(state.root, { recursive: true, force: true });
  });

  const archive = zipSync({
    "xbased.exe": strToU8("binary"),
    "mods\\x\\patch.ips": strToU8("patch"),
    "mods\\empty\\": new Uint8Array(),
  });

  it("unpacks into folders and creates games/", async () => {
    const target = join(state.root, "new");
    const count = await install(
      target,
      releaseFor(archive),
      async () => archive,
    );

    expect(count).toBe(2);
    expect(await readFile(join(target, "mods/x/patch.ips"), "utf8")).toBe(
      "patch",
    );
    expect(await readdir(join(target, "games"))).toEqual([]);
  });

  it("refuses a directory that is not empty, without downloading", async () => {
    await writeFile(join(state.root, "keep.txt"), "mine");
    const download = async (): Promise<Uint8Array> => {
      throw new Error("should not download");
    };

    await expect(
      install(state.root, releaseFor(archive), download),
    ).rejects.toThrow("not empty");
  });

  it("writes nothing when the checksum differs", async () => {
    const release = { ...releaseFor(archive), sha256: "0".repeat(64) };

    await expect(
      install(state.root, release, async () => archive),
    ).rejects.toThrow("Checksum mismatch");
    expect(await readdir(state.root)).toEqual([]);
  });

  it("writes nothing when any path is unsafe", async () => {
    const bad = zipSync({ "ok.txt": strToU8("a"), "..\\evil": strToU8("b") });

    await expect(
      install(state.root, releaseFor(bad), async () => bad),
    ).rejects.toThrow("Unsafe path");
    expect(await readdir(state.root)).toEqual([]);
  });

  it("reports other filesystem errors", async () => {
    const file = join(state.root, "file");
    await writeFile(file, "x");

    await expect(
      install(file, releaseFor(archive), async () => archive),
    ).rejects.toThrow("ENOTDIR");
  });
});

describe("pinned release", () => {
  it("points at the matching upstream version with a full checksum", () => {
    expect(XBASED.url).toContain(`/v${XBASED.version}/`);
    expect(XBASED.sha256).toMatch(/^[0-9a-f]{64}$/);
  });
});
