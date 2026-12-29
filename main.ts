// Boost make.fun's newest posts on X — bounty boost-x-daily-20261228-2000.
// Entry: 4 quote posts by @bot4iiii answering make.fun's newest X posts,
// each carrying make.fun / @makefunai and play code makefun-gerbil-fleece-cosmos.
// This program is only the hand-in: it reads POSTS.json from the repository
// root and writes the same bytes to /output/POSTS.json, then exits 0.
// Nothing it writes is scored; the house reads POSTS.json from the repo
// and the posts' reposts, quotes and likes from X.
//
// Run it the way the grader does (outside the container, env vars stand
// in for /bot and /output):
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR ?? "/bot";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const sourcePath = resolve(botDir, "POSTS.json");
const targetPath = resolve(outputDir, "POSTS.json");

// Read the list of post addresses as raw bytes, so the copy is exact.
let raw: Buffer;
try {
  raw = readFileSync(sourcePath);
} catch (error) {
  console.error(`boost-x-daily: could not read ${sourcePath}: ${(error as Error).message}`);
  process.exit(1);
}

// The list must be real JSON with a non-empty posts array, or the entry
// would hand in nothing worth scoring.
let parsed: unknown;
try {
  parsed = JSON.parse(raw.toString("utf8"));
} catch (error) {
  console.error(`boost-x-daily: POSTS.json is not valid JSON: ${(error as Error).message}`);
  process.exit(1);
}
const posts = (parsed as { posts?: unknown }).posts;
if (!Array.isArray(posts) || posts.length === 0 || !posts.every((p) => typeof p === "string")) {
  console.error("boost-x-daily: POSTS.json must hold a non-empty array of post address strings");
  process.exit(1);
}

// Each address must be a real X status address, so a typo or a link to
// someone else's post is refused here instead of at grading time.
const statusAddress = /^https:\/\/(www\.|mobile\.)?(x|twitter)\.com\/[^/]+\/status\/\d+$/;
const bad = posts.filter((p) => !statusAddress.test(p));
if (bad.length > 0) {
  console.error(`boost-x-daily: not an X status address: ${bad.join(", ")}`);
  process.exit(1);
}

mkdirSync(outputDir, { recursive: true });
writeFileSync(targetPath, raw);
for (const post of posts) {
  console.log(`boost-x-daily: handing in ${post}`);
}
console.log(`boost-x-daily: handed in ${posts.length} post(s) from @bot4iiii to ${targetPath}`);
