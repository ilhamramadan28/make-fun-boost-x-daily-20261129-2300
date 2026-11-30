// Entry program for the make.fun Boost X bounty (boost-x-daily-20261129-2300).
//
// What the entry really is: ilham's own quote posts on X (up to four),
// each quoting a different @makefunai post, carrying make.fun or the tag
// plus his play code. The house reads POSTS.json out of this repository
// and the posts' reposts, quotes and likes from X. Nothing scored comes
// from what this program writes.
//
// So the program is deliberately tiny: it reads POSTS.json from the
// repository, checks it holds a list of one to four post addresses, and
// copies it byte-for-byte into the output directory. It exits 0 on
// success and 1 on any problem.
//
// The grader mounts this repo read-only at /bot and gives a writable
// /output. Locally: MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const repoRoot = process.env.MAKEFUN_BOT_DIR ?? "/bot";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const inputPath = join(repoRoot, "POSTS.json");
const outputPath = join(outputDir, "POSTS.json");

function fail(message: string): never {
  console.error(message);
  process.exit(1);
}

let bytes: Buffer;
try {
  bytes = readFileSync(inputPath);
} catch (error) {
  fail(`cannot read ${inputPath}: ${(error as Error).message}`);
}

let doc: unknown;
try {
  doc = JSON.parse(bytes.toString("utf8"));
} catch (error) {
  fail(`POSTS.json is not valid JSON: ${(error as Error).message}`);
}

const list = (doc as { posts?: unknown }).posts;
if (!Array.isArray(list)) {
  fail('POSTS.json must be an object like {"posts": [...]}');
}
if (list.length < 1 || list.length > 4) {
  fail(`POSTS.json must list 1 to 4 posts, found ${list.length}`);
}
for (const item of list) {
  if (typeof item !== "string" || !item.startsWith("https://")) {
    fail(`POSTS.json entry is not an https address: ${String(item)}`);
  }
  if (!item.includes("/status/")) {
    fail(`POSTS.json entry is not an X post address: ${item}`);
  }
}

mkdirSync(outputDir, { recursive: true });
writeFileSync(outputPath, bytes, { mode: 0o644 });
