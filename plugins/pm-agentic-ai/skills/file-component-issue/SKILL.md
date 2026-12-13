---
name: file-component-issue
description: Files a GitHub issue for the Agentic AI framework board with the right labels (component:<id> and the maturity:<n> level it unlocks), after showing the user exactly what will be created and getting a yes. Use when the user wants to raise work against a component.
argument-hint: "[what the work is]"
disable-model-invocation: true
---

# File a component issue

The board links issues to cards by the label `component:<id>` and decides a card's maturity from `maturity:<n>` labels: closing an issue labelled `maturity:2` takes its card to Pilot. Getting those labels right is the point of this skill. What the user wants to file: $ARGUMENTS

1. Run `node "${CLAUDE_PLUGIN_ROOT}/scripts/catalog.mjs"` to list cards. If it fails, report the message and stop. Choose the card; if two fit, ask which.
2. Run `node "${CLAUDE_PLUGIN_ROOT}/scripts/catalog.mjs" --full <id>`. Note the card's current maturity, its `next level label` and its existing issues. If an open issue already covers the work, show it and ask whether to comment there instead.
3. Decide the maturity label: the level this issue unlocks when closed, normally the next level up (the `next level label` line). Use a higher one only if the user says the work jumps levels. A card already in production takes no `maturity:` label.
4. Draft the issue from the user's own words and the card's data:
   - **Title:** short and specific, in the imperative.
   - **Body:** a summary in the user's words; a line naming the card and its tag; **Acceptance** bullets drawn from the card's success criteria that apply at that level (mark them "suggested" and keep them verbatim); no invented owners, dates or numbers.
   - **Labels:** `component:<id>` and `maturity:<n>`.
5. Show the title, labels and body, and ask for an explicit yes. The issue is visible to everyone who can see the repo, so include no secrets, personal data or customer names. Create nothing until the user agrees.
6. On yes, create it with the repo the catalog printed on its `# repo:` line: `gh issue create -R <repo> --title "<title>" --body "<body>" --label "component:<id>" --label "maturity:<n>"` (add `--hostname <host>` through `GH_HOST` for GitHub Enterprise Server). Do not assign anyone unless asked.
7. Report the issue URL. Say the board picks it up on its next sync (nightly, or on issue events). If `gh` says a label does not exist, report that and tell them a maintainer needs to run `node scripts/create-labels.mjs` in the framework repo; do not create labels yourself.
