# SKILLS_REGISTRY — your skills, commands, MCP servers and subagents

> This is a TEMPLATE. Copy it to `SKILLS_REGISTRY.md` (gitignored) and let
> `/skill-master refresh` fill it from YOUR machine. It stays local — nothing is uploaded.
>
> Grouped BY TASK, not alphabetically. Maintained by `/skill-master refresh`.
>
> **4 entry types:** skills (method/knowledge), slash commands `/...` (pointed action),
> MCP servers (live tools/data), subagents (background analysis). skill-master picks across all.
>
> **State:** `generated` below, plus totals and ON/OFF — filled on first refresh.

generated: (run `/skill-master refresh`)

---

## CORE PRINCIPLE (token budget)

Keep ON only plugins that work all the time and genuinely save or assist (the core). Everything
directional (video, UX/UI, review, diagrams, planning…) is OFF by default and enabled per task by
skill-master, then disabled afterwards.

Toggle with `claude plugin enable/disable <key>` (writes settings directly). Bare skills have no
toggle — they always load; don't touch them.

### Core — ALWAYS ON
| Plugin (key) | Why always on |
|---|---|
| _(fill on refresh — e.g. a "lazy senior" style plugin, a humanizer, light daily guidelines)_ | |

### Heavy — ALWAYS OFF (enable only on a clear need)
| Plugin | Why OFF | When to enable |
|---|---|---|
| _(fill on refresh — the biggest collections that load thousands of descriptions per session)_ | | |

### 💤 DORMANT (inside disabled plugins — files ARE on disk; use from file without enabling)
Light index only: what each would give. Don't store full descriptions here (it would bloat the
registry). When a task matches one → run it from the file (Mode 1 step 4) or offer to enable it.
| Plugin (OFF) | Contains | What it'd give | When to reach for it |
|---|---|---|---|
| _(fill on refresh)_ | | | |

---

## TASK GROUPS → which tool

Each group: user intent → candidates → which to pick. When one clearly fits, skill-master runs it;
when several compete, it asks, laying out the difference.

> Starter groups below — refresh fills them from your install. Keep the per-group RULE line:
> it's what lets skill-master decide without asking every time.

### 🎬 VIDEO
- _(candidates on refresh)_
- → **Rule:** _(e.g. "make a launch video of my project" = X; "video component in React" = Y)_

### 🎨 UX / UI / design (often OVERLAPS — ask here most)
- _(candidates on refresh)_
- → **Rule:** usually ASK here, they overlap. Shorthand: _(map intents to the specific skills)_

### 🔍 CODE REVIEW / quality (OVERLAPS)
- Built-in `/code-review` first (cheap). Then plugin reviewers per task. Don't run several at once.

### 🧩 SIMPLIFY / refactor
- Built-in `/simplify`, plus plugin equivalents.

### 🪲 DEBUG   ### 🧪 TESTS / TDD   ### 📐 DIAGRAMS   ### 📋 PLANNING / spec
### 🔒 SECURITY (built-in `/security-review`)   ### ⚡ PERFORMANCE   ### 📄 DOCUMENTS
### 🌐 FRONTEND ANIMATION   ### 🧠 CODE UNDERSTANDING
- _(fill each on refresh with the candidates you actually have)_

### 🔧 COMMANDS (slash `/...`) — a distinct entry type
Only commands from ENABLED plugins + your own are active. Built-ins are cheapest — prefer them:
`/code-review`, `/simplify`, `/security-review`, `/ship`, `/loop`, `/schedule`, `/run`, `/init`.
→ **Rule:** if a command does exactly the action, use it over a skill. Watch cross-type duplicates.

### 🤖 SUBAGENTS (Task/Agent — background delegation)
Only subagents of enabled plugins are active. Built-ins: Explore, Plan, general-purpose, web-fetch.
→ **Rule:** "analyze broadly and hand back a result" → subagent (saves main context); a working
method in the main session → skill.

### 🔌 MCP (tool servers — a DIFFERENT type than a skill)
MCP = tools/APIs, not instructions. NOT toggled via `claude plugin enable` — configured with
`claude mcp add/remove`. Often BETTER than a skill for the same task. Always check this group.
| Server | Scope | What for | Pick rule |
|---|---|---|---|
| _(fill on refresh)_ | | | |
→ **Rule of thumb:** live tool/action/data = MCP; knowledge/method/style = skill.

---

## DUPLICATES / consider disabling
| What overlaps | Keep | Consider OFF |
|---|---|---|
| _(fill on refresh — overlaps within a type AND across types, e.g. a /x that's both a command and a subagent)_ | | |

---

## HOW TO REFRESH
`/skill-master refresh` runs `scripts/collect.mjs`, diffs against this file, adds NEW items to the
right group (or to "## TO CLASSIFY"), and updates `generated` + ON/OFF. It never deletes your
manual notes in the groups.
