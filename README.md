# skill-master

**The manager for your installed skills and tools.** Install enough Claude Code skills, plugins,
MCP servers and subagents and two things happen: you end up with ten tools that do the same job,
and you forget which one to reach for. Worse, every *enabled* plugin loads its descriptions into
**every session** — so a big collection you touch once a month taxes every conversation you ever
have.

skill-master fixes both. When you ask for something, it picks the best entry point across **four
types** — a **skill**, a **slash command**, an **MCP server**, or a **subagent** — and runs it when
one clearly fits, or asks (laying out the difference) when several compete. And it keeps your token
budget lean by keeping only a light core enabled, pulling in directional tools **per task**.

```
/plugin marketplace add <you>/skill-master
/plugin install skill-master@skill-master
```

Then just work. Say "make a launch video", "review this PR", "design a settings screen" — it
routes you to the right tool. Say `/skill-master refresh` to re-scan your machine.

---

## Why fewer tokens — the actual mechanism

This is the point of the whole thing, so here's the honest accounting.

### 1. Enabled plugins are an "always-on tax"

A Claude Code plugin loads the **name + description of every skill, command and agent it ships**
into the context of **every session** — whether or not you use it that day. The descriptions are
how the model knows the tool exists, so they can't be lazy-loaded away while the plugin is enabled.

Measured example from a real install (one marketing plugin, 53 skills):

| | Cost |
|---|---|
| Descriptions loaded **per session** while ON | **~4,700 tokens** |
| Sessions in a week (say 10) | **~47,000 tokens/week** |
| For a plugin you actually used | **once** |

A big "kitchen-sink" collection can be far worse — one measured at **~168,000 tokens per session**
on its own. Multiply by every session you ever start.

### 2. The fix: keep the core on, everything else off — and pull tools from the file

skill-master keeps **only a light core enabled** (things that help *every* session — a lazy-coding
style, a humanizer, light guidelines). Everything **directional** (video, UX/UI, review, diagrams…)
stays **disabled**. When a task needs one, it has two routes:

- **One-off (default): run it from the file.** A disabled plugin's files still sit on disk; a slash
  command is just a shortcut to a `.md`. skill-master **reads that file and carries out its
  instructions in the current session** — no enabling, no restart. You pay for that one tool, once,
  in that one session. Tomorrow: zero.
- **"I'll use this a lot": enable it permanently.** One command; it loads from the next session on.

The contrast that matters isn't file size — it's **repetition**:

| | Run from file (one-off) | Enable the plugin |
|---|---|---|
| When you pay | once, this session | **every session, forever** |
| What you pay for | exactly the one tool used | descriptions of **all** its skills, used or not |

So you pay at the **moment of use**, not a subscription on every session.

### 3. skill-master's own cost

It's honest to count this too. skill-master is a bare skill, so only its **one-line description**
loads into each session (a few hundred tokens). Its full instructions and your registry load **only
when you invoke it** — not always. Net: a few hundred tokens/session of standing cost against
thousands saved by keeping directional plugins off. The more you have installed, the more it wins.

---

## How it picks (4 entry types)

| Your intent | Best type | Why |
|---|---|---|
| A pointed action (review, simplify, security audit) | **slash command** | cheapest, direct — prefer built-ins like `/code-review` |
| A live tool or your own data (browser, research over your sources) | **MCP server** | acts on live state; a skill only describes a method |
| "Analyze broadly and hand back a result" | **subagent** | runs in its own context, saves your main one |
| A method / knowledge / style, carried out with you | **skill** | the default when nothing above fits |

- **One clear fit → it runs, tells you what and why, no questions.**
- **Several compete (UX/UI and review usually do) → it asks**, with one line each on what each
  gives *for this task* — not a generic blurb.
- It also spots **duplicates across types** (e.g. a `/design-review` that's both a command and a
  subagent) so you don't run two of the same thing.

## The registry

skill-master's memory is `SKILLS_REGISTRY.md` — your tools **grouped by task**, with a one-line
*rule* per group that lets it decide without asking every time. You don't write it by hand:

```
/skill-master refresh      # scans your machine, adds new tools, updates ON/OFF state
```

The scan is `scripts/collect.mjs`: **read-only, no network, no shell-out.** It reads your
`~/.claude` to list skills, plugin enabled-state, MCP servers, commands and agents, and prints JSON
to stdout. Nothing else.

> **Privacy.** Your real `SKILLS_REGISTRY.md` can name your projects, MCP servers and paths, so it
> is **gitignored and never published** — the repo ships only `SKILLS_REGISTRY.example.md`, an empty
> template. Nothing skill-master does leaves your machine: no telemetry, no uploads, no external
> calls. The collector only reads; it never writes outside stdout.

## What's in this repo

```
SKILL.md                      # the skill instructions (the 3 modes: pick / refresh / budget)
SKILLS_REGISTRY.example.md    # empty, task-grouped template — copy to SKILLS_REGISTRY.md locally
scripts/collect.mjs           # read-only scanner (Node, no deps, no network)
plugin.json                   # portable plugin manifest
.claude-plugin/marketplace.json
.gitignore                    # keeps your real registry and any secrets out of git
LICENSE                       # MIT
```

## Requirements

- Claude Code (reads `~/.claude/`).
- Node.js (for `scripts/collect.mjs` — standard library only, no `npm install`).

## Security

skill-master manages **already-installed** tools and their on/off state. It does **not** install new
third-party plugins and does **not** vet them — treat that as a separate step (scan + code review
before installing anything new). The collector is read-only and offline by design; read it before
you trust it.

## License

MIT — see [LICENSE](LICENSE).
