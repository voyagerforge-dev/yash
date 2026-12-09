#!/usr/bin/env node
/**
 * Incremental pull of voyagerforge-dev/yash root knowledge docs and content ledger.
 * Zero runtime dependencies (Node >= 20). No GitHub CLI or auth required.
 *
 * Usage:
 *   node scripts/pull-yash.mjs
 *   node scripts/pull-yash.mjs --dir ~/.cache/yash
 *   YASH_PULL_DIR=/path node scripts/pull-yash.mjs
 */
import { createHash } from "node:crypto";
import { existsSync, realpathSync } from "node:fs";
import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { dirname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const OWNER = "voyagerforge-dev";
const REPO = "yash";
const BRANCH = "main";
const FETCH_TIMEOUT_MS = 15_000;
const ROOT_DOCS = [
  "ENTRY.md",
  "WHO.md",
  "EXPERIENCE.md",
  "HOW_I_WORK.md",
  "PROJECTS.md",
  "OPINIONS.md",
  "VOICE.md",
  "ROLE_FIT.md",
];

const RAW_BASE = `https://raw.githubusercontent.com/${OWNER}/${REPO}/${BRANCH}`;

function usage() {
  console.log(`Usage: node scripts/pull-yash.mjs [--dir <cacheDir>] [--help]

Incrementally syncs root knowledge docs and content/*.md verified against
content/MANIFEST.json from ${OWNER}/${REPO}@${BRANCH} on raw.githubusercontent.com.
On a hard fetch failure it exits non-zero and leaves any existing local copy untouched.

Options:
  --dir <path>   Local cache directory (default: $YASH_PULL_DIR or ~/.cache/yash)
  --help         Show this help
`);
}

export function parseArgs(argv) {
  const out = { dir: process.env.YASH_PULL_DIR || null, help: false };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--help" || arg === "-h") out.help = true;
    else if (arg === "--dir") {
      if (i + 1 >= argv.length || !argv[i + 1]) {
        throw new Error("Missing value for --dir");
      }
      out.dir = argv[++i];
    } else if (arg.startsWith("--dir=")) {
      const value = arg.slice(6);
      if (!value) throw new Error("Missing value for --dir");
      out.dir = value;
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }
  return out;
}

function defaultCacheDir() {
  return join(homedir() || ".", ".cache", "yash");
}

function sha256(buf) {
  return createHash("sha256").update(buf).digest("hex");
}

function isSafeContentPath(rel, cacheDir) {
  if (!rel || typeof rel !== "string") return false;
  if (!rel.startsWith("content/") || rel.includes("..") || rel.includes("\\")) return false;
  const contentRoot = resolve(cacheDir, "content") + sep;
  const dest = resolve(cacheDir, rel);
  return dest.startsWith(contentRoot);
}

function createFetcher(fetchImpl) {
  return async function fetchBytes(relPath) {
    const url = `${RAW_BASE}/${relPath}`;
    let res;
    try {
      res = await fetchImpl(url, {
        redirect: "follow",
        signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      });
    } catch (err) {
      throw new Error(`Failed to fetch ${relPath}: ${err?.message || err} for ${url}`);
    }
    if (!res.ok) {
      throw new Error(`Failed to fetch ${relPath}: HTTP ${res.status} for ${url}`);
    }
    return Buffer.from(await res.arrayBuffer());
  };
}

async function readJsonSafe(path, fallback) {
  if (!existsSync(path)) return fallback;
  try {
    return JSON.parse(await readFile(path, "utf8"));
  } catch {
    return fallback;
  }
}

export async function pullYash({
  dir = null,
  fetchImpl = fetch,
} = {}) {
  const cacheDir = resolve(dir || defaultCacheDir());
  const metaPath = join(cacheDir, ".pull-meta.json");
  if (existsSync(cacheDir) && !existsSync(metaPath) && (await readdir(cacheDir)).length > 0) {
    throw new Error(`Refusing to use non-empty directory not created by pull-yash: ${cacheDir}`);
  }

  const fetchBytes = createFetcher(fetchImpl);

  const manifestBuf = await fetchBytes("content/MANIFEST.json");
  let remoteManifest;
  try {
    remoteManifest = JSON.parse(manifestBuf.toString("utf8"));
  } catch (err) {
    throw new Error(`Invalid remote content/MANIFEST.json JSON: ${err.message}`);
  }
  if (!remoteManifest || remoteManifest.version !== 1 || !Array.isArray(remoteManifest.files)) {
    throw new Error("Invalid remote content/MANIFEST.json schema");
  }

  const localManifest = await readJsonSafe(join(cacheDir, "content", "MANIFEST.json"), {
    version: 1,
    files: [],
  });

  const localByPath = new Map((localManifest.files || []).map((f) => [f.path, f]));
  const remoteFiles = remoteManifest.files || [];
  const remotePaths = new Set();

  const contentWrites = [];
  let added = 0;
  let updated = 0;
  let removed = 0;

  for (const entry of remoteFiles) {
    if (!entry || typeof entry !== "object") {
      throw new Error("Invalid manifest entry");
    }
    const rel = entry.path;
    if (!isSafeContentPath(rel, cacheDir)) {
      throw new Error(`Unsafe manifest path: ${rel}`);
    }
    if (!entry.sha256 || !/^[0-9a-f]{64}$/i.test(entry.sha256)) {
      throw new Error(`Missing or invalid SHA-256 in manifest for ${rel}`);
    }
    remotePaths.add(rel);

    const dest = resolve(cacheDir, rel);
    const local = localByPath.get(rel);
    if (
      local &&
      typeof local.sha256 === "string" &&
      local.sha256.toLowerCase() === entry.sha256.toLowerCase() &&
      existsSync(dest)
    ) {
      continue;
    }

    const buf = await fetchBytes(rel);
    const actualHash = sha256(buf);
    if (actualHash !== entry.sha256.toLowerCase()) {
      throw new Error(`SHA-256 mismatch for ${rel}: got ${actualHash}, expected ${entry.sha256}`);
    }
    contentWrites.push({ dest, buf });
    if (local) updated += 1;
    else added += 1;
  }

  const meta = await readJsonSafe(metaPath, { doc_hashes: {} });
  const docHashes = { ...(meta.doc_hashes || {}) };
  const docWrites = [];

  for (const doc of ROOT_DOCS) {
    const buf = await fetchBytes(doc);
    const hash = sha256(buf);
    const dest = join(cacheDir, doc);
    if (docHashes[doc] === hash && existsSync(dest)) continue;
    docWrites.push({ dest, buf });
    if (docHashes[doc]) updated += 1;
    else added += 1;
    docHashes[doc] = hash;
  }

  const contentRemovals = [];
  for (const rel of localByPath.keys()) {
    if (remotePaths.has(rel) || !isSafeContentPath(rel, cacheDir)) continue;
    contentRemovals.push(resolve(cacheDir, rel));
    removed += 1;
  }

  await mkdir(cacheDir, { recursive: true });
  if (!existsSync(metaPath)) {
    await writeFile(metaPath, JSON.stringify({ doc_hashes: {} }, null, 2) + "\n");
  }
  await mkdir(join(cacheDir, "content"), { recursive: true });
  for (const { dest, buf } of contentWrites) {
    await mkdir(dirname(dest), { recursive: true });
    await writeFile(dest, buf);
  }
  for (const dest of contentRemovals) {
    await rm(dest, { force: true });
  }
  await writeFile(join(cacheDir, "content", "MANIFEST.json"), manifestBuf);

  for (const { dest, buf } of docWrites) {
    await writeFile(dest, buf);
  }
  await writeFile(
    metaPath,
    JSON.stringify({ doc_hashes: docHashes, updated_at: new Date().toISOString() }, null, 2) + "\n"
  );

  return { added, updated, removed, cacheDir };
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    usage();
    return;
  }

  const { added, updated, removed, cacheDir } = await pullYash({ dir: args.dir });
  console.log(`pull-yash: ${added} new / ${updated} updated / ${removed} removed -> ${cacheDir}`);
}

function isMainModule() {
  if (!process.argv[1]) return false;
  return realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url));
}

if (isMainModule()) {
  main().catch((err) => {
    console.error(`pull-yash: ${err.message || err}`);
    process.exit(1);
  });
}
