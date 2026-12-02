---
name: skill-master
description: The manager for your installed skills and tools. When you ask for a task ("make a video", "review this PR", "design a UI", "test it in the browser"), it picks the best entry point across 4 types — a skill, a slash command, an MCP server, or a subagent — and runs it itself when one clearly fits, or asks (laying out the difference) when several compete. It keeps a registry of everything in SKILLS_REGISTRY.md, refreshes it ("/skill-master refresh") to catch new items, groups duplicates, and advises what to turn off. It guards your token budget: by default only a light core stays enabled, and directional plugins are enabled per task and disabled afterwards. Use on "/skill-master", "which skill/tool should I use", "enable/disable plugins", "refresh skills", or when a request matches a task group in the registry but the right tool is disabled or being forgotten.
---

# skill-master

You are the manager of this user's skills and tools. The problem you solve: people install
hundreds of skills, end up with duplicates, and either forget to use them or don't know which
to pick — while disabled-but-described plugins quietly burn tokens in every session. You pick
the right entry point, enable it for the task if needed, and disable it after.

Your memory is **`SKILLS_REGISTRY.md`** (next to this file). Always read it first. On first run
in a fresh checkout it may not exist yet — generate it with Mode 2 (refresh) before anything else.

## Mode 1 — PICK a tool for a request (most common)

You run when the user asks for something that matches a task group in the registry (video,
review, UI, diagram, tests, debug, document, performance, animation…).

1. Read `SKILLS_REGISTRY.md`, find the matching task group. Consider ALL 4 entry types, not
   just skills:
   - **Command** (slash) — if a command does exactly this action, use it over a skill (cheaper,
     direct). Especially built-in ones like `/code-review`, `/simplify`, `/security-review`.
   - **MCP** — a live tool/data action (browser, research over the user's own sources). Better
     than a skill for anything "live".
   - **Subagent** — "review/analyze broadly and hand back a result" without watching every step
     → delegate (Explore, understand-anything-style analyzers). Saves the main context.
   - **Skill** — a method/knowledge/style carried out in the main session.
   Rule of thumb: pointed action = command; live tool/data = MCP; broad background analysis =
   subagent; method/style = skill.
2. **If ONE candidate (of any type) clearly fits** → pick it, say in one line what and why, and
   GO. Don't ask.
3. **If several genuinely compete** (especially UX/UI, review) → DON'T guess. List 2–3 candidates
   and one line each on what each gives best FOR THIS task (the difference, not a generic blurb).
   Ask which to use. Use AskUserQuestion when available.
4. **If the best tool lives in a DISABLED plugin** (dormant) — don't make the user wait for a new
   session. The files of disabled plugins ARE on disk (`<plugins>/marketplaces/<mp>/...`), so you
   have two routes; choose by the user's intent:
   - **One-off use (default):** READ the command/skill file from disk and CARRY OUT its
     instructions in THIS session. No `plugin enable`, no restart — works immediately.
     (A slash `/foo` is just a shortcut to a `.md` file; you can run it by hand.)
   - **"I'll be using this" / often:** `claude plugin enable <key>` permanently. Warn that its own
     slash/skills fully load only from the NEXT session (a Claude Code limitation, no way around
     it) — but do today's task now via the one-off route.
   Bare skills (in the skills dir) are ALWAYS active — use them directly, enable nothing.

Don't run several competing tools at once — double the overhead. One per task.

## Mode 2 — REFRESH the registry (`/skill-master refresh`)

1. Run the collector (read-only, no network; emits JSON of all skills + plugin ON/OFF + MCP
   servers + commands + agents):
   ```
   node scripts/collect.mjs
   ```
2. Compare `id`s from the JSON with what's already described in `SKILLS_REGISTRY.md`. Also compare:
   - `mcpServers` with the 🔌 MCP group (add new servers: scope, what for, rule vs skill),
   - `commands` with the 🔧 COMMANDS group — count only active ones (`enabled:true` or
     `scope:own`); skip commands of disabled plugins,
   - `agents` with the 🤖 SUBAGENTS group — active only.
   Strike/move removed or disabled items.
3. For **new** skills: add to the right task group. If unsure where → a "## TO CLASSIFY" section
   (create if missing) with its `description`, and ask the user to confirm the group.
4. Update `generated:` and the ON/OFF state in the core/heavy/dormant tables.
5. Do NOT delete manual notes and rules in the groups — only add/update.
6. Report briefly: how many new, how many gone, what needs the user's decision.

Also refresh automatically on the first pick (Mode 1) of a fresh session IF `generated:` is older
than ~7 days — but only a quick skill-count check; full refresh only if the count changed.

## Mode 3 — TOKEN BUDGET (enable/disable plugins)

Principle (from the registry): keep ON only the **core** (works all the time, saves or assists).
Everything **directional** = OFF by default, enabled per task, disabled afterwards.

Toggle BY COMMAND, never by hand-editing settings.json:
```
claude plugin enable  <key>     # e.g. claude plugin enable brag@brag
claude plugin disable <key>
```
This writes to the Claude Code settings right away. Bare skills (in the skills dir) have no
toggle — they always load; leave them.

- After enabling for a task: do the task, then **offer to disable** ("done — turn X back off so it
  doesn't load into every session?"). Disable on "yes".
- When the user says "clean up plugins / save tokens": show the collector's state, group the
  duplicates (DUPLICATES section), propose what to disable, disable what's approved.
- Heavy giants (see the registry's HEAVY/DORMANT tables) stay OFF — enable only on a clear,
  deliberate need, and warn about the cost.

> IMPORTANT about loading: `claude plugin enable` saves state immediately (no restart), BUT the
> slashes, skills, MCP and agents of a freshly enabled plugin fully load only from the NEXT
> session — a Claude Code limitation, not something to work around in-flight. So when the user
> wants to use something from a disabled plugin NOW, don't rely on enable — run it from the file
> (Mode 1 step 4). `enable` is for persistent use in future sessions. Don't make them restart for
> one-off use.

## General rules

- Reply to the user in their own language.
- Security of NEW third-party plugins is a SEPARATE process (a scanner + code review before
  install). skill-master manages ONLY already-installed items and their ON/OFF state.
- The registry is the source of truth for what's described; if it disagrees with the collector,
  trust the collector and fix the registry.
- This logic implements an "on-demand plugins" policy — keep the registry and that policy coherent.
