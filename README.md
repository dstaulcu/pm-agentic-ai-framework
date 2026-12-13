# Agentic AI: A Complete Framework — interactive tracker

**▶ Live page: https://dstaulcu.github.io/pm-agentic-ai-framework/**

[![The Map view with a component open: readiness gauge, journey stage, next best bets, and the drawer showing tags, requirements and success criteria](docs/screenshot.png)](https://dstaulcu.github.io/pm-agentic-ai-framework/)

*Map view, demo data. Open any component to see its tag, what good looks like, and the issues that unlock the next level.*

Where are we on the road to scalable agentic AI? This is an interactive board of the framework's 53 building blocks across five rings. Each one shows what is **already operating**, what **good looks like**, and which **GitHub issues** will mature it, rolled up into a **journey stage** and a short list of **next best bets**. It is a **template**: clone it, replace the demo data, and host one self-contained HTML file anywhere, including on-prem.

| For | It gives you |
|---|---|
| **A room full of PMs** | A projector-ready board (tuned for 1024×768): a readiness gauge, the current journey stage, and the gaps that matter most. |
| **Contributors** | A phone-friendly lookup of the right `#technique/…` tag to put on an email, Jira issue or Confluence page, plus Claude Code skills that do it for you. |
| **Maintainers** | State that comes from GitHub issues: close an issue and the board moves. No spreadsheet to keep in sync. |

> **Demo data.** The maturity levels, requirements, success criteria and the 61 `template-example` issues are samples. See [Go live](#use-as-a-template).

### What we're playing for
![From Pre-AI to shared context: every plate spinning, nothing dropped](docs/journey.jpg)

*The destination isn't more tooling; it's all the plates (work, family, health, learning, home) staying up because context is shared. In the page, the "What we're playing for" link at the end of the journey strip opens this.*

## Open it
| How | Steps |
|---|---|
| **Live** | https://dstaulcu.github.io/pm-agentic-ai-framework/ (rebuilt on every push, issue change and nightly by `.github/workflows/pages.yml`). After a deploy, hard-refresh (Ctrl+F5): Pages caches for 10 minutes. |
| **Download from Actions** | Actions → latest **build-site** run → download the `site` artifact → open `index.html` (no server needed). |
| **Build locally** | `node scripts/build.mjs`, then open `dist/index.html` by double-click. |
| **Host it** | Copy `dist/index.html` to any static host, file share, or Pages / GHES Pages. One file, no network calls. |
| **Dev mode** | `python -m http.server 8765`, open `http://localhost:8765` (only when editing `src/`). |

## Using the board

### Read it
- **Banner.** The gauge and "Stage 3 of 5" come from component maturity: each stage in `data/journey.json` has a `need`, the maturity its components must reach, and the first stage not yet met is where you are. Click a stage pill to show only that stage's components. **Next best bets** are the biggest gaps that hold up the current stage and have no open issue moving them forward.
- **Notes.** Glass tiles edged in their ring color (cyan Gen AI, violet AI Agents, magenta Agentic AI). The dot is the status: by **Maturity** (grey unassessed, orange prototype, blue pilot, green production), by **Gap** (target minus maturity; the biggest gaps float to the top of each column), or by **Open work** (grey → orange → red). A red badge counts open issues.
- **Hover** (or tab to) a note, map node or glossary row for a tooltip: maturity and target, **Requires**, **Success looks like**, and the issue that unlocks the next level.

### Move around
- **Views.** **Wall** (a column per ring; the two foundation rings, AI & ML and Deep Learning, share one column that folds to a header rail on small screens, click it to open; text is sized to fit the screen without scrolling), **Map** (the concentric-circle diagram; zoom with +/−/Fit, wheel, drag; ring chips step through top half, bottom half, reset) and **Glossary** (a flat A–Z list of every tag).
- **Filter.** Ring chips (**All** clears), the section menu, search (matches name, id, description and tags, with or without `#`), or a stage pill. An amber **Filter** pill in the banner shows any active filter, even in Present mode.
- **Present mode** is the default on wide screens: bigger type, fewer controls. `Esc` or ▶ brings the full toolbar back; **Reset** (or `R`) clears everything and returns to the default.
- **Keyboard.** `Ctrl K` or `/` jumps to any component or command · arrows move between notes (and browse the drawer when open) · `J`/`K` next/previous · `W`/`M`/`G` Wall/Map/Glossary · `C` cycle color · `0`–`5` pick a ring · `T` tags on notes · `P` Present · `L` layout · `R` reset · `?` lists them all.
- **Layouts.** **Room** (wide screens): Present mode, three columns, tooltips, Map. **Phone** (automatic at 720px wide or less): one column of full-width tiles with collapsible ring sections, controls behind the ☰ menu, the drawer as a bottom sheet, no Map or hover. Force one with `?layout=phone` or `?layout=room`, the `L` key, or the ☰ menu. View, color, tags and layout choices are remembered.
- **Deep links.** `…/index.html#rag` opens straight to a component. The **Repo** link in the header goes back here.

### Open a component
Click a note (or press Enter) for the drawer:
- **Tags** first, as the full `#technique/<name>`. Click one to filter the board to it; ⧉ copies it; **Copy tags for an email, Jira or Confluence** copies them all (plus `projectTag` if set).
- **Maturity** against target, then **What good looks like**: requirements, success criteria, and what Prototype, Pilot and Production mean.
- **Path to the next level**: *Reached via #N* (what got it here) and *Next: … blocked on #M*. If nothing open advances it, it says so.
- **Operational expressions** (what is actually running, with owners and links), **linked issues**, and **+ New issue**, which opens a GitHub issue pre-labelled with the component and the next `maturity:` level.

## Tags and Claude Code skills
Contributors in an organization tag their emails, Jira issues and Confluence pages with the tag for the effort they are working on, so the work rolls up to a card. Tags follow `<facet>/<name>` (the convention of a tag registry's core facets: `technique`, `tool`, `project`, …). This repo does **not** depend on a registry; the allowed facets and their definitions are in `tagFacets`, and the Glossary is the source of truth for names in use.

The **Skill** pill (Resources group, next to Repo) opens a popover with the install commands for this repo's Claude Code plugin, `plugins/pm-agentic-ai`:

| Skill | Use it to |
|---|---|
| `/pm-agentic-ai:tag-my-work` | Get the right tags for an email, Jira issue or Confluence page, and a draft with them in place. |
| `/pm-agentic-ai:find-component` | Find which card some work belongs to and where it stands. |
| `/pm-agentic-ai:file-component-issue` | File an issue with `component:<id>` and `maturity:<n>` labels, after a preview and your yes. |

The skills read this repo's data with the GitHub CLI, so they never guess a tag. See [plugins/pm-agentic-ai/README.md](plugins/pm-agentic-ai/README.md).

## How state gets in
1. **Issues → board.** Label an issue `component:<id>`. `.github/workflows/build-site.yml` syncs issues to `data/issues.json` and rebuilds the page on push, on issue changes and nightly. Use the **Component work item** issue form, or the drawer's **+ New issue**.
2. **Maturity is derived.** Label an issue `maturity:1`/`2`/`3` to mean "closing this takes the component to that level". A component's maturity is the highest level among its *closed* such issues, or its `maturity` baseline in `data/components.json` if higher. Close an issue and the board updates on the next sync.
3. **Hand-edited in `data/components.json`:** targets, expressions, requirements, success criteria, tags and descriptions.
4. **Journey stages** and the components they depend on are in `data/journey.json`.

## Use as a template
1. Clone it. Run `node scripts/create-labels.mjs` (creates the 53 `component:<id>` labels and `maturity:1`–`3`).
2. Optional demo: `node scripts/seed-issues.mjs` (61 issues labelled `template-example`, 12 closed) then `node scripts/seed-maturity.mjs` (tags them with `maturity:N`).
3. **Go live:** delete the `template-example` issues; reset `maturity`, `target` and the "(sample)" `expressions` in `components.json`; replace the sample `requires`/`success` with your own thresholds; set your `projectTag`; replace the credits if needed.
4. Hosting: `pages.yml` is github.com-specific. On GitHub Enterprise Server delete it and publish `dist/` your way; `build-site.yml` uses only `GITHUB_TOKEN` and `gh` (set `runs-on` to your runner and authenticate `gh` to your host). The Repo link, new-issue links and the Skill popover derive the repo address from the synced issue URLs, so they follow the repo. In `plugins/pm-agentic-ai/.claude-plugin/plugin.json`, change the default `framework_repo`.
5. Checks: `node scripts/check-layout.mjs` (Map placement) and `node scripts/check-tags.mjs` (every card has a well-formed tag with a known facet; add `--registry <url-or-path>` to also require each tag in a registry's `registry.json`).

## Data reference (`data/components.json`)
| Field | Meaning |
|---|---|
| `rings[]` | `id`, `label`, `tagline`, `color`, and `show` (`false` hides a ring from Wall, chips and counts, and the Map re-fits). All five rings show by default; set `"show": false` on AI & ML and Deep Learning to hide the foundations once your team is past them. |
| `groups` | Section names for the section menu. |
| `tagFacets` | Allowed tag facets and a one-line definition each (shown in the Glossary). |
| `projectTag` | Optional, e.g. `project/<name>`; appended by **Copy tags**. |
| `skill` | Where the Claude Code plugin lives; drives the **Skill** pill (delete to hide it). |
| `components[]` | `id`, `label`, `ring`, `group`, `tags[]`, `maturity` (baseline 0–3), `target` (default 3), `description`, `expressions[{name,url?,owner?,note?}]`, `requires[]`, `success[]`. |

`scripts/build-components.mjs` made the first draft of this file from the original infographic; it refuses to overwrite without `--force`.

## Layout
```
index.html, src/        app source (SVG map, wall, glossary, drawer, palette)
data/                   components.json, journey.json, issues.json (generated), seed-issues.json
scripts/                build, sync-issues, create-labels, seed-issues, seed-maturity, check-layout, check-tags
plugins/pm-agentic-ai/  Claude Code plugin (skills); .claude-plugin/marketplace.json makes this repo its own marketplace
.github/                build-site and pages workflows, issue form
docs/                   journey.jpg, screenshot.png
```

## Known gaps
- The Map's text is small at full fit (about 7px at 1024×768), so Wall is the working view for projectors. A few Map notes straddle ring lines (tuning in `src/ring-layout.js`).
- The phone layout was checked in an emulated 390px viewport, not on real devices. Landscape phones and portrait tablets are wider than 720px and get the room layout (`L` switches).
- Maturity is derived from issues, but there is no history yet (no "time travel"); the sync records created and closed dates so it can be added once real issues span time.

## Credits
- **Framework concept** ("Agentic AI: A Complete Framework"): adapted from a community infographic found on Instagram; the original author is not yet identified. This project is a redrawn, interactive interpretation. If you know the creator, please open an issue or PR so we can credit them properly.
- **"What we're playing for" journey art** (`docs/journey.jpg`): concept art shared with the team; source to be added.
