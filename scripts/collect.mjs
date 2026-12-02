#!/usr/bin/env node
// skill-master: scan installed skills/plugins -> compact JSON on stdout.
// Used by `/skill-master refresh` to detect new skills and ON/OFF state.
// Run: node collect.mjs   (no args, no network, read-only)
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import os from "node:os";

const home = os.homedir();
const skillsDir = join(home, ".claude", "skills");
const marketplacesDir = join(home, ".claude", "plugins", "marketplaces");
const settingsPath = join(home, ".claude", "settings.json");

let enabled = {};
try { enabled = JSON.parse(readFileSync(settingsPath, "utf8")).enabledPlugins || {}; } catch {}

// MCP servers from ~/.claude.json (global + per-project)
const mcp = [];
try {
  const cj = JSON.parse(readFileSync(join(home, ".claude.json"), "utf8"));
  const add = (scope, m) => {
    for (const [name, cfg] of Object.entries(m || {})) {
      const type = cfg.type || (cfg.command ? "stdio" : cfg.url ? "http" : "?");
      const detail = cfg.command ? [cfg.command, ...(cfg.args || [])].join(" ") : (cfg.url || "");
      mcp.push({ name, scope, type, detail });
    }
  };
  add("global", cj.mcpServers);
  for (const [p, v] of Object.entries(cj.projects || {})) if (v.mcpServers) add(p, v.mcpServers);
} catch {}

function parseFrontmatter(txt) {
  const m = txt.match(/^---\s*\r?\n([\s\S]*?)\r?\n---/);
  if (!m) return {};
  const out = {};
  for (const line of m[1].split(/\r?\n/)) {
    const mm = line.match(/^(name|description):\s*(.*)$/);
    if (mm) out[mm[1]] = mm[2].replace(/^["']|["']$/g, "").trim();
  }
  return out;
}

const rows = [];

// Bare skills: ~/.claude/skills/<dir>/SKILL.md (always loaded, no toggle)
if (existsSync(skillsDir)) {
  for (const d of readdirSync(skillsDir)) {
    const f = join(skillsDir, d, "SKILL.md");
    if (!existsSync(f)) continue;
    const fm = parseFrontmatter(readFileSync(f, "utf8"));
    rows.push({ kind: "bare", id: fm.name || d, dir: d, desc: (fm.description || "").slice(0, 300) });
  }
}

// Plugin skills: ~/.claude/plugins/marketplaces/<mp>/**/SKILL.md ; top segment under marketplaces = mp
function walk(dir, mp, acc, depth = 0) {
  if (depth > 7) return;
  let entries;
  try { entries = readdirSync(dir, { withFileTypes: true }); } catch { return; }
  for (const e of entries) {
    if (e.name === "node_modules" || e.name === ".git") continue;
    const p = join(dir, e.name);
    if (e.isDirectory()) walk(p, mp, acc, depth + 1);
    else if (e.name === "SKILL.md") acc.push(p);
  }
}

if (existsSync(marketplacesDir)) {
  for (const mp of readdirSync(marketplacesDir)) {
    const files = [];
    walk(join(marketplacesDir, mp), mp, files);
    for (const f of files) {
      const fm = parseFrontmatter(readFileSync(f, "utf8"));
      if (!fm.name) continue;
      rows.push({ kind: "plugin", mp, id: fm.id || fm.name, desc: (fm.description || "").slice(0, 300) });
    }
  }
}

// Per-marketplace rollup with enabled state (match any enabledPlugins key ending in @mp or starting name@)
function mpEnabled(mp) {
  for (const [k, v] of Object.entries(enabled)) {
    if (k.endsWith("@" + mp) || k.split("@")[1] === mp) return v;
  }
  return null; // unknown / not a plugin key we can resolve
}

const byMp = {};
for (const r of rows) {
  if (r.kind !== "plugin") continue;
  (byMp[r.mp] ||= { mp: r.mp, enabled: mpEnabled(r.mp), count: 0 }).count++;
}

// Commands (slash) and subagents. Collect .md files under commands/ and agents/ dirs.
// Own: ~/.claude/commands, ~/.claude/agents (always available).
// Plugin: marketplaces/<mp>/**/{commands,agents}/*.md -> tag with mp + enabled state.
function collectKind(dirName) {
  const out = [];
  const ownDir = join(home, ".claude", dirName);
  if (existsSync(ownDir)) {
    for (const f of readdirSync(ownDir)) {
      if (!f.endsWith(".md")) continue;
      const fm = parseFrontmatter(readFileSync(join(ownDir, f), "utf8"));
      out.push({ id: fm.name || f.replace(/\.md$/, ""), scope: "own", enabled: true, desc: (fm.description || "").slice(0, 200) });
    }
  }
  if (existsSync(marketplacesDir)) {
    for (const mp of readdirSync(marketplacesDir)) {
      const en = mpEnabled(mp);
      const files = [];
      (function w(dir, depth = 0) {
        if (depth > 7) return;
        let es; try { es = readdirSync(dir, { withFileTypes: true }); } catch { return; }
        for (const e of es) {
          if (e.name === "node_modules" || e.name === ".git") continue;
          const p = join(dir, e.name);
          if (e.isDirectory()) {
            if (e.name === dirName) { for (const cf of readdirSync(p)) if (cf.endsWith(".md")) files.push(join(p, cf)); }
            else w(p, depth + 1);
          }
        }
      })(join(marketplacesDir, mp));
      for (const f of files) {
        const fm = parseFrontmatter(readFileSync(f, "utf8"));
        out.push({ id: fm.name || f.split(/[\\/]/).pop().replace(/\.md$/, ""), scope: mp, enabled: en, desc: (fm.description || "").slice(0, 200) });
      }
    }
  }
  return out;
}
const commands = collectKind("commands");
const agents = collectKind("agents");
// Only commands/agents from ENABLED plugins (or own) actually load — flag that.
const activeCount = (arr) => arr.filter(x => x.enabled === true || x.scope === "own").length;

console.log(JSON.stringify({
  generated: new Date().toISOString().slice(0, 10),
  counts: { total: rows.length, bare: rows.filter(r => r.kind === "bare").length, plugin: rows.filter(r => r.kind === "plugin").length },
  enabledPlugins: enabled,
  mcpServers: mcp,
  marketplaces: Object.values(byMp).sort((a, b) => b.count - a.count),
  commands: { total: commands.length, active: activeCount(commands), list: commands },
  agents: { total: agents.length, active: activeCount(agents), list: agents },
  rows,
}));
