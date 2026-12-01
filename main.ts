// Cutest Dog Picture Showdown: the dog entry's runner.
// It copies the golden puppy picture (entry.png, in this folder)
// into the output folder the judge reads, as /output/entry.png.
// Before copying it checks the picture itself: it must be a real
// PNG, no bigger than 1 MiB, and no side longer than 1024 pixels.
// Try it locally with: node main.ts out
// (an optional folder argument overrides the default /output)

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

function die(message: string): never {
  console.error(message);
  process.exit(1);
}

const picture = new URL("./entry.png", import.meta.url);
if (!existsSync(picture)) {
  die("cannot find entry.png beside main.ts");
}

const data = readFileSync(picture);
const LIMIT = 1048576;
if (data.length > LIMIT) {
  die(`entry.png is ${data.length} bytes, over the 1 MiB cap`);
}

const magic = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
if (!data.subarray(0, 8).equals(magic)) {
  die("entry.png does not start with the PNG signature");
}

const firstChunk = data.toString("ascii", 12, 16);
if (firstChunk !== "IHDR" || data.length < 24) {
  die("entry.png has no IHDR chunk, so its size cannot be read");
}

const wide = data.readUInt32BE(16);
const tall = data.readUInt32BE(20);
const SIDE = 1024;
if (wide < 1 || tall < 1 || wide > SIDE || tall > SIDE) {
  die(`entry.png is ${wide}x${tall}, outside the 1 to 1024 range`);
}

const dest = process.argv[2] ?? process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(dest, { recursive: true });
const target = join(dest, "entry.png");
writeFileSync(target, data);

// Read the copy back and make sure nothing was lost on the way.
const written = readFileSync(target);
if (written.length !== data.length) {
  die(`wrote ${written.length} bytes but the picture is ${data.length} bytes`);
}
if (!written.equals(data)) {
  die("the copy in the output folder does not match entry.png");
}
console.log(`copied entry.png (${data.length} bytes, ${wide}x${tall}) into ${dest}`);
