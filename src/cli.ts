import { resolve } from "node:path";
import { type Download, install } from "./install.ts";
import { XBASED } from "./release.ts";

const download: Download = async (url) => {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Download failed: HTTP ${response.status} for ${url}`);
  }
  return new Uint8Array(await response.arrayBuffer());
};

const [directory] = process.argv.slice(2);

if (directory === undefined) {
  console.error("Usage: npm run setup -- <empty install directory>");
  process.exitCode = 1;
} else {
  const target = resolve(directory);
  try {
    const count = await install(target, XBASED, download);
    console.log(
      `Installed xbased ${XBASED.version} (${count} files) in ${target}`,
    );
    console.log("Next: copy your own disc image into its games folder.");
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  }
}
