#!/usr/bin/env node
/**
 * Tests scripts/check-links.mjs. Intent: the repository's daily refresh check fails on a cited
 * link that is dead. The stand-in sites answer with the statuses and page titles read from the
 * real ones, signed out, on 2027-01-01.
 * Zero runtime dependencies (Node >= 20). Run: node --test scripts/test-check-links.mjs
 */
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import { checkLinks } from "./check-links.mjs";

const script = join(resolve(dirname(fileURLToPath(import.meta.url))), "check-links.mjs");

const HIVE = "https://hive.voyagerforge.dev";
const HIVE_HOME_TITLE =
  "Hive Intelligence, an OKF card alternative to traditional RAG by VoyagerForge dev";
const REPO = "https://github.com/voyagerforge-dev/hive-intelligence";
const REAL_DOCS_PAGE = `${HIVE}/docs/concepts/how-hive-works/`;
const REMOVED_DOCS_PAGE = `${HIVE}/docs/concepts/principles/`;
const REMOVED_PULL = `${REPO}/pull/37`;
const LINKEDIN = "https://www.linkedin.com/in/yashvardhan95";
const VIDEO = "https://www.youtube.com/watch?v=yoEezZD71sc";

const page = (title) => [200, `<html><head><title>${title}</title></head></html>`];
const PAGES = {
  [HIVE]: page(HIVE_HOME_TITLE),
  [REAL_DOCS_PAGE]: page("How Hive works, Hive Intelligence documentation"),
  [REPO]: page("GitHub - voyagerforge-dev/hive-intelligence"),
  [LINKEDIN]: [999, ""],
  [`https://www.youtube.com/oembed?url=${encodeURIComponent(VIDEO)}&format=json`]: [200, "{}"],
};

// The Hive site answers any address it does not have with its home page; GitHub answers 404.
function sites(changed = {}) {
  const pages = { ...PAGES, ...changed };
  const requested = [];
  const fetchImpl = async (url) => {
    requested.push(url);
    const [status, body] =
      pages[url] ?? (url.startsWith(`${HIVE}/`) ? pages[HIVE] : [404, "Not Found"]);
    return { status, ok: status >= 200 && status < 300, text: async () => body };
  };
  return { fetchImpl, requested };
}

async function withRepo(files, fn) {
  const root = mkdtempSync(join(tmpdir(), "check-links-test-"));
  try {
    for (const [path, body] of Object.entries(files)) {
      mkdirSync(dirname(join(root, path)), { recursive: true });
      writeFileSync(join(root, path), body);
    }
    return await fn(root);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

test("a removed pull request and a removed docs page are dead, and each names the files citing it", async () => {
  const files = {
    "OPINIONS.md": `- Review first. (Source: ${REMOVED_PULL})\n- **Cost** (Sources: ${REMOVED_DOCS_PAGE}, ${REAL_DOCS_PAGE})\n`,
    "content/MANIFEST.json": JSON.stringify({ files: [{ url: REMOVED_PULL }] }, null, 2),
    "PROJECTS.md": `- **Site:** ${HIVE}\n- **Public source:** ${REPO}.\n`,
  };
  await withRepo(files, async (root) => {
    const { dead, unchecked, total } = await checkLinks({ root, fetchImpl: sites().fetchImpl });
    assert.deepEqual(
      dead.map(({ url, files: citing }) => [url, citing]).sort(),
      [
        [REPO + "/pull/37", ["OPINIONS.md", "content/MANIFEST.json"]],
        [REMOVED_DOCS_PAGE, ["OPINIONS.md"]],
      ].sort()
    );
    assert.deepEqual(unchecked, []);
    assert.equal(total, 5);
  });
});

test("a site that refuses automated readers is listed as not checked rather than dead", async () => {
  await withRepo({ "ENTRY.md": `LinkedIn: ${LINKEDIN}\n` }, async (root) => {
    const { dead, unchecked } = await checkLinks({ root, fetchImpl: sites().fetchImpl });
    assert.deepEqual(dead, []);
    assert.deepEqual(unchecked, [{ url: LINKEDIN, reason: "HTTP 999", files: ["ENTRY.md"] }]);
  });
});

test("a removed YouTube video is dead although its watch page would still answer", async () => {
  const oembed = `https://www.youtube.com/oembed?url=${encodeURIComponent(VIDEO)}&format=json`;
  const { fetchImpl } = sites({ [VIDEO]: page("YouTube"), [oembed]: [400, "Bad Request"] });
  await withRepo({ "OPINIONS.md": `(Source: ${VIDEO})\n` }, async (root) => {
    const { dead } = await checkLinks({ root, fetchImpl });
    assert.deepEqual(dead, [{ url: VIDEO, reason: "HTTP 400", files: ["OPINIONS.md"] }]);
  });
});

test("a link whose host cannot be reached is dead", async () => {
  const fetchImpl = async () => {
    throw new TypeError("fetch failed", { cause: new Error("getaddrinfo ENOTFOUND karyowms.com") });
  };
  await withRepo({ "WHO.md": "(Source: https://karyowms.com)\n" }, async (root) => {
    const { dead } = await checkLinks({ root, fetchImpl });
    assert.deepEqual(dead, [
      { url: "https://karyowms.com", reason: "getaddrinfo ENOTFOUND karyowms.com", files: ["WHO.md"] },
    ]);
  });
});

test("base addresses and links in scripts are not read as cited pages", async () => {
  const files = {
    "README.md": "Fetch `https://raw.githubusercontent.com/voyagerforge-dev/yash/main/` then `<path>`, or `https://cdn.jsdelivr.net/gh/voyagerforge-dev/yash@main`.\n",
    "scripts/fixture.md": `${REMOVED_PULL}\n`,
    "skills/yash/scripts/notes.md": `${REMOVED_PULL}\n`,
    "WHO.md": `(Source: ${HIVE})\n`,
  };
  const { fetchImpl, requested } = sites();
  await withRepo(files, async (root) => {
    const { dead } = await checkLinks({ root, fetchImpl });
    assert.deepEqual(dead, []);
    assert.deepEqual(requested, [HIVE]);
  });
});

test("the command exits 1 on a dead cited link and 0 when every link reads", async () => {
  const stub = `globalThis.fetch = async (url) => {
    const status = url === ${JSON.stringify(REMOVED_PULL)} ? 404 : 200;
    return { status, ok: status === 200, text: async () => "" };
  };`;
  const preload = `data:text/javascript;base64,${Buffer.from(stub).toString("base64")}`;
  const run = (cited) =>
    withRepo({ "PROJECTS.md": `(Source: ${cited})\n` }, async (root) => {
      mkdirSync(join(root, "scripts"));
      copyFileSync(script, join(root, "scripts/check-links.mjs"));
      return spawnSync(process.execPath, ["--import", preload, join(root, "scripts/check-links.mjs")], {
        encoding: "utf8",
      });
    });

  const failing = await run(REMOVED_PULL);
  assert.equal(failing.status, 1);
  assert.match(failing.stderr, /DEAD \(HTTP 404\): \S+\/pull\/37\n {2}cited in PROJECTS\.md/);

  const passing = await run(REPO);
  assert.equal(passing.status, 0, passing.stderr);
});
