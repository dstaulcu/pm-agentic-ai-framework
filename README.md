# pm-agentic-ai-framework

Interactive version of the team's "Agentic AI: A Complete Framework" whiteboard (`docs/whiteboard.jpg`),
plus a "Journey" strip for the human-side view (Pre-AI → AI → Marketplaces/plugins → Workflows → Shared context).

## Run
```
python -m http.server 8765   # then open http://localhost:8765
```
No build step.

## Update
- `data/components.json` — the 53 whiteboard components. Edit `maturity` (0–3), `description`, and `expressions` (`{name, url, owner, note}`) for operational examples.
- `data/journey.json` — journey stages; add team-spotted `examples`.
- GitHub issues: label them `component:<id>` (ids in components.json), then `node scripts/sync-issues.mjs` (needs `gh` + a GitHub remote) writes `data/issues.json`. `--fixture` loads fake sample issues for demo.
- `node scripts/check-layout.mjs` sanity-checks node placement.

## Status
First increment. Not yet visually verified in a browser (extension was unavailable). Pending: GitHub remote, Actions sync/Pages, issue template.
