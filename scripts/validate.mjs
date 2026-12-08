#!/usr/bin/env node
import { readFileSync, existsSync } from "node:fs";
import { resolve, dirname, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..");

const errors = [];
const warnings = [];
const checks = [];

function pass(label, detail = "") {
  checks.push({ ok: true, label, detail });
  console.log(`  [PASS] ${label}${detail ? ` — ${detail}` : ""}`);
}

function fail(label, detail) {
  checks.push({ ok: false, label, detail });
  errors.push(`${label}: ${detail}`);
  console.error(`  [FAIL] ${label} — ${detail}`);
}

function warn(label, detail) {
  warnings.push(`${label}: ${detail}`);
  console.warn(`  [WARN] ${label} — ${detail}`);
}

function normalize(text) {
  return text.replace(/\r\n/g, "\n").trim();
}

function stripFrontmatter(markdown) {
  const norm = normalize(markdown);
  if (!norm.startsWith("---\n")) return { frontmatter: null, body: norm };
  const end = norm.indexOf("\n---\n", 4);
  if (end === -1) return { frontmatter: null, body: norm };
  return {
    frontmatter: norm.slice(4, end),
    body: norm.slice(end + 5).trim(),
  };
}

function parseSimpleYamlKeys(fm) {
  const keys = {};
  if (!fm) return keys;
  const lines = fm.split("\n");
  let currentKey = null;
  for (const line of lines) {
    const match = line.match(/^([a-zA-Z0-9_-]+):\s*(.*)$/);
    if (match) {
      currentKey = match[1];
      keys[currentKey] = match[2].trim();
    } else if (currentKey && /^\s+/.test(line)) {
      keys[currentKey] = `${keys[currentKey]} ${line.trim()}`.trim();
    }
  }
  return keys;
}

function readJson(relPath) {
  const fullPath = resolve(ROOT, relPath);
  if (!existsSync(fullPath)) {
    fail(relPath, "File is missing");
    return null;
  }
  try {
    return JSON.parse(readFileSync(fullPath, "utf8"));
  } catch (err) {
    fail(relPath, `Invalid JSON: ${err.message}`);
    return null;
  }
}

console.log("\nValidating unblur multi-agent package...\n");

// 1. Validate manifests
const agyManifest = readJson("plugin.json");
if (agyManifest) {
  const reqFields = ["name", "version", "description"];
  const missing = reqFields.filter((k) => !agyManifest[k]);
  if (missing.length > 0) {
    fail("plugin.json", `Missing required fields: ${missing.join(", ")}`);
  } else if (agyManifest.logo && !existsSync(resolve(ROOT, agyManifest.logo))) {
    fail("plugin.json", `Logo file not found: ${agyManifest.logo}`);
  } else {
    pass("plugin.json", `name=${agyManifest.name} v${agyManifest.version}`);
  }
}

const claudeManifest = readJson(".claude-plugin/plugin.json");
if (claudeManifest) {
  const reqFields = ["name", "version", "description"];
  const missing = reqFields.filter((k) => !claudeManifest[k]);
  if (missing.length > 0) {
    fail(".claude-plugin/plugin.json", `Missing required fields: ${missing.join(", ")}`);
  } else {
    pass(".claude-plugin/plugin.json", `name=${claudeManifest.name} v${claudeManifest.version}`);
  }
}

const geminiManifest = readJson("gemini-extension.json");
if (geminiManifest) {
  const reqFields = ["name", "version", "description", "contextFileName"];
  const missing = reqFields.filter((k) => !geminiManifest[k]);
  if (missing.length > 0) {
    fail("gemini-extension.json", `Missing required fields: ${missing.join(", ")}`);
  } else if (!existsSync(resolve(ROOT, geminiManifest.contextFileName))) {
    fail("gemini-extension.json", `contextFileName not found: ${geminiManifest.contextFileName}`);
  } else {
    pass("gemini-extension.json", `contextFileName=${geminiManifest.contextFileName}`);
  }
}

// 2. Token Budget & Rule Parity Gate
const canonicalRulePath = resolve(ROOT, "rules/AGENTS.md");
if (!existsSync(canonicalRulePath)) {
  fail("rules/AGENTS.md", "Canonical Tier 1 rule is missing");
} else {
  const rawRule = readFileSync(canonicalRulePath, "utf8");
  const { body: canonicalBody } = stripFrontmatter(rawRule);
  const bytes = Buffer.byteLength(canonicalBody, "utf8");
  const words = canonicalBody.split(/\s+/).filter(Boolean).length;
  const estTokensChar = Math.ceil(canonicalBody.length / 4);
  const estTokensWord = Math.ceil(words * 1.33);
  const estTokens = Math.max(estTokensChar, estTokensWord);

  if (bytes > 2500 || estTokens >= 400) {
    fail(
      "Tier 1 Token Budget",
      `rules/AGENTS.md exceeds budget (${estTokens} est. tokens, ${bytes} bytes; max <400 tokens and <=2500 bytes)`
    );
  } else {
    pass("Tier 1 Token Budget", `${estTokens} est. tokens (${words} words, ${bytes} bytes)`);
  }

  const mirroredAdapters = [
    "adapters/gemini/GEMINI.md",
    "adapters/cursor/unblur.mdc",
    "adapters/claude/CLAUDE.snippet.md",
  ];

  for (const rel of mirroredAdapters) {
    const abs = resolve(ROOT, rel);
    if (!existsSync(abs)) {
      fail(`Rule Parity (${rel})`, "File is missing");
      continue;
    }
    const { frontmatter, body } = stripFrontmatter(readFileSync(abs, "utf8"));
    if (rel.endsWith(".mdc") && (!frontmatter || !/alwaysApply:\s*true/.test(frontmatter))) {
      fail(`Rule Parity (${rel})`, "Cursor .mdc adapter must declare `alwaysApply: true` in frontmatter");
      continue;
    }
    if (body !== canonicalBody) {
      fail(`Rule Parity (${rel})`, "Body drifted from canonical rules/AGENTS.md");
    } else {
      pass(`Rule Parity (${rel})`, "Exact match with rules/AGENTS.md");
    }
  }
}

// 3. Agent Skill Spec & Relative Link Integrity Gate (including KO/EN/JA/ZH READMEs)
const skillPaths = [
  resolve(ROOT, "skills/unblur/SKILL.md"),
  resolve(ROOT, "skills/glossary/SKILL.md"),
];

for (const skillPath of skillPaths) {
  const relSkill = relative(ROOT, skillPath);
  if (!existsSync(skillPath)) {
    fail(relSkill, "Skill file is missing");
  } else {
    const rawSkill = readFileSync(skillPath, "utf8");
    const { frontmatter } = stripFrontmatter(rawSkill);
    const fm = parseSimpleYamlKeys(frontmatter);

    if (!fm.name || !/^[a-z0-9-]+$/.test(fm.name)) {
      fail(`${relSkill} frontmatter`, `Invalid or missing name: "${fm.name ?? ""}"`);
    } else if (!fm.description || fm.description.length < 40) {
      fail(`${relSkill} frontmatter`, "Description is missing or too short for reliable discovery");
    } else {
      pass(`${relSkill} frontmatter`, `name=${fm.name}`);
    }
  }
}

const markdownFilesToCheck = [
  ...skillPaths,
  resolve(ROOT, "skills/unblur/references/glossary-ledger-spec.md"),
  resolve(ROOT, "README.md"),
  resolve(ROOT, "docs/README.en.md"),
  resolve(ROOT, "docs/README.ja.md"),
  resolve(ROOT, "docs/README.zh-CN.md"),
];

let totalLinks = 0;
let brokenLinks = 0;
for (const mdFile of markdownFilesToCheck) {
  if (!existsSync(mdFile)) {
    fail("Markdown File Check", `Missing ${relative(ROOT, mdFile)}`);
    continue;
  }
  const content = readFileSync(mdFile, "utf8");
  const mdLinkRe = /\[[^\]]+\]\((\.\.?\/[^)#\s]+)(?:#[^)\s]+)?\)/g;
  const htmlLinkRe = /(?:href|src)="(\.\.?\/[^"#\s]+)(?:#[^"\s]+)?"/g;

  for (const re of [mdLinkRe, htmlLinkRe]) {
    let m;
    while ((m = re.exec(content)) !== null) {
      totalLinks++;
      const target = resolve(dirname(mdFile), m[1]);
      if (!existsSync(target)) {
        brokenLinks++;
        fail("Broken Relative Link", `${relative(ROOT, mdFile)} -> ${m[1]}`);
      }
    }
  }
}
if (brokenLinks === 0) {
  pass("Relative Links (Skills + KO/EN/JA/ZH READMEs)", `${totalLinks} link(s) verified`);
}

// 4. Gemini CLI custom command template exists
const geminiCmd = "adapters/gemini/commands/glossary.toml";
const geminiCmdAbs = resolve(ROOT, geminiCmd);
if (!existsSync(geminiCmdAbs) || readFileSync(geminiCmdAbs, "utf8").trim().length === 0) {
  fail(geminiCmd, "Missing or empty Gemini CLI command file");
} else {
  pass(geminiCmd, "Present and non-empty");
}

// 5. Antigravity Native Plugin Strict Validation (when `agy` is installed)
const agyBin = process.platform === "win32" ? "agy.exe" : "agy";
const agyCheck = spawnSync(agyBin, ["plugin", "validate", ROOT, "--strict", "--json"], {
  encoding: "utf8",
});

if (agyCheck.error && agyCheck.error.code === "ENOENT") {
  warn("agy plugin validate", "`agy` binary not found on PATH — skipping native Antigravity loader check");
} else {
  let report = null;
  try {
    report = JSON.parse(agyCheck.stdout || "{}");
  } catch {
    fail("agy plugin validate", `Could not parse JSON output (exit ${agyCheck.status}): ${agyCheck.stderr || agyCheck.stdout}`);
  }
  if (report) {
    const findings = Array.isArray(report.findings) ? report.findings : [];
    const errFindings = findings.filter((f) => f.severity === "error");
    const warnFindings = findings.filter((f) => f.severity === "warning");

    if (agyCheck.status !== 0 || errFindings.length > 0 || warnFindings.length > 0) {
      const summary = findings.map((f) => `[${f.severity}] ${f.file || ""}: ${f.message}`).join("; ");
      fail("agy plugin validate --strict", summary || `Exited with status ${agyCheck.status}`);
    } else if ((report.components?.rules ?? 0) < 1 || (report.components?.skills ?? 0) < 2) {
      fail(
        "agy plugin validate --strict",
        `Expected >=1 rule and >=2 skills, got rules=${report.components?.rules}, skills=${report.components?.skills}`
      );
    } else {
      pass(
        "agy plugin validate --strict",
        `0 errors, 0 warnings (rules=${report.components.rules}, skills=${report.components.skills})`
      );
    }
  }
}

console.log(`\nSummary: ${checks.filter((c) => c.ok).length} passed, ${errors.length} failed, ${warnings.length} warning(s).\n`);
if (errors.length > 0) {
  process.exit(1);
}
