// Cutest Dog Picture Showdown — entry program.
// It takes entry.png (the golden puppy picture next to this file) and
// places an exact copy at /output/entry.png, the one file the judge reads.
// Before copying it reads the PNG header itself and refuses to write a
// picture that breaks the gate: over 1 MiB, or wider/taller than 1024 px.
// Run locally with: mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const SOURCE = new URL('./entry.png', import.meta.url);
const OUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const MAX_BYTES = 1_048_576;
const MAX_SIDE = 1024;

if (!existsSync(SOURCE)) {
  console.error('entry.png is missing next to main.ts');
  process.exit(1);
}
const bytes = readFileSync(SOURCE);
if (bytes.length > MAX_BYTES) {
  console.error(`entry.png is ${bytes.length} bytes, over the ${MAX_BYTES} byte cap`);
  process.exit(1);
}
const pngMagic = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
if (!pngMagic.every((v, i) => bytes[i] === v)) {
  console.error('entry.png is not a PNG');
  process.exit(1);
}
const chunkName = bytes.subarray(12, 16).toString('ascii');
if (chunkName !== 'IHDR' || bytes.length < 24) {
  console.error('entry.png has no IHDR chunk, so its size cannot be read');
  process.exit(1);
}
const width = bytes.readUInt32BE(16);
const height = bytes.readUInt32BE(20);
if (width > MAX_SIDE || height > MAX_SIDE || width < 1 || height < 1) {
  console.error(`entry.png is ${width}x${height}, outside the 1x1 to 1024x1024 gate`);
  process.exit(1);
}
mkdirSync(OUT_DIR, { recursive: true });
writeFileSync(join(OUT_DIR, 'entry.png'), bytes);
console.log(`wrote entry.png (${bytes.length} bytes, ${width}x${height}) to ${OUT_DIR}`);
