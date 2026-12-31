/** The upstream emulator build this setup is pinned to. */
export type Release = Readonly<{
  version: string;
  url: string;
  sha256: string;
}>;

export const XBASED: Release = {
  version: "1.2.13",
  url: "https://github.com/crazyriddler/xbased/releases/download/v1.2.13/xbased-1.2.13-windows-x64.zip",
  sha256: "433dfab40a13b8354d5f34f49125e251d39eb8850a81b21644ffb93189b16d04",
};
