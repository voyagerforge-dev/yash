#!/usr/bin/env node
/**
 * Fails when a link cited in the persona files cannot be read signed out.
 * Zero runtime dependencies (Node >= 20). Run: node scripts/check-links.mjs
 */
import { randomUUID } from "node:crypto";
import { readdirSync, readFileSync, realpathSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

// Code, workflows and licence texts cite nothing about Yash, and the tests name dead links on purpose.
const SKIPPED_DIRS = new Set([".git", ".github", "LICENSES", "node_modules", "scripts"]);
const CITING_FILE = /\.(md|json|yaml|yml)$/;
const LINK_IN_TEXT = /https?:\/\/[^\s<>"'`()[\]{}|\\]+/g;
// Prefixes that other addresses are built on. Neither is a page, and neither answers on its own.
const BASE_ADDRESSES = new Set([
  "https://raw.githubusercontent.com/voyagerforge-dev/yash/main",
  "https://cdn.jsdelivr.net/gh/voyagerforge-dev/yash@main",
]);
// Answers that refuse automated readers say nothing about the page. LinkedIn sends 999.
const REFUSALS = new Set([403, 429, 999]);
const AT_ONCE = 6;

export function citedLinks(root) {
  const links = new Map();
  const walk = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) {
        if (!SKIPPED_DIRS.has(entry.name)) walk(path);
        continue;
      }
      if (!CITING_FILE.test(entry.name)) continue;
      for (const found of readFileSync(path, "utf8").match(LINK_IN_TEXT) ?? []) {
        const url = found.replace(/[.,;:!?*_]+$/, "");
        if (BASE_ADDRESSES.has(url.replace(/\/$/, ""))) continue;
        if (!links.has(url)) links.set(url, new Set());
        links.get(url).add(relative(root, path));
      }
    }
  };
  walk(root);
  return links;
}

// A YouTube watch page answers 200 for a removed video; its oEmbed address does not.
function addressToRead(url) {
  const { hostname, pathname } = new URL(url);
  const isVideo = hostname === "youtu.be" || (hostname === "www.youtube.com" && pathname === "/watch");
  return isVideo ? `https://www.youtube.com/oembed?url=${encodeURIComponent(url)}&format=json` : url;
}

async function read(url, fetchImpl) {
  const res = await fetchImpl(url, {
    headers: { "User-Agent": "yash-link-check" },
    redirect: "follow",
    signal: AbortSignal.timeout(20_000),
  });
  const body = await res.text();
  const title = body.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1].trim() ?? "";
  return { status: res.status, ok: res.ok, title };
}

export async function checkLinks({ root, fetchImpl = fetch }) {
  const missingPages = new Map();
  const missingPage = (origin) => {
    if (!missingPages.has(origin)) {
      missingPages.set(origin, read(`${origin}/link-check-${randomUUID()}`, fetchImpl));
    }
    return missingPages.get(origin);
  };

  const judge = async (url) => {
    const page = await read(addressToRead(url), fetchImpl);
    if (REFUSALS.has(page.status)) return { unchecked: `HTTP ${page.status}` };
    if (!page.ok) return { dead: `HTTP ${page.status}` };
    const { origin, pathname } = new URL(url);
    if (pathname === "/" || !page.title) return {};
    // Some sites answer 200 for a missing page, with the home page, so the status alone proves nothing.
    const missing = await missingPage(origin);
    if (REFUSALS.has(missing.status)) return { unchecked: `HTTP ${missing.status}` };
    if (missing.ok && missing.title === page.title) {
      return { dead: "the site serves the same page for an address that does not exist" };
    }
    return {};
  };

  const links = citedLinks(root);
  const queue = [...links.keys()].sort();
  const dead = [];
  const unchecked = [];
  const worker = async () => {
    for (let url = queue.shift(); url; url = queue.shift()) {
      const files = [...links.get(url)].sort();
      try {
        const verdict = await judge(url);
        if (verdict.dead) dead.push({ url, reason: verdict.dead, files });
        if (verdict.unchecked) unchecked.push({ url, reason: verdict.unchecked, files });
      } catch (err) {
        dead.push({ url, reason: err.cause?.message || err.message, files });
      }
    }
  };
  await Promise.all(Array.from({ length: AT_ONCE }, worker));
  return { total: links.size, dead, unchecked };
}

async function main() {
  const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
  const { total, dead, unchecked } = await checkLinks({ root });
  for (const link of unchecked) console.log(`NOT CHECKED (${link.reason}): ${link.url}`);
  for (const link of dead) {
    console.error(`DEAD (${link.reason}): ${link.url}\n  cited in ${link.files.join(", ")}`);
  }
  console.log(`check-links: ${total} cited links, ${dead.length} dead, ${unchecked.length} not checked`);
  // No links at all means the collection broke, which must not read as a pass.
  if (dead.length > 0 || total === 0) process.exitCode = 1;
}

if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) {
  await main();
}
