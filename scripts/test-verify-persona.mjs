#!/usr/bin/env node
/**
 * Proves the dropped-channel, retired-wording, and ChatGPT instructions-length rules of
 * verify-persona.mjs: Gemini/Gem and Claude artifact/page channels are rejected while knowledge
 * files may name Gemini/Claude as models and README may name Claude Code as an Agent Skills host;
 * retired general-knowledge asides and opinion-muzzle rules are rejected; and the ChatGPT pasted
 * instructions block is enforced at or below 8,000 characters. Results from a job (percentages and
 * speed-ups) are rejected, while a side project may state its own.
 * Each mutation case modifies one file in a temporary copy of the repository and runs the verifier
 * there. Zero runtime dependencies (Node >= 20). Run: node --test scripts/test-verify-persona.mjs
 */
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { appendFileSync, cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join, resolve } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

function runVerifierInCopy(mutate) {
  const copy = mkdtempSync(join(tmpdir(), "verify-persona-"));
  try {
    cpSync(root, copy, { recursive: true, filter: (source) => basename(source) !== ".git" });
    mutate(copy);
    // These cases do not test the client-name guard, which needs the private list in CI
    const env = { ...process.env, CI: "", PERSONA_CLIENT_DENYLIST: "" };
    return spawnSync(process.execPath, [join(copy, "scripts/verify-persona.mjs")], { env, encoding: "utf8" });
  } finally {
    rmSync(copy, { recursive: true, force: true });
  }
}

function verifyWith(rel, text) {
  return runVerifierInCopy((copy) => {
    mkdirSync(dirname(join(copy, rel)), { recursive: true });
    appendFileSync(join(copy, rel), `\n${text}\n`);
  });
}

function verifyWithTransform(rel, transform) {
  return runVerifierInCopy((copy) => {
    const target = join(copy, rel);
    writeFileSync(target, transform(readFileSync(target, "utf8")));
  });
}

const channelPaths = [
  "integrations/gemini-instructions.md",
  "integrations/gem-instructions.md",
  "integrations/ask-yash-gem.md",
];

for (const rel of channelPaths) {
  test(`rejects the channel path ${rel}`, () => {
    const result = verifyWith(rel, "Channel instructions.");
    assert.equal(result.status, 1, result.stdout);
    assert.ok(result.stderr.includes(`Forbidden dropped-channel path (Gemini/Gem): ${rel}`), result.stderr);
  });
}

const channelReferences = [
  ["README.md", "Try the Gemini channel."],
  ["ENTRY.md", "This also runs on Gemini."],
  ["integrations/grok-bot-instructions.md", "Paste this into Gemini."],
  ["skills/yash/SKILL.md", "Works in Gemini."],
  ["PROJECTS.md", "Talk to the twin in a Gemini Gem."],
];

for (const [rel, text] of channelReferences) {
  test(`rejects a channel reference in ${rel}`, () => {
    const result = verifyWith(rel, text);
    assert.equal(result.status, 1, result.stdout);
    assert.ok(result.stderr.includes("Dropped channel reference"), result.stderr);
  });
}

for (const rel of ["HOW_I_WORK.md", "EXPERIENCE.md", "OPINIONS.md"]) {
  test(`allows Gemini as a model name in ${rel}`, () => {
    const result = verifyWith(rel, "Models: Claude, Gemini and Grok.");
    assert.equal(result.status, 0, result.stderr);
  });
}

const claudeChannelPaths = [
  "integrations/claude-artifact-system-prompt.md",
  "integrations/claude-chat-instructions.md",
];

for (const rel of claudeChannelPaths) {
  test(`rejects the dropped Claude channel path ${rel}`, () => {
    const result = verifyWith(rel, "Channel instructions.");
    assert.equal(result.status, 1, result.stdout);
    assert.ok(result.stderr.includes(`Forbidden dropped-channel path (Claude artifact/page): ${rel}`), result.stderr);
  });
}

const claudeChannelReferences = [
  ["README.md", "Try the Claude chat page."],
  ["README.md", "Published on claude.ai."],
  ["ENTRY.md", "Embed in a Claude-powered Artifact."],
  ["integrations/grok-bot-instructions.md", "Same as claude-artifact."],
];

for (const [rel, text] of claudeChannelReferences) {
  test(`rejects a dropped Claude channel reference in ${rel}`, () => {
    const result = verifyWith(rel, text);
    assert.equal(result.status, 1, result.stdout);
    assert.ok(result.stderr.includes("Dropped channel reference"), result.stderr);
  });
}

test("allows Claude Code as an Agent Skills host in README.md", () => {
  const result = verifyWith("README.md", "Works in Claude Code.");
  assert.equal(result.status, 0, result.stderr);
});

const retiredRuleTexts = [
  ["ENTRY.md", "Not something I've written about, that one's general knowledge."],
  ["integrations/grok-bot-instructions.md", "This covers views as well as facts."],
  ["README.md", "Not something I've written about, that one's general knowledge."],
];

for (const [rel, text] of retiredRuleTexts) {
  test(`rejects retired general-knowledge aside or opinion-muzzle text in ${rel}`, () => {
    const result = verifyWith(rel, text);
    assert.equal(result.status, 1, result.stdout);
    assert.ok(result.stderr.includes("Retired general-knowledge aside or opinion-muzzle rule"), result.stderr);
  });
}

const CHATGPT_FILE = "integrations/chatgpt-gpt-instructions.md";
const CHATGPT_FENCE_RE = /^```text[ \t]*\r?\n([\s\S]*?)\r?\n```[ \t]*$/m;

function padChatgptBlockTo(doc, targetLength) {
  const match = CHATGPT_FENCE_RE.exec(doc);
  assert.ok(match, "expected a fenced text block in chatgpt-gpt-instructions.md");
  const current = match[1];
  assert.ok(current.length <= targetLength, `existing block (${current.length}) already exceeds ${targetLength}`);
  const needed = targetLength - current.length;
  const padded = needed === 0 ? current : `${current}\n${"a".repeat(needed - 1)}`;
  assert.equal(padded.length, targetLength);
  return doc.replace(CHATGPT_FENCE_RE, () => `\`\`\`text\n${padded}\n\`\`\``);
}

test("rejects ChatGPT pasted instructions block over 8,000 characters", () => {
  const result = verifyWithTransform(CHATGPT_FILE, (doc) => padChatgptBlockTo(doc, 8001));
  assert.equal(result.status, 1, result.stdout);
  assert.ok(result.stderr.includes("8001 characters, exceeding ChatGPT's 8000-character limit"), result.stderr);
});

test("allows ChatGPT pasted instructions block at exactly 8,000 characters", () => {
  const result = verifyWithTransform(CHATGPT_FILE, (doc) => padChatgptBlockTo(doc, 8000));
  assert.equal(result.status, 0, result.stderr);
});

test("measures only the ChatGPT pasted block, not surrounding setup prose", () => {
  const result = verifyWith(CHATGPT_FILE, "Additional setup note. ".repeat(250));
  assert.equal(result.status, 0, result.stderr);
});

test("rejects missing ChatGPT pasted instructions block", () => {
  const result = verifyWithTransform(CHATGPT_FILE, (doc) => doc.replace(/^```text[ \t]*$/m, "").replace(/^```[ \t]*$/m, ""));
  assert.equal(result.status, 1, result.stdout);
  assert.ok(result.stderr.includes("must contain exactly one fenced"), result.stderr);
});

test("rejects duplicate ChatGPT pasted instructions block", () => {
  const result = verifyWith(CHATGPT_FILE, "```text\nExtra pasted block.\n```");
  assert.equal(result.status, 1, result.stdout);
  assert.ok(result.stderr.includes("must contain exactly one fenced"), result.stderr);
});

test("allows cdn.jsdelivr.net mirror pinned to voyagerforge-dev/yash@main", () => {
  const result = verifyWith(
    "README.md",
    "Fallback: https://cdn.jsdelivr.net/gh/voyagerforge-dev/yash@main/scripts/pull-yash.mjs",
  );
  assert.equal(result.status, 0, result.stderr);
});

for (const badUrl of [
  "https://cdn.jsdelivr.net/gh/voyagerforge-dev/yash@dev/scripts/pull-yash.mjs",
  "https://cdn.jsdelivr.net/gh/other-org/other-repo@main/scripts/pull-yash.mjs",
]) {
  test(`rejects non-pinned cdn.jsdelivr.net URL ${badUrl}`, () => {
    const result = verifyWith("README.md", `Bad mirror: ${badUrl}`);
    assert.equal(result.status, 1, result.stdout);
    assert.ok(result.stderr.includes("Non-allowlisted URL"), result.stderr);
  });
}

// Intent: README's job-result guard, which keeps the daily refresh from adding a job's percentage or
// speed-up. These lines are made up in the shape of a result, so this public file never holds a real one
const jobResults = [
  ["PROJECTS.md", "At Supply Chain Junction, first-pass accuracy rose from 61% to 97%."],
  ["VOICE.md", "The month-end report now runs 40 percent faster."],
  ["OPINIONS.md", "The morning run is 3x faster."],
  ["content/2026-12-06_site_workbench-and-motto.md", "Rework fell to below 4 per cent."],
  ["EXPERIENCE.md", "With Hive, the support team closed 35% more tickets."],
  ["ROLE_FIT.md", "The nightly load is 5-fold quicker. (Source: https://karyowms.com)"],
  ["PROJECTS.md", "With Hive, wave release finished 60% sooner."],
  ["OPINIONS.md", "Karyo made the QC step 30% quicker."],
];

for (const [rel, text] of jobResults) {
  test(`rejects a job result figure in ${rel}`, () => {
    const result = verifyWith(rel, text);
    assert.equal(result.status, 1, result.stdout);
    assert.ok(result.stderr.includes(`Job result figure found in ${rel} line `), result.stderr);
  });
}

test("allows a side project to state its own percentage", () => {
  const result = verifyWith("PROJECTS.md", "Hive returned the right card for 92% of the test questions.");
  assert.equal(result.status, 0, result.stderr);
});
