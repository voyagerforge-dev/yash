#!/usr/bin/env node
/**
 * Deterministic privacy gate, client guard, sourcing check, image/binary guard,
 * and MANIFEST SHA-256 verifier for the voyagerforge-dev/yash persona repository.
 * Zero runtime dependencies (Node >= 20).
 *
 * Run in CI on every pull request and before every daily refresh or manual commit.
 */
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, extname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const errors = [];

// Client guard: the list of client names is private. It is never committed. CI reads it from the
// PERSONA_CLIENT_DENYLIST repository secret; a local run reads the same variable or the gitignored
// file below. Both hold one name per line; a line that starts with "#" is a comment.
const CLIENT_DENYLIST_FILE = ".client-denylist.local";

function walkFiles(dir) {
  const results = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === ".git" || entry.name === "node_modules" || entry.name === CLIENT_DENYLIST_FILE) continue;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full));
    } else if (entry.isFile()) {
      results.push(full);
    }
  }
  return results;
}

const ALLOWED_HOSTS = new Set([
  "yash.voyagerforge.dev",
  "karyowms.com",
  "hive.voyagerforge.dev",
  "loomloki.substack.com",
]);
const GITHUB_ORG_PATH = "/voyagerforge-dev";
const GITHUB_OKF_PATH = "/open-knowledge-format/open-knowledge-format";
const YASH_RAW_PATH = "/voyagerforge-dev/yash/main";
const YASH_JSDELIVR_PATH = "/gh/voyagerforge-dev/yash@main";
const LINKEDIN_PATH = "/in/yashvardhan95";
const YOUTUBE_VIDEO_ID = "yoEezZD71sc";

function hasPathPrefix(pathname, prefix) {
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}

function isAllowedUrl(raw) {
  let url;
  try {
    url = new URL(raw);
  } catch {
    return false;
  }
  if (url.protocol !== "https:" || url.username || url.password || url.port) return false;
  if (ALLOWED_HOSTS.has(url.hostname)) return true;
  if (url.hostname === "github.com") {
    return hasPathPrefix(url.pathname, GITHUB_ORG_PATH) || hasPathPrefix(url.pathname, GITHUB_OKF_PATH);
  }
  if (url.hostname === "raw.githubusercontent.com") return hasPathPrefix(url.pathname, YASH_RAW_PATH);
  if (url.hostname === "cdn.jsdelivr.net") return hasPathPrefix(url.pathname, YASH_JSDELIVR_PATH);
  if (url.hostname === "www.youtube.com") {
    return url.pathname === "/watch" && url.searchParams.get("v") === YOUTUBE_VIDEO_ID;
  }
  if (url.hostname === "www.linkedin.com") return url.pathname.replace(/\/$/, "") === LINKEDIN_PATH;
  return false;
}

function allUrls(text) {
  return (text.match(/https?:\/\/[^\s)>`"'\]]+/gi) || []).map((u) => u.replace(/[.,;:*]+$/, ""));
}

function checkUrls(text, rel) {
  const urls = allUrls(text);
  for (const u of urls.filter((u) => !isAllowedUrl(u))) {
    errors.push(`Non-allowlisted URL (${u}) in ${rel}`);
  }
  return urls;
}

function toPosix(relPath) {
  return relPath.split(sep).join("/");
}

const allFiles = walkFiles(root);
const imageExts = new Set([".jpg", ".jpeg", ".png", ".webp", ".tif", ".tiff", ".heic", ".heif", ".avif", ".gif", ".bmp", ".svg"]);
const allTextExts = new Set([".md", ".yaml", ".yml", ".json", ".mjs", ".js", ".txt"]);
const docExts = new Set([".md", ".yaml", ".yml", ".json"]);

// 1) Forbidden binaries, image files, and dropped-channel files
for (const file of allFiles) {
  const rel = toPosix(relative(root, file));
  const ext = extname(rel).toLowerCase();

  if (/\.(?:pdf|docx|doc|rtf|odt|pages)$/i.test(rel)) {
    errors.push(`Forbidden CV/document binary in persona repo: ${rel}`);
  }
  if (/(?:^|\/)\.claude-plugin(?:\/|$)/i.test(rel)) {
    errors.push(`Forbidden dropped-channel path (.claude-plugin): ${rel}`);
  }
  if (/claude[-_]?artifact/i.test(rel) || /^integrations\/.*claude/i.test(rel)) {
    errors.push(`Forbidden dropped-channel path (Claude artifact/page): ${rel}`);
  }
  if (/gemini/i.test(rel) || /(?:^|[/_-])gem(?:\.|[_-]|$)/i.test(rel)) {
    errors.push(`Forbidden dropped-channel path (Gemini/Gem): ${rel}`);
  }
  if (imageExts.has(ext)) {
    errors.push(`Forbidden image file in persona repo: ${rel}`);
  }
}

// 2) Required repository files
const requiredFiles = [
  "README.md",
  "ENTRY.md",
  "WHO.md",
  "EXPERIENCE.md",
  "HOW_I_WORK.md",
  "PROJECTS.md",
  "OPINIONS.md",
  "VOICE.md",
  "ROLE_FIT.md",
  "LICENSE",
  "LICENSES/CC-BY-4.0.txt",
  "LICENSES/MIT.txt",
  "skills/yash/SKILL.md",
  "content/README.md",
  "content/MANIFEST.json",
  "scripts/pull-yash.mjs",
  "scripts/verify-persona.mjs",
  "skills/yash/scripts/pull-yash.mjs",
  "integrations/chatgpt-action-openapi.yaml",
  "integrations/chatgpt-gpt-instructions.md",
  "integrations/grok-bot-instructions.md",
  ".github/workflows/verify-persona.yml",
  ".github/workflows/path-guard.yml",
];

for (const req of requiredFiles) {
  try {
    if (!statSync(resolve(root, req)).isFile()) {
      errors.push(`Required path is not a file: ${req}`);
    }
  } catch {
    errors.push(`Missing required file: ${req}`);
  }
}

// 3) Generic PII and formatting checks across all text files (no private strings embedded here)
const universalPatterns = [
  { label: "Email address", re: /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i },
  { label: "International phone number", re: /(?:^|[\s(:])(?:\+\d{1,3}[\s.-]?\(?\d{2,5}\)?[\s.-]?\d{3,5}[\s.-]?\d{3,5})\b/ },
  { label: "Phone number field", re: /\b(?:phone|mobile|cell|tel|whatsapp)\s*[:#]\s*\+?\d[\d\s().-]{7,}\d\b/i },
  { label: "Em dash (U+2014)", re: /\u2014/ },
];

// 4) Policy and grammar checks across persona docs & integration files (excluding LICENSES/)
const docPatterns = [
  { label: "Private career-applications reference", re: /\bcareer[-_]appl(?:ic|ci)ations?\b|\bFOUNDATIONS\.md\b|\bCover_Letter\b|_CV\b/i },
  { label: "Private job-search logistics claim", re: /\b(?:my|his)\s+notice\s+period\s+is\b|\b(?:open\s+to\s+relocation|needs?\s+visa\s+sponsorship|salary\s+expectation\s+is)\b/i },
  {
    label: "Dropped channel reference (.claude-plugin, Claude artifact/page, or Gemini Gem)",
    re: /\.claude-plugin\b|\bclaude[-_]?artifact\b|\bClaude(?:-powered)?\s+Artifacts?\b|\bClaude\s+(?:chat\s+(?:page|prompt)|page)\b|\bclaude\.ai\b|\bGemini\s+Gems?\b/i,
  },
  {
    label: "Retired general-knowledge aside or opinion-muzzle rule",
    re: /Not something I've written about|stop where the knowledge stops|This covers views as well as facts|marked as general knowledge and not my view/i,
  },
  { label: "Retired framing (AI summary)", re: /\bAI\s+summary\b/i },
  { label: "Grammar (Legos / GTA6)", re: /\b(?:Legos|GTA6)\b/ },
];

// Knowledge files (these and content/) may name Gemini as a model. In every other doc, such as a
// channel, integration or skill file, the name means the dropped channel
const knowledgeDocs = [
  "WHO.md",
  "EXPERIENCE.md",
  "HOW_I_WORK.md",
  "PROJECTS.md",
  "OPINIONS.md",
  "VOICE.md",
  "ROLE_FIT.md",
];
const geminiChannelPattern = { label: "Dropped channel reference (Gemini)", re: /\bGemini\b/i };

// 4b) Client guard, figures: a client is described by region and kind of business only, so persona
//     docs must not carry money amounts, revenue or contract figures, store counts or volumes
const clientFigurePatterns = [
  { label: "Client figure (money amount)", re: /(?:[$£€₹]|\b(?:USD|GBP|EUR|INR|ZAR|AED|AUD|NZD)\s?)\d/ },
  { label: "Client figure (revenue, turnover or contract value with a number)", re: /\b(?:revenues?|turnover|contract\s+values?|deal\s+sizes?|annual\s+sales)\b[^.\n]{0,60}\d/i },
  { label: "Client figure (store count or volume)", re: /\b\d[\d,.]*\s?(?:k|m|bn|million|billion|thousand)?\+?\s+(?:stores|shops|outlets|branches|units|skus|order\s+lines|orders|cartons|pallets|parcels|shipments|employees|warehouses|distribution\s+centres)\b/i },
];

// 4c) Job-result guard: no percentage or speed-up figure (how a metric moved, how much faster
//     something runs) is published for a job. A pattern cannot read meaning, so every such figure is
//     refused unless its line names a side project and says nothing about a job. URLs are ignored, so a
//     project link cannot vouch for a figure
const resultFigurePattern = /\d\s?(?:%|percent\b|per\s+cent\b)|\d\s?(?:[x×]|times)\s+(?:faster|quicker|slower|fewer|less|more)\b|\d-fold\b/i;
const sideProjectPattern = /\b(?:Karyo|Hive|Loci|Laya|Jev|Arthashastra|homelab)\b/i;
const jobPattern = /\b(?:Supply\s+Chain\s+Junction|SCJ|employer|day\s+job|go-lives?|Manhattan|tickets?|severity|waves?|deselection|QC|support\s+team|direct\s+reports|customers?)\b/i;

function checkResultFigures(text, rel) {
  text.split("\n").forEach((line, index) => {
    const prose = line.replace(/https?:\/\/[^\s)>`"'\]]+/gi, "");
    if (resultFigurePattern.test(prose) && (!sideProjectPattern.test(prose) || jobPattern.test(prose))) {
      errors.push(`Job result figure found in ${rel} line ${index + 1}: only a line about a side project may state a percentage or speed-up`);
    }
  });
}

// 4d) Client guard, names: every text file is checked against the private denylist. A match is
//     reported by entry number and line, never by name, because CI logs are public
function loadClientDenylist() {
  let raw = process.env.PERSONA_CLIENT_DENYLIST || "";
  if (!raw.trim()) {
    try {
      raw = readFileSync(resolve(root, CLIENT_DENYLIST_FILE), "utf8");
    } catch {
      raw = "";
    }
  }
  return raw
    .split("\n")
    .map((entry) => entry.trim())
    .filter((entry) => entry && !entry.startsWith("#"));
}

function clientNamePattern(entry) {
  const body = entry
    .split(/[\s_-]+/)
    .map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
    .join("[\\s_-]*");
  // Short entries (abbreviations) match in their exact case only, so they do not hit ordinary words
  return new RegExp(`(?<![A-Za-z0-9])${body}(?![A-Za-z0-9])`, entry.length >= 5 ? "i" : "");
}

const clientDenylist = loadClientDenylist();
const clientNamePatterns = clientDenylist.map(clientNamePattern);
if (clientDenylist.length === 0) {
  if (process.env.CI) {
    errors.push("Client guard is not configured: set the PERSONA_CLIENT_DENYLIST repository secret (one client name per line)");
  } else {
    console.warn(`WARN: client-name guard skipped: no PERSONA_CLIENT_DENYLIST variable and no ${CLIENT_DENYLIST_FILE} file`);
  }
}

let checkedDocs = 0;
for (const file of allFiles) {
  const rel = toPosix(relative(root, file));
  const ext = extname(rel).toLowerCase();
  const isText = allTextExts.has(ext) || rel === "LICENSE";
  if (!isText) continue;

  const content = readFileSync(file, "utf8");
  for (const check of universalPatterns) {
    if (check.re.test(content)) {
      errors.push(`${check.label} found in ${rel}`);
    }
  }
  const unquoted = content.replace(/^[ \t>]*>/gm, "");
  clientNamePatterns.forEach((re, index) => {
    const match = re.exec(unquoted);
    if (match) {
      const line = unquoted.slice(0, match.index).split("\n").length;
      errors.push(`Client name (private denylist entry ${index + 1}) found in ${rel} line ${line}`);
    }
  });

  if (docExts.has(ext) && !rel.startsWith("LICENSES/")) {
    checkedDocs += 1;
    const isKnowledge = knowledgeDocs.includes(rel) || rel.startsWith("content/");
    for (const check of [...docPatterns, ...clientFigurePatterns, ...(isKnowledge ? [] : [geminiChannelPattern])]) {
      if (check.re.test(unquoted)) {
        errors.push(`${check.label} found in ${rel}`);
      }
    }
    checkResultFigures(unquoted, rel);
  }
}

// 5) Every URL in persona markdown must be allowlisted; knowledge docs must cite at least one
const personaMarkdown = [
  "README.md",
  "ENTRY.md",
  ...knowledgeDocs,
  ...allFiles
    .map((f) => toPosix(relative(root, f)))
    .filter((rel) => rel.startsWith("content/") && rel.endsWith(".md")),
];

for (const doc of personaMarkdown) {
  try {
    const urls = checkUrls(readFileSync(resolve(root, doc), "utf8"), doc);
    if (knowledgeDocs.includes(doc) && urls.length === 0) {
      errors.push(`Core persona doc missing public source URL citation: ${doc}`);
    }
  } catch {
    // Missing file already reported
  }
}

// 6) Verify SKILL.md frontmatter and guardrails
try {
  const skillText = readFileSync(resolve(root, "skills/yash/SKILL.md"), "utf8");
  if (!/^---\n[\s\S]*?name:\s*yash\b[\s\S]*?user-invocable:\s*true[\s\S]*?\n---/.test(skillText)) {
    errors.push("skills/yash/SKILL.md missing required YAML frontmatter (name: yash, user-invocable: true)");
  }
  if (!skillText.includes("pull-yash.mjs")) {
    errors.push("skills/yash/SKILL.md missing required reference: pull-yash.mjs");
  }
} catch {
  // Missing file already reported
}

// 6b) Every instruction surface must carry the one-line twin note word for word, the plain
//     "AI twin" answer for anyone who asks who they are talking to, and the CV and contact
//     routing, so no channel can pass itself off as Yash live
const TWIN_DISCLOSURE = "I'm the digital twin, not the original, so check anything that matters with the real me.";
const instructionFiles = [
  "ENTRY.md",
  "skills/yash/SKILL.md",
  "integrations/chatgpt-gpt-instructions.md",
  "integrations/grok-bot-instructions.md",
];
const requiredInstructionPhrases = [
  TWIN_DISCLOSURE,
  "AI twin",
  "Get my CV",
  "https://yash.voyagerforge.dev",
  "https://www.linkedin.com/in/yashvardhan95",
];
for (const rel of instructionFiles) {
  try {
    const text = readFileSync(resolve(root, rel), "utf8");
    for (const phrase of requiredInstructionPhrases) {
      if (!text.includes(phrase)) {
        errors.push(`${rel} missing required reference: ${phrase}`);
      }
    }
  } catch {
    // Missing file already reported
  }
}

// 6c) ChatGPT Custom GPT Instructions field has a hard 8,000-character limit; verify the
//     pasted ```text block in integrations/chatgpt-gpt-instructions.md fits within it
const CHATGPT_INSTRUCTIONS_FILE = "integrations/chatgpt-gpt-instructions.md";
const CHATGPT_INSTRUCTIONS_MAX_CHARS = 8000;
let chatgptBlockLength = 0;
try {
  const gptDoc = readFileSync(resolve(root, CHATGPT_INSTRUCTIONS_FILE), "utf8");
  const matches = [...gptDoc.matchAll(/^```text[ \t]*\r?\n([\s\S]*?)\r?\n```[ \t]*$/gm)];
  if (matches.length !== 1) {
    errors.push(
      `${CHATGPT_INSTRUCTIONS_FILE} must contain exactly one fenced \`\`\`text block for the pasted GPT instructions (found ${matches.length})`,
    );
  } else {
    chatgptBlockLength = matches[0][1].length;
    if (matches[0][1].trim().length === 0) {
      errors.push(`${CHATGPT_INSTRUCTIONS_FILE} pasted GPT instructions block must not be empty`);
    } else if (chatgptBlockLength > CHATGPT_INSTRUCTIONS_MAX_CHARS) {
      errors.push(
        `${CHATGPT_INSTRUCTIONS_FILE} pasted GPT instructions block is ${chatgptBlockLength} characters, exceeding ChatGPT's ${CHATGPT_INSTRUCTIONS_MAX_CHARS}-character limit`,
      );
    }
  }
} catch {
  // Missing file already reported
}

// 7) Verify ChatGPT OpenAPI action is read-only and pinned to voyagerforge-dev/yash main
try {
  const openapiText = readFileSync(resolve(root, "integrations/chatgpt-action-openapi.yaml"), "utf8");
  if (!openapiText.includes("https://raw.githubusercontent.com/voyagerforge-dev/yash/main")) {
    errors.push("integrations/chatgpt-action-openapi.yaml must pin server URL to https://raw.githubusercontent.com/voyagerforge-dev/yash/main");
  }
  if (/^\s+(?:post|put|patch|delete):/m.test(openapiText)) {
    errors.push("integrations/chatgpt-action-openapi.yaml must be read-only (GET only)");
  }
} catch {
  // Missing file already reported
}

// 7b) Bundled skill copy of the pull script must be byte-identical to scripts/pull-yash.mjs
try {
  const canonical = readFileSync(resolve(root, "scripts/pull-yash.mjs"));
  const bundled = readFileSync(resolve(root, "skills/yash/scripts/pull-yash.mjs"));
  if (!canonical.equals(bundled)) {
    errors.push("skills/yash/scripts/pull-yash.mjs must be identical to scripts/pull-yash.mjs");
  }
} catch {
  // Missing file already reported
}

// 8) Verify content/MANIFEST.json integrity, public https URLs, and SHA-256 hashes
try {
  const manifest = JSON.parse(readFileSync(resolve(root, "content/MANIFEST.json"), "utf8"));
  if (manifest.version !== 1 || !Array.isArray(manifest.files)) {
    errors.push("content/MANIFEST.json must have version: 1 and files array");
  } else {
    const manifestPaths = new Set();
    const contentRoot = resolve(root, "content") + sep;
    for (const entry of manifest.files) {
      if (!entry.path || !entry.path.startsWith("content/") || entry.path.includes("..") || entry.path.includes("\\")) {
        errors.push(`MANIFEST contains unsafe or invalid path: ${entry.path}`);
        continue;
      }
      if (manifestPaths.has(entry.path)) {
        errors.push(`MANIFEST contains duplicate path: ${entry.path}`);
      }
      manifestPaths.add(entry.path);
      if (!entry.url || !isAllowedUrl(entry.url)) {
        errors.push(`MANIFEST entry url missing or not an allowlisted public source: ${entry.path}`);
      }
      if (!entry.sha256 || !/^[0-9a-f]{64}$/i.test(entry.sha256)) {
        errors.push(`MANIFEST entry missing valid SHA-256 hex digest: ${entry.path}`);
      }
      const full = resolve(root, entry.path);
      if (!full.startsWith(contentRoot)) {
        errors.push(`MANIFEST path escapes content/: ${entry.path}`);
        continue;
      }
      try {
        const buf = readFileSync(full);
        const actual = createHash("sha256").update(buf).digest("hex");
        if (entry.sha256 && entry.sha256.toLowerCase() !== actual) {
          errors.push(`MANIFEST hash mismatch for ${entry.path}: expected ${entry.sha256}, got ${actual}`);
        }
        if (allUrls(buf.toString("utf8")).length === 0) {
          errors.push(`Content ledger file missing public source URL: ${entry.path}`);
        }
      } catch {
        errors.push(`MANIFEST lists missing file: ${entry.path}`);
      }
    }

    const contentMd = allFiles
      .map((f) => toPosix(relative(root, f)))
      .filter((rel) => rel.startsWith("content/") && rel.endsWith(".md") && rel !== "content/README.md");
    for (const rel of contentMd) {
      if (!manifestPaths.has(rel)) {
        errors.push(`Unindexed content file missing from MANIFEST.json: ${rel}`);
      }
    }
  }
} catch (err) {
  errors.push(`Invalid content/MANIFEST.json: ${err.message}`);
}

if (errors.length) {
  for (const err of errors) console.error(`FAIL: ${err}`);
  process.exit(1);
}

console.log(`verify-persona: green | ${checkedDocs} docs checked + privacy/image gate + client guard (${clientDenylist.length} private names, figures) + ChatGPT instructions (${chatgptBlockLength}/${CHATGPT_INSTRUCTIONS_MAX_CHARS} chars) + MANIFEST SHA-256 verified | 0 leaks, 0 em dashes`);
