#!/usr/bin/env node
/**
 * Tests scripts/pull-yash.mjs: --dir handling, incremental sync from raw.githubusercontent.com,
 * clean stdout/stderr on quiet success, non-zero exit on hard failure, and failure behaviour
 * that leaves no half-filled directory and keeps an existing local copy untouched.
 * Zero runtime dependencies (Node >= 20). Run: node --test scripts/test-pull-yash.mjs
 */
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import { parseArgs, pullYash } from "./pull-yash.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const pullScript = join(root, "scripts/pull-yash.mjs");
const RAW_BASE = "https://raw.githubusercontent.com/voyagerforge-dev/yash/main";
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

function sha256(text) {
  return createHash("sha256").update(Buffer.from(text, "utf8")).digest("hex");
}

function makeFixture({ contentFiles = { "content/2026-12-06_site_sample.md": "# Sample\nhttps://yash.voyagerforge.dev\n" }, docSuffix = "v1" } = {}) {
  const files = new Map();
  const manifestEntries = [];
  for (const [path, body] of Object.entries(contentFiles)) {
    files.set(path, body);
    manifestEntries.push({
      path,
      url: "https://yash.voyagerforge.dev",
      sha256: sha256(body),
    });
  }
  files.set(
    "content/MANIFEST.json",
    JSON.stringify({ version: 1, files: manifestEntries }, null, 2) + "\n"
  );
  for (const doc of ROOT_DOCS) {
    files.set(doc, `# ${doc} (${docSuffix})\n`);
  }
  return files;
}

function makeMockResponse(body, status = 200) {
  const buf = Buffer.from(body, "utf8");
  return {
    ok: status >= 200 && status < 300,
    status,
    async arrayBuffer() {
      return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
    },
  };
}

function withTempDir(fn) {
  const dir = mkdtempSync(join(tmpdir(), "pull-yash-test-"));
  try {
    return fn(dir);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

async function withTempDirAsync(fn) {
  const dir = mkdtempSync(join(tmpdir(), "pull-yash-test-"));
  try {
    return await fn(dir);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

function runCliWithStubbedFetch(args, stubSource) {
  const dataUrl = `data:text/javascript;base64,${Buffer.from(stubSource, "utf8").toString("base64")}`;
  return spawnSync(process.execPath, ["--import", dataUrl, pullScript, ...args], {
    encoding: "utf8",
  });
}

test("parseArgs parses --dir, --dir=, --help and rejects invalid arguments", () => {
  assert.equal(parseArgs(["--dir", "/tmp/yash"]).dir, "/tmp/yash");
  assert.equal(parseArgs(["--dir=/tmp/yash"]).dir, "/tmp/yash");
  assert.equal(parseArgs(["--help"]).help, true);
  assert.equal(parseArgs(["-h"]).help, true);
  assert.throws(() => parseArgs(["--dir"]), /Missing value for --dir/);
  assert.throws(() => parseArgs(["--dir="]), /Missing value for --dir/);
  assert.throws(() => parseArgs(["--unknown"]), /Unknown argument/);
});

test("performs an initial pull and incremental updates, additions and removals from raw.githubusercontent.com", async () => {
  await withTempDirAsync(async (tmp) => {
    const targetDir = join(tmp, "yash");
    const fixtureV1 = makeFixture({
      contentFiles: {
        "content/2026-12-06_site_a.md": "alpha v1\n",
        "content/2026-12-06_site_b.md": "beta v1\n",
      },
      docSuffix: "v1",
    });

    const requested = [];
    const fetchV1 = async (url) => {
      requested.push(url);
      assert.ok(url.startsWith(`${RAW_BASE}/`), `expected raw URL, got ${url}`);
      const rel = url.slice(RAW_BASE.length + 1);
      if (!fixtureV1.has(rel)) return makeMockResponse("not found", 404);
      return makeMockResponse(fixtureV1.get(rel));
    };

    const first = await pullYash({ dir: targetDir, fetchImpl: fetchV1 });
    assert.deepEqual(first, { added: 10, updated: 0, removed: 0, cacheDir: targetDir });
    assert.equal(readFileSync(join(targetDir, "ENTRY.md"), "utf8"), "# ENTRY.md (v1)\n");
    assert.equal(readFileSync(join(targetDir, "content/2026-12-06_site_a.md"), "utf8"), "alpha v1\n");

    // Second run with no changes skips downloading content/*.md and reports 0 changes
    requested.length = 0;
    const second = await pullYash({ dir: targetDir, fetchImpl: fetchV1 });
    assert.deepEqual(second, { added: 0, updated: 0, removed: 0, cacheDir: targetDir });
    assert.ok(!requested.some((u) => u.endsWith("2026-12-06_site_a.md")));
    assert.ok(!requested.some((u) => u.endsWith("2026-12-06_site_b.md")));

    // Third run: update one content file, add one, remove one, update one root doc
    const fixtureV2 = makeFixture({
      contentFiles: {
        "content/2026-12-06_site_a.md": "alpha v2\n",
        "content/2026-12-06_site_c.md": "gamma v1\n",
      },
      docSuffix: "v1",
    });
    fixtureV2.set("WHO.md", "# WHO.md (v2)\n");

    const fetchV2 = async (url) => {
      const rel = url.slice(RAW_BASE.length + 1);
      if (!fixtureV2.has(rel)) return makeMockResponse("not found", 404);
      return makeMockResponse(fixtureV2.get(rel));
    };

    const third = await pullYash({ dir: targetDir, fetchImpl: fetchV2 });
    assert.deepEqual(third, { added: 1, updated: 2, removed: 1, cacheDir: targetDir });
    assert.equal(readFileSync(join(targetDir, "WHO.md"), "utf8"), "# WHO.md (v2)\n");
    assert.equal(readFileSync(join(targetDir, "content/2026-12-06_site_a.md"), "utf8"), "alpha v2\n");
    assert.equal(readFileSync(join(targetDir, "content/2026-12-06_site_c.md"), "utf8"), "gamma v1\n");
    assert.equal(existsSync(join(targetDir, "content/2026-12-06_site_b.md")), false);
  });
});

test("fails cleanly without creating a half-filled directory when raw.githubusercontent.com fails", async () => {
  await withTempDirAsync(async (tmp) => {
    const targetDir = join(tmp, "yash");

    const calls = [];
    const fetchImpl = async (url) => {
      calls.push(url);
      return makeMockResponse("bad gateway", 502);
    };

    await assert.rejects(
      () => pullYash({ dir: targetDir, fetchImpl }),
      (err) => {
        assert.match(err.message, /HTTP 502/);
        assert.match(err.message, /raw\.githubusercontent\.com/);
        return true;
      }
    );
    assert.deepEqual(calls, [`${RAW_BASE}/content/MANIFEST.json`]);
    assert.equal(existsSync(targetDir), false);
  });
});

test("a hard fetch failure leaves the existing local copy untouched", async () => {
  await withTempDirAsync(async (tmp) => {
    const targetDir = join(tmp, "yash");
    const v1 = makeFixture({ docSuffix: "v1" });
    const serve = (fixture, failPath) => async (url) => {
      const rel = url.slice(RAW_BASE.length + 1);
      if (rel === failPath) return makeMockResponse("unavailable", 503);
      return makeMockResponse(fixture.get(rel));
    };

    await pullYash({ dir: targetDir, fetchImpl: serve(v1) });
    const before = readFileSync(join(targetDir, "ENTRY.md"), "utf8");

    const v2 = makeFixture({ docSuffix: "v2" });
    await assert.rejects(() => pullYash({ dir: targetDir, fetchImpl: serve(v2, "VOICE.md") }), /HTTP 503/);
    assert.equal(readFileSync(join(targetDir, "ENTRY.md"), "utf8"), before);
    assert.equal(readFileSync(join(targetDir, "WHO.md"), "utf8"), "# WHO.md (v1)\n");
  });
});

test("a first pull that fails while writing still leaves the marker so the next pull recovers", async () => {
  await withTempDirAsync(async (tmp) => {
    const targetDir = join(tmp, "yash");
    const broken = makeFixture({
      contentFiles: { "content/x.md": "x\n", "content/x.md/y.md": "y\n" },
    });
    const good = makeFixture({ contentFiles: { "content/x.md": "x\n" } });
    const serve = (fixture) => async (url) => makeMockResponse(fixture.get(url.slice(RAW_BASE.length + 1)));

    await assert.rejects(() => pullYash({ dir: targetDir, fetchImpl: serve(broken) }));
    assert.equal(existsSync(join(targetDir, ".pull-meta.json")), true);

    const result = await pullYash({ dir: targetDir, fetchImpl: serve(good) });
    assert.equal(result.cacheDir, targetDir);
    assert.equal(readFileSync(join(targetDir, "content/x.md"), "utf8"), "x\n");
    assert.equal(readFileSync(join(targetDir, "ENTRY.md"), "utf8"), "# ENTRY.md (v1)\n");
  });
});

test("rejects a SHA-256 mismatch without touching the target directory", async () => {
  await withTempDirAsync(async (tmp) => {
    const targetDir = join(tmp, "yash");
    const fixture = makeFixture();
    fixture.set("content/2026-12-06_site_sample.md", "tampered content\n");

    const fetchImpl = async (url) => {
      const rel = url.slice(RAW_BASE.length + 1);
      return makeMockResponse(fixture.get(rel));
    };

    await assert.rejects(() => pullYash({ dir: targetDir, fetchImpl }), /SHA-256 mismatch/);
    assert.equal(existsSync(targetDir), false);
  });
});

test("refuses a non-empty directory not created by pull-yash", async () => {
  await withTempDirAsync(async (tmp) => {
    const targetDir = join(tmp, "existing");
    mkdirSync(targetDir, { recursive: true });
    writeFileSync(join(targetDir, "unrelated.txt"), "keep me\n");

    await assert.rejects(
      () => pullYash({ dir: targetDir, fetchImpl: async () => { throw new Error("should not fetch"); } }),
      /Refusing to use non-empty directory not created by pull-yash/
    );
  });
});

test("CLI prints one clean summary line with empty stderr on quiet success, and exits non-zero on hard failure", () => {
  withTempDir((tmp) => {
    const targetDir = join(tmp, "yash");
    const fixture = Object.fromEntries(makeFixture());

    const successStub = `
      const files = ${JSON.stringify(fixture)};
      const rawBase = ${JSON.stringify(RAW_BASE)};
      globalThis.fetch = async (url) => {
        if (!url.startsWith(rawBase + "/")) throw new Error("unexpected url " + url);
        const rel = url.slice(rawBase.length + 1);
        if (!(rel in files)) return new Response("missing", { status: 404 });
        return new Response(files[rel], { status: 200 });
      };
    `;

    // First pull
    const first = runCliWithStubbedFetch(["--dir", targetDir], successStub);
    assert.equal(first.status, 0, first.stderr);
    assert.equal(first.stderr, "");
    assert.equal(
      first.stdout,
      `pull-yash: 9 new / 0 updated / 0 removed -> ${targetDir}\n`
    );

    // Second pull with 0 changes
    const second = runCliWithStubbedFetch(["--dir", targetDir], successStub);
    assert.equal(second.status, 0, second.stderr);
    assert.equal(second.stderr, "");
    assert.equal(second.stdout, `pull-yash: 0 new / 0 updated / 0 removed -> ${targetDir}\n`);

    // Hard failure when raw.githubusercontent.com fails
    const failStub = `
      globalThis.fetch = async () => new Response("unavailable", { status: 503 });
    `;
    const failed = runCliWithStubbedFetch(["--dir", join(tmp, "failed")], failStub);
    assert.equal(failed.status, 1);
    assert.equal(failed.stdout, "");
    assert.match(failed.stderr, /^pull-yash: Failed to fetch content\/MANIFEST\.json:/);
  });
});

test("CLI --help exits 0 and invalid CLI flags exit 1", () => {
  const help = spawnSync(process.execPath, [pullScript, "--help"], { encoding: "utf8" });
  assert.equal(help.status, 0);
  assert.match(help.stdout, /--dir <path>/);
  assert.equal(help.stderr, "");

  const badArg = spawnSync(process.execPath, [pullScript, "--bogus"], { encoding: "utf8" });
  assert.equal(badArg.status, 1);
  assert.equal(badArg.stdout, "");
  assert.match(badArg.stderr, /Unknown argument: --bogus/);
});
