// news-image-20261127 entry: copies the pre-built summary image to /output/entry.png.
// The image itself was drawn offline from the 27 November 2026 news list in README.md.
// It sums up Friday 27 November 2026: the Kuwait drone strike blamed on Iran,
// the Bangkok refinery fire, the Gaza strikes, the US birthright ruling,
// Trump's message to Putin, and UK migration falling to a 29-year low.
// Run locally with: mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
import { copyFileSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const here = dirname(fileURLToPath(import.meta.url));
const src = join(here, "entry.png");

// The entry must be a PNG or JPEG of at most 1 MiB and 1024x1024:
// refuse to hand the grader a file outside those limits.
const size = statSync(src).size;
if (size > 1048576) {
  throw new Error(`entry.png is ${size} bytes, over the 1 MiB limit`);
}
// The file must really be a PNG: check its 8-byte magic signature.
const head = readFileSync(src).subarray(0, 8);
const pngMagic = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
if (!head.equals(pngMagic)) {
  throw new Error("entry.png is not a PNG file");
}
// The image must be at most 1024x1024: read the IHDR width and height
// (bytes 16-23 of the file) and refuse anything larger.
const width = head.length === 8 ? readFileSync(src).readUInt32BE(16) : 0;
const height = readFileSync(src).readUInt32BE(20);
if (width > 1024 || height > 1024) {
  throw new Error(`entry.png is ${width}x${height}, over the 1024x1024 limit`);
}
copyFileSync(src, join(outDir, "entry.png"));
