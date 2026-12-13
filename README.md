# Agentic AI: A Complete Framework — interactive tracker

**▶ Live page: https://dstaulcu.github.io/pm-agentic-ai-framework/**

A clickable, state-aware version of the "Agentic AI: A Complete Framework" concept. Every component of the framework shows what is **already operating** and which **GitHub issues** are needed to mature it. Built as a **template**: clone it, replace the demo data, and host the single HTML file anywhere.

### What we're playing for
![From Pre-AI to shared context: every plate spinning, nothing dropped](docs/journey.jpg)

*The destination isn't more tooling; it's all the plates (work, family, health, learning, home) staying up because context is shared. In the page, the "What we're playing for" link at the end of the journey strip opens this.*

## Open it (pick one)
**Live: https://dstaulcu.github.io/pm-agentic-ai-framework/** (rebuilt on every push, issue change and nightly by `.github/workflows/pages.yml`).

| How | Steps |
|---|---|
| **Download from Actions** | Actions → latest **build-site** run → download the `site` artifact → open `index.html` (no server needed). |
| **Build locally** | `node scripts/build.mjs`, then open `dist/index.html` by double-click. |
| **Host it** | Copy `dist/index.html` to any static host, file share or GitHub Pages / GHES Pages. It is one self-contained file with no network calls. |
| **Dev mode** | `python -m http.server 8765` and open `http://localhost:8765` (only needed when editing `src/`). |

## What you can do in the page
- **Click a component** (or press Enter on it) → right-hand panel shows its maturity, **Operational expressions** (what we actually run, with links and owners; gaps are called out), and **Linked issues** with open/closed state.
- **Where are we?** The banner under the title computes your journey stage from component maturity (each stage in `data/journey.json` has a `need`: the maturity its components must reach). Click a stage pill to show only its components. **Next best bets** are the biggest gaps that hold up the current stage and have no open work.
- **Gap mode** colors notes by *target minus maturity* (set `target` per component, default 3). The panel shows current vs target, and **+ New issue** opens a pre-labelled GitHub issue for that component.
- **Keyboard first.** `Ctrl K` or `/` jumps to any component or command; arrow keys move between notes (and browse the drawer when it is open); `J`/`K` step through components; `W`/`M` switch view; `C` cycles color (maturity, gap, open work); `0`–`3` pick a ring; `P` toggles **Present mode** (the default: bigger type, fewer controls; press `Esc` or ▶ to get the full toolbar); `R` or the **Reset** button clears every filter and returns to the default view; `?` lists them all. In Gap mode the biggest gaps float to the top of each column. Your view and color mode are remembered.
- **Notes** are glass tiles edged in their ring color (cyan Gen AI, violet AI Agents, magenta Agentic AI) on a dark HUD theme. A small **status stamp** on each note shows *Maturity* (grey = unassessed, orange = prototype, blue = pilot, green = production) or, in *Open work* mode, how many issues are open (grey → orange → red). Red badges count open issues.
- **Wall view** (default) shows the same post-its as a board, one column per ring, with large readable text; **Map** is the concentric-circle diagram. Same colors, status stamps, filters and detail drawer in both.
- **Presenting (tuned for 1024×768 projectors):** the page fits one screen. Click a ring chip to zoom in: the top half, then the bottom half, then back out. Use +/−/Fit, the mouse wheel and drag to pan. Details open in a slide-over drawer (Esc closes it), and the Journey strip is behind the Journey button.
- **Filter** by ring (the **All** chip, or clicking the active chip again, clears it; in Wall view a ring fills the whole board with larger text) (AI & ML, Deep Learning, Gen AI, AI Agents, Agentic AI), by section (Foundation, Creation, Core Systems, …) or search by name; other components dim.
- **Journey strip** (top): the human view — Pre-AI → AI → Marketplaces & plugins → Workflows / Orchestration → Shared context — with chips that jump to related components.
- **Tags are for contributors.** People in an organization tag their emails, Jira issues and Confluence pages with the tag for the effort they are working on, so the work rolls up to a card. Tags are always shown in full, facet included (for example `#technique/goal-decomposition`; a card can also carry `#tool/<name>` for a product it integrates with). The drawer puts them first under the title with a **Copy tags for an email, Jira or Confluence** button (click a tag to filter the board to that tag; ⧉ copies one). Set `"projectTag": "project/<name>"` at the top level of `data/components.json` to append your project tag to what that button copies. Each note can show its tag (**# Tags** or `T`, on by default; your choice is remembered once you toggle it), and the **Glossary** view (`G`) is the lookup: a flat A–Z list of every tag with its card, status and open work, a copy button per row, and a one-line definition per facet. Search and `Ctrl K` match tags with or without the `#`, and an amber **Filter** pill in the banner shows any active filter, even in Present mode.
- **What good looks like.** Hover or keyboard-focus any note, map node or glossary row for a tooltip with its maturity, **Requires** and **Success looks like**, plus the issue that unlocks the next level; the drawer shows the same under *What good looks like*, with a one-line definition of Prototype, Pilot and Production. Each component carries `requires: [...]` and `success: [...]` in `data/components.json` (41 visible components have sample wording; edit it to your own thresholds).
- **Claude Code skills.** The **Skill** pill (in the Resources group, next to Repo) opens a popover with the install commands and links to the plugin in this repo (`plugins/pm-agentic-ai`): `/pm-agentic-ai:tag-my-work` (right tags for an email, Jira issue or Confluence page), `/pm-agentic-ai:find-component` (which card, where it stands, what unlocks the next level) and `/pm-agentic-ai:file-component-issue` (issue with the right `component:`/`maturity:` labels, after a preview). The skills read this repo's data with the GitHub CLI, so they never guess a tag. The pill is driven by the `skill` setting in `data/components.json`; delete the key to hide it. See [plugins/pm-agentic-ai/README.md](plugins/pm-agentic-ai/README.md).
- **Two layouts.** The **room** layout (default on wide screens) is for conference-room projectors: Present mode, three columns, tooltips, Map. The **phone** layout (automatic at 720px wide or less) is touch-first: one column with collapsible ring sections, a compact banner whose stage pills and next bets scroll sideways, controls behind the ☰ menu, the detail drawer as a bottom sheet, and no Map or hover tooltips. Force one with `?layout=phone` or `?layout=room` on the address, or switch with the `L` key, the **Layout** button in the ☰ menu or the `Ctrl K` palette; your choice is remembered.
- **Deep links**: `…/index.html#rag` opens straight to a component, so issues and docs can link into the diagram.
- Footer summarises components, gaps with no operational expression, and total open issues.

## How state gets in
1. **Issues → diagram.** Label any issue `component:<id>` (ids are in `data/components.json`). `.github/workflows/build-site.yml` runs on push, on issue changes and nightly, syncs them to `data/issues.json` and rebuilds the page. Use the **Component work item** issue form to file them.
2. **Maturity is derived from issues.** Label an issue `maturity:1`/`2`/`3` to mean "closing this takes the component to that level". A component's maturity is the highest level among its *closed* such issues, or its `maturity` baseline in `data/components.json` if that is higher. The drawer shows how it got there (**Reached via #N**) and what unlocks the next level (**Next: … blocked on #M**); the **+ New issue** button pre-fills the next `maturity:` label. Close an issue and the board updates on the next sync. **Expressions** and **targets** are still hand-edited in `data/components.json` (`target` 0–3; `expressions: [{name, url, owner, note}]`).
3. **Tags** are hand-edited in `data/components.json` (`tags: ["<facet>/<name>"]`). They follow the `<facet>/<name>` convention of a tag registry's core facets (`technique`, `tool`, `project`, and so on; the allowed facets and their one-line definitions are in `tagFacets`), but this repo does **not** depend on a registry: the Glossary view is the source of truth for the names in use. `node scripts/check-tags.mjs` checks every card has a well-formed tag with a known facet. Add `--registry <url-or-path>` if you want it to also require each tag to exist in a registry's `registry.json`.
4. **Journey stages** and the components they link to are in `data/journey.json`.

## Use as a template
- `node scripts/create-labels.mjs` — creates the 53 `component:<id>` labels plus `maturity:1`–`3`.
- `node scripts/seed-maturity.mjs` — demo helper: tags the seeded issues with `maturity:N` so the board derives its levels from issue state.
- `node scripts/seed-issues.mjs` — creates 61 **demo** issues (labelled `template-example`, 12 closed) so the state tracking has something to show. Delete them with the label filter when you go live, and reset `maturity`/`expressions` in `components.json` (they currently hold demo values; the "(sample)" expressions are placeholders).
- `pages.yml` is github.com-specific; on GitHub Enterprise Server delete it and publish `dist/` your way.
- Works on GitHub Enterprise Server: the workflow uses only `GITHUB_TOKEN` and `gh`; set `runs-on` to your runner and authenticate `gh` to your host.
- `node scripts/check-layout.mjs` sanity-checks node placement.

## Layout
```
index.html, src/        app source (SVG ring diagram, panel, filters)
data/                   components.json, journey.json, issues.json (generated), seed-issues.json
scripts/                build, sync-issues, create-labels, seed-issues, seed-maturity, check-layout, check-tags
.github/                build-site workflow, issue form
plugins/                the Claude Code plugin (skills) and .claude-plugin/marketplace.json makes this repo its own marketplace
docs/                   journey.jpg
```

## Known gaps
A few component boxes straddle ring lines near the inner rings; ring titles can touch nearby boxes (layout tuning in `src/ring-layout.js`).

## Credits
- **Framework infographic** ("Agentic AI: A Complete Framework"): found on Instagram while searching for "agentic ai complete framework"; the original author is not yet identified. This project is a redrawn, interactive interpretation of that framework. If you know the creator, please open an issue or PR so we can credit them properly.
- **"What we're playing for" journey art** (`docs/journey.jpg`): concept art shared with the team; source to be added.

## Hiding rings
Set `"show": false` on a ring in `data/components.json` to drop it from the Wall view, chips and counts (the Map re-fits its geometry to the visible rings, so hiding rings makes the notes larger). The AI & ML and Deep Learning rings are hidden by default because the team is well past that stage; remove the key to show them again.
