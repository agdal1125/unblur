#!/usr/bin/env node
import { readFileSync, existsSync, mkdirSync, mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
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
  return text.replace(/^\uFEFF/, "").replace(/\r\n/g, "\n").trim();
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

function extractSkillMetadataVersion(fm) {
  if (!fm) return null;
  const m = fm.match(/(?:^|\n)metadata:\s*(?:\n[ \t]+[^\n]+)*?\n[ \t]+version:\s*"?([^"\s]+)"?/);
  return m ? m[1] : null;
}

function readJson(relPath) {
  const fullPath = resolve(ROOT, relPath);
  if (!existsSync(fullPath)) {
    fail(relPath, "File is missing");
    return null;
  }
  try {
    return JSON.parse(readFileSync(fullPath, "utf8").replace(/^\uFEFF/, ""));
  } catch (err) {
    fail(relPath, `Invalid JSON: ${err.message}`);
    return null;
  }
}

console.log("\nValidating unblur multi-agent package...\n");

// 1. Validate manifests & marketplaces
const pkgJson = readJson("package.json");
if (pkgJson) {
  const missing = ["name", "version", "description", "scripts"].filter((k) => !pkgJson[k]);
  if (missing.length > 0) {
    fail("package.json", `Missing required fields: ${missing.join(", ")}`);
  } else {
    pass("package.json", `name=${pkgJson.name} v${pkgJson.version}`);
  }
}

const agyManifest = readJson("plugin.json");
if (agyManifest) {
  const missing = ["name", "version", "description"].filter((k) => !agyManifest[k]);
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
  const missing = ["name", "version", "description"].filter((k) => !claudeManifest[k]);
  if (missing.length > 0) {
    fail(".claude-plugin/plugin.json", `Missing required fields: ${missing.join(", ")}`);
  } else if (claudeManifest.hooks) {
    const hookConfig = readJson(claudeManifest.hooks);
    if (!hookConfig?.hooks?.SessionStart?.length) {
      fail(".claude-plugin/plugin.json", `Referenced hooks file invalid or missing SessionStart: ${claudeManifest.hooks}`);
    } else {
      pass(".claude-plugin/plugin.json", `name=${claudeManifest.name} v${claudeManifest.version} + SessionStart hook`);
    }
  } else {
    pass(".claude-plugin/plugin.json", `name=${claudeManifest.name} v${claudeManifest.version}`);
  }
}

const claudeMarketplace = readJson(".claude-plugin/marketplace.json");
if (claudeMarketplace) {
  const hasPlugin = Array.isArray(claudeMarketplace.plugins) && claudeMarketplace.plugins.some((p) => p.name === "unblur");
  if (!claudeMarketplace.name || !hasPlugin) {
    fail(".claude-plugin/marketplace.json", "Missing name or unblur plugin entry");
  } else {
    pass(".claude-plugin/marketplace.json", `marketplace=${claudeMarketplace.name}`);
  }
}

const agentsMarketplace = readJson(".agents/plugins/marketplace.json");
if (agentsMarketplace) {
  const hasPlugin = Array.isArray(agentsMarketplace.plugins) && agentsMarketplace.plugins.some((p) => p.name === "unblur");
  if (!agentsMarketplace.name || !hasPlugin) {
    fail(".agents/plugins/marketplace.json", "Missing name or unblur plugin entry");
  } else {
    pass(".agents/plugins/marketplace.json", `marketplace=${agentsMarketplace.name}`);
  }
}

const geminiManifest = readJson("gemini-extension.json");
if (geminiManifest) {
  const missing = ["name", "version", "description", "contextFileName"].filter((k) => !geminiManifest[k]);
  if (missing.length > 0) {
    fail("gemini-extension.json", `Missing required fields: ${missing.join(", ")}`);
  } else if (!existsSync(resolve(ROOT, geminiManifest.contextFileName))) {
    fail("gemini-extension.json", `contextFileName not found: ${geminiManifest.contextFileName}`);
  } else {
    pass("gemini-extension.json", `contextFileName=${geminiManifest.contextFileName}`);
  }
}

const orcaManifest = readJson("adapters/orca/orca-plugin.json");
if (orcaManifest) {
  const missing = ["manifestVersion", "execution", "id", "name", "version", "engines", "main", "contributes"].filter(
    (k) => !orcaManifest[k]
  );
  if (missing.length > 0) {
    fail("adapters/orca/orca-plugin.json", `Missing required fields: ${missing.join(", ")}`);
  } else {
    pass("adapters/orca/orca-plugin.json", `id=${orcaManifest.id} v${orcaManifest.version}`);
  }
}

// 2. Version Consistency Gate (manifests + package.json + all skill metadata.version + git release tag)
const PINNED_SEMVER = /^\d+\.\d+\.\d+$/;
const skillNames = ["unblur", "glossary", "unblur-quiz", "unblur-help", "unblur-panel"];
const skillPaths = skillNames.map((n) => resolve(ROOT, `skills/${n}/SKILL.md`));

const versionEntries = [
  ["package.json", pkgJson?.version],
  ["plugin.json", agyManifest?.version],
  [".claude-plugin/plugin.json", claudeManifest?.version],
  ["gemini-extension.json", geminiManifest?.version],
  ["adapters/orca/orca-plugin.json", orcaManifest?.version],
];

for (const skillPath of skillPaths) {
  const relSkill = relative(ROOT, skillPath);
  if (existsSync(skillPath)) {
    const { frontmatter } = stripFrontmatter(readFileSync(skillPath, "utf8"));
    versionEntries.push([relSkill, extractSkillMetadataVersion(frontmatter)]);
  } else {
    versionEntries.push([relSkill, null]);
  }
}

const invalidVersions = versionEntries.filter(([, v]) => typeof v !== "string" || !PINNED_SEMVER.test(v));
const distinctVersions = [...new Set(versionEntries.map(([, v]) => v))];

if (invalidVersions.length > 0) {
  fail(
    "Version Consistency",
    `Invalid or missing X.Y.Z semver in: ${invalidVersions.map(([f, v]) => `${f}=${JSON.stringify(v)}`).join(", ")}`
  );
} else if (distinctVersions.length !== 1) {
  fail(
    "Version Consistency",
    `Mismatched versions: ${versionEntries.map(([f, v]) => `${f}=${v}`).join(", ")}`
  );
} else if (process.env.GITHUB_REF_TYPE === "tag") {
  const tag = process.env.GITHUB_REF_NAME || "";
  const tagVer = tag.replace(/^v/, "");
  if (PINNED_SEMVER.test(tagVer) && tagVer !== distinctVersions[0]) {
    fail("Version Consistency", `Release tag ${tag} does not match pinned version ${distinctVersions[0]}`);
  } else {
    pass("Version Consistency", `All ${versionEntries.length} files pinned at ${distinctVersions[0]} (tag ${tag})`);
  }
} else {
  pass("Version Consistency", `All ${versionEntries.length} files pinned at ${distinctVersions[0]}`);
}

// 3. Tier 1 Token Budget & 6-Adapter Rule Parity Gate
let canonicalRuleBody = "";
const canonicalRulePath = resolve(ROOT, "rules/AGENTS.md");
if (!existsSync(canonicalRulePath)) {
  fail("rules/AGENTS.md", "Canonical Tier 1 rule is missing");
} else {
  const rawRule = readFileSync(canonicalRulePath, "utf8");
  const { body: canonicalBody } = stripFrontmatter(rawRule);
  canonicalRuleBody = canonicalBody;
  const bytes = Buffer.byteLength(canonicalBody, "utf8");
  const words = canonicalBody.split(/\s+/).filter(Boolean).length;
  const estTokensChar = Math.ceil(canonicalBody.length / 4);
  const estTokensWord = Math.ceil(words * 1.33);
  const estTokens = Math.max(estTokensChar, estTokensWord);

  if (bytes > 650 || estTokens >= 150) {
    fail(
      "Tier 1 Token Budget",
      `rules/AGENTS.md exceeds budget (${estTokens} est. tokens, ${bytes} bytes; max <150 tokens and <=650 bytes)`
    );
  } else {
    pass("Tier 1 Token Budget", `${estTokens} est. tokens (${words} words, ${bytes} bytes)`);
  }

  const mirroredAdapters = [
    "adapters/gemini/GEMINI.md",
    "adapters/cursor/unblur.mdc",
    "adapters/claude/CLAUDE.snippet.md",
    "adapters/windsurf/unblur.md",
    "adapters/cline/unblur.md",
    "adapters/copilot/copilot-instructions.md",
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

// 4. Invariant Canary Gate (Rules + Primary Skill)
const INVARIANTS = [
  "GLOSSARY.md",
  "Zero-lecture",
  "Evidence-bound",
  "Momentum first",
  "lite",
  "full",
  "deep",
  "off",
];
const unblurSkillPath = resolve(ROOT, "skills/unblur/SKILL.md");
if (existsSync(canonicalRulePath) && existsSync(unblurSkillPath)) {
  const ruleText = readFileSync(canonicalRulePath, "utf8");
  const skillText = readFileSync(unblurSkillPath, "utf8");
  const missingInvariants = [];
  for (const phrase of INVARIANTS) {
    if (!ruleText.includes(phrase)) missingInvariants.push(`rules/AGENTS.md missing "${phrase}"`);
    if (!skillText.includes(phrase)) missingInvariants.push(`skills/unblur/SKILL.md missing "${phrase}"`);
  }
  if (missingInvariants.length > 0) {
    fail("Invariant Canaries", missingInvariants.join("; "));
  } else {
    pass("Invariant Canaries", `${INVARIANTS.length} load-bearing invariants present in rule and skill`);
  }
}

// 5. Claude Code SessionStart Hook Runtime Check
const hookScriptPath = resolve(ROOT, "adapters/claude/hooks/unblur-activate.js");
if (!existsSync(hookScriptPath)) {
  fail("Claude SessionStart Hook", "adapters/claude/hooks/unblur-activate.js is missing");
} else {
  const defaultEnv = { ...process.env };
  delete defaultEnv.UNBLUR_LEVEL;
  delete defaultEnv.UNBLUR_GLOBAL_DIR;
  const runDefault = spawnSync(process.execPath, [hookScriptPath], { encoding: "utf8", env: defaultEnv });
  const runOff = spawnSync(process.execPath, [hookScriptPath], {
    encoding: "utf8",
    env: { ...process.env, UNBLUR_LEVEL: "off" },
  });

  if (runDefault.status !== 0) {
    fail("Claude SessionStart Hook", `Exited ${runDefault.status}: ${runDefault.stderr}`);
  } else {
    let payload = null;
    try {
      payload = JSON.parse(runDefault.stdout || "{}");
    } catch (err) {
      fail("Claude SessionStart Hook", `Invalid JSON stdout: ${err.message}`);
    }
    const ctx = payload?.hookSpecificOutput?.additionalContext || "";
    if (payload?.hookSpecificOutput?.hookEventName !== "SessionStart" || !ctx.includes(canonicalRuleBody)) {
      fail("Claude SessionStart Hook", "Output JSON missing SessionStart event or canonical rule body");
    } else if (runOff.status !== 0 || (runOff.stdout || "").trim() !== "") {
      fail("Claude SessionStart Hook", "UNBLUR_LEVEL=off did not silence stdout cleanly");
    } else {
      const ledgerDir = mkdtempSync(resolve(tmpdir(), "unblur-"));
      const template = readFileSync(resolve(ROOT, "skills/glossary/assets/GLOSSARY.template.md"), "utf8");
      writeFileSync(
        resolve(ledgerDir, "GLOSSARY.md"),
        `${template}| Game Feel | **Coyote Time** | "jump eaten" | grace window | "add coyote time" | \`src/jump.ts\` |
`
      );
      const globalTemplate = readFileSync(resolve(ROOT, "skills/glossary/assets/GLOSSARY.global.template.md"), "utf8");
      mkdirSync(resolve(ledgerDir, ".claude/unblur"), { recursive: true });
      writeFileSync(
        resolve(ledgerDir, ".claude/unblur/GLOSSARY.md"),
        `${globalTemplate}| Cinematography | **Veiling Glare** | "glare" | haze keywords | "veiling glare" | | (no project) |
| Game Feel | **coyote time** | "dup" | dup | "dup" | | arcade |
`
      );
      writeFileSync(
        resolve(ledgerDir, ".claude/unblur/review.tsv"),
        "2026-12-01\tCoyote Time\tused\n2026-12-02\tCoyote Time\tused\n"
      );
      const runLedger = spawnSync(process.execPath, [hookScriptPath], {
        encoding: "utf8",
        env: { ...defaultEnv, CLAUDE_PROJECT_DIR: ledgerDir, HOME: ledgerDir, USERPROFILE: ledgerDir },
      });
      rmSync(ledgerDir, { recursive: true, force: true });
      let ledgerCtx = "";
      try {
        ledgerCtx = JSON.parse(runLedger.stdout).hookSpecificOutput.additionalContext;
      } catch {}
      if (!/\nKnown: Coyote Time\.\nLearning\b.*: Veiling Glare\.\n/.test(ledgerCtx) || !ledgerCtx.includes("**Recall:**")) {
        fail(
          "Claude SessionStart Hook",
          "Expected the twice-used project term under Known, the unused global term under Learning, and the Recall format"
        );
      } else {
        pass("Claude SessionStart Hook", "Valid SessionStart JSON + off silence + known and learning terms from both ledgers verified");
      }
    }
  }
}

// 6. Agent Skill Spec & Relative Link Integrity Gate (Skills + Docs + KO/EN/JA/ZH READMEs)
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
  resolve(ROOT, "skills/glossary/references/glossary-ledger-spec.md"),
  resolve(ROOT, "README.md"),
  resolve(ROOT, "INSTALL.md"),
  resolve(ROOT, "docs/README.en.md"),
  resolve(ROOT, "docs/README.ja.md"),
  resolve(ROOT, "docs/README.zh-CN.md"),
  resolve(ROOT, "docs/agent-portability.md"),
  resolve(ROOT, "docs/evaluation.md"),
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
  pass("Relative Links (Skills + Docs + KO/EN/JA/ZH READMEs)", `${totalLinks} link(s) verified`);
}

// 7. Zero `<owner>` Placeholders Gate
const docFilesForOwnerCheck = [
  "README.md",
  "INSTALL.md",
  "docs/README.en.md",
  "docs/README.ja.md",
  "docs/README.zh-CN.md",
  "docs/agent-portability.md",
];
const ownerHits = docFilesForOwnerCheck.filter((rel) => {
  const abs = resolve(ROOT, rel);
  return existsSync(abs) && readFileSync(abs, "utf8").includes("<owner>");
});
if (ownerHits.length > 0) {
  fail("Repo URL Check", `Found unreplaced <owner> placeholder in: ${ownerHits.join(", ")}`);
} else {
  pass("Repo URL Check", "All install docs point to agdal1125/unblur");
}

// 8. Gemini CLI custom command template exists
const geminiCmd = "adapters/gemini/commands/glossary.toml";
const geminiCmdAbs = resolve(ROOT, geminiCmd);
if (!existsSync(geminiCmdAbs) || readFileSync(geminiCmdAbs, "utf8").trim().length === 0) {
  fail(geminiCmd, "Missing or empty Gemini CLI command file");
} else {
  pass(geminiCmd, "Present and non-empty");
}

// 9. Antigravity Native Plugin Strict Validation (when `agy` is installed)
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
    } else if ((report.components?.rules ?? 0) < 1 || (report.components?.skills ?? 0) < 5) {
      fail(
        "agy plugin validate --strict",
        `Expected >=1 rule and >=5 skills, got rules=${report.components?.rules}, skills=${report.components?.skills}`
      );
    } else {
      pass(
        "agy plugin validate --strict",
        `0 errors, 0 warnings (rules=${report.components.rules}, skills=${report.components.skills})`
      );
    }
  }
}

// 10. Claude Code HUD Gate (hooks module, type contract, global ledger template)
const claudeHooks = readJson("adapters/claude/hooks/claude-hooks.json");
const hudModules = Array.isArray(claudeHooks?.modules) ? claudeHooks.modules : [];
const hudMissing = [
  ...hudModules.map((rel) => `adapters/claude/hooks/${rel.replace(/^\.\//, "")}`),
  typeof claudeManifest?.types === "string" ? claudeManifest.types.replace(/^\.\//, "") : "(plugin.json types)",
  "skills/glossary/assets/GLOSSARY.global.template.md",
].filter((rel) => !existsSync(resolve(ROOT, rel)));

if (hudModules.length !== 1) {
  fail("Claude HUD", `claude-hooks.json must name exactly one hooks module, got ${hudModules.length}`);
} else if (!claudeHooks?.hooks?.SessionStart) {
  fail("Claude HUD", "claude-hooks.json lost its SessionStart command hook; the HUD must not replace it");
} else if (hudMissing.length > 0) {
  fail("Claude HUD", `Missing: ${hudMissing.join(", ")}`);
} else {
  pass("Claude HUD", `Hooks module ${hudModules[0]} beside the SessionStart hook; run \`npm run test:hud\` for its tests`);
}

// 11. Orca Chat Inline Panel Script Runtime Check
const panelScriptPath = resolve(ROOT, "skills/unblur-panel/scripts/render-panel.mjs");
if (!existsSync(panelScriptPath)) {
  fail("Orca Chat Inline Panel", "skills/unblur-panel/scripts/render-panel.mjs is missing");
} else {
  const scratchDir = mkdtempSync(resolve(tmpdir(), "unblur-panel-"));
  const wsDir = resolve(scratchDir, "ws");
  const outDir = resolve(scratchDir, "out");
  mkdirSync(resolve(wsDir, ".git"), { recursive: true });
  mkdirSync(resolve(scratchDir, ".claude/unblur"), { recursive: true });
  const template = readFileSync(resolve(ROOT, "skills/glossary/assets/GLOSSARY.template.md"), "utf8");
  writeFileSync(
    resolve(wsDir, "GLOSSARY.md"),
    `${template}| Game Feel | **Coyote Time** | "jump eaten" | 100ms grace window | "add coyote time" | \`src/jump.ts\` |\n`
  );
  const globalTemplate = readFileSync(resolve(ROOT, "skills/glossary/assets/GLOSSARY.global.template.md"), "utf8");
  writeFileSync(
    resolve(scratchDir, ".claude/unblur/GLOSSARY.md"),
    `${globalTemplate}| Cinematography | **Veiling Glare** | "glare" | haze keywords | "veiling glare" | | (no project) |\n`
  );
  writeFileSync(resolve(scratchDir, ".claude/unblur/review.tsv"), "2026-12-12\tCatchlight\tradar\n");

  const runHtml = spawnSync(
    process.execPath,
    [panelScriptPath, "--out-dir", outDir, "--cwd", wsDir, "--home", scratchDir, "--today", "2026-12-13"],
    { encoding: "utf8" }
  );
  const runMd = spawnSync(
    process.execPath,
    [panelScriptPath, "--markdown", "--cwd", wsDir, "--home", scratchDir, "--today", "2026-12-13"],
    { encoding: "utf8" }
  );

  let htmlOk = false;
  if (runHtml.status === 0) {
    try {
      const parsed = JSON.parse(runHtml.stdout || "{}");
      const htmlPath = resolve(outDir, parsed.file || "");
      const html = existsSync(htmlPath) ? readFileSync(htmlPath, "utf8") : "";
      htmlOk =
        /^unblur-panel-[a-f0-9]+\.html$/.test(parsed.file || "") &&
        html.includes("Coyote Time") &&
        html.includes("Veiling Glare") &&
        html.includes("Catchlight") &&
        html.includes("var(--background");
    } catch {}
  }
  rmSync(scratchDir, { recursive: true, force: true });

  if (!htmlOk) {
    fail("Orca Chat Inline Panel", `render-panel.mjs HTML generation failed: ${runHtml.stderr || runHtml.stdout}`);
  } else if (runMd.status !== 0 || !runMd.stdout.includes("Coyote Time") || !runMd.stdout.includes("Catchlight")) {
    fail("Orca Chat Inline Panel", `render-panel.mjs --markdown fallback failed: ${runMd.stderr || runMd.stdout}`);
  } else {
    pass("Orca Chat Inline Panel", "HTML inline visual (Orca theme vars) and --markdown fallback verified");
  }
}

// 12. Native Orca Plugin Gate (manifest, files, and CLI validate/test when `orca` is installed)
const orcaDir = resolve(ROOT, "adapters/orca");
const orcaRequired = [
  "adapters/orca/orca-plugin.json",
  "adapters/orca/protocol.ts",
  "adapters/orca/core.ts",
  "adapters/orca/worker.ts",
  "adapters/orca/panel.tsx",
  "adapters/orca/panel.check.ts",
  "adapters/orca/plugin.test.mts",
];
const orcaMissing = orcaRequired.filter((rel) => !existsSync(resolve(ROOT, rel)));
if (orcaMissing.length > 0) {
  fail("Orca Plugin", `Missing: ${orcaMissing.join(", ")}`);
} else {
  const orcaBin = process.env.ORCA_CLI_COMMAND || (process.platform === "win32" ? "orca.exe" : "orca");
  const orcaVal = spawnSync(orcaBin, ["plugin", "validate", orcaDir, "--json"], { encoding: "utf8" });
  if (orcaVal.error && orcaVal.error.code === "ENOENT") {
    warn("Orca Plugin", "`orca` binary not found — files present, skipping `orca plugin validate/test`");
  } else if (orcaVal.status !== 0) {
    fail("Orca Plugin validate", orcaVal.stderr || orcaVal.stdout || `Exited ${orcaVal.status}`);
  } else {
    const orcaTest = spawnSync(orcaBin, ["plugin", "test", orcaDir, "--json"], { encoding: "utf8" });
    if (orcaTest.status !== 0) {
      fail("Orca Plugin test", orcaTest.stderr || orcaTest.stdout || `Exited ${orcaTest.status}`);
    } else {
      const check = spawnSync(orcaBin, ["plugin", "check", orcaDir, "--json"], { encoding: "utf8" });
      if (check.status !== 0) fail("Orca Plugin check", check.stderr || check.stdout || `Exited ${check.status}`);
      else pass("Orca Plugin", "Manifest, tests and panel scenarios passed");
    }
  }
}

console.log(`\nSummary: ${checks.filter((c) => c.ok).length} passed, ${errors.length} failed, ${warnings.length} warning(s).\n`);
if (errors.length > 0) {
  process.exit(1);
}
