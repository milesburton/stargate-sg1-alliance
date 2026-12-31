# Stargate SG-1: The Alliance, playable again

_Stargate SG-1: The Alliance_ was an Xbox game cancelled before release. This
repository records how to run its 15 December 2005 prototype build (title ID
`4A570006`) on a modern Windows PC. The aim is preservation.

**No game files are included or linked, and none may be added.** You need your
own copy of the prototype. The game and its assets remain the property of their
rights holders. This project is not affiliated with them or with Microsoft.

## Status

| What                                           | State                   |
| ---------------------------------------------- | ----------------------- |
| Emulator install, pinned and checksum-verified | Scripted                |
| Prototype appears in the emulator's library    | Seen with xbased 1.2.13 |
| How well the prototype plays                   | Not yet recorded        |

## Requirements

- Windows 10 or 11, x64
- A GPU with Vulkan 1.1 or newer (1.3 recommended) and a CPU with SSE4.1
- Node.js 22.18 or newer (for the setup script; it also runs from WSL)
- Your own copy of the prototype: ISO, XISO, CHD, or the extracted folder
  containing `default.xbe`

## Quick start

```sh
npm ci
npm run setup -- <path to an empty folder>
```

The script downloads [xbased](https://github.com/crazyriddler/xbased) 1.2.13
from its official release, checks its SHA-256 and unpacks it. It will not write
into a folder that already has files in it.

Then:

1. Copy your disc image into the `games` folder of the install.
2. Run `xbased.exe`.
3. Choose **Games**, then **Add games**, and select the image.

From WSL, install to a Windows drive, for example
`/mnt/c/Games/stargate`.

## Making a disc image

If your copy is an extracted folder, xbased can run it as it is. To build an
ISO instead, use [extract-xiso](https://github.com/XboxDev/extract-xiso):

```sh
extract-xiso -c "<game folder containing default.xbe>" stargate-sg-1-the-alliance.iso
```

Generic tools such as `mkisofs` do not work: Xbox discs use the XDVDFS file
system, not ISO 9660.

## Development

```sh
npm run check    # lint, typecheck and tests
npm run format
```

To move to a newer xbased, update [src/release.ts](src/release.ts) with the
version, URL and SHA-256 from upstream's `SHA256SUMS.txt`, then test the game
again and update the status table.

## Credits

xbased is by [crazyriddler](https://github.com/crazyriddler) and is licensed
GPL-3.0-or-later. It is downloaded from upstream and not redistributed here.

## Licence

The scripts and docs are MIT licensed. That grants no rights to the game.
