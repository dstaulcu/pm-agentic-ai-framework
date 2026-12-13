---
name: find-component
description: Finds which Agentic AI framework card a piece of work belongs to and shows where it stands: maturity against target, what must be in place (requirements), what success looks like, the open issue that unlocks the next level, and the issues already filed. Use when the user asks which component something is, what the status of a capability is, what work is open for it, or what "done" means for it.
when_to_use: The user asks "where does X fit", "what is the status of Y", "what is blocking Z", "what does good look like for W", or wants to link work to an existing issue instead of filing a new one.
argument-hint: "[a capability, a piece of work, or a component id]"
---

# Find a component

What the user asked about: $ARGUMENTS

1. Run `node "${CLAUDE_PLUGIN_ROOT}/scripts/catalog.mjs"` to list the cards. If it fails, report the message and stop (usually `gh` is not signed in to the repo's host).
2. Pick the best match, or at most three if it is ambiguous. If the user gave an id, use it.
3. For the chosen card run `node "${CLAUDE_PLUGIN_ROOT}/scripts/catalog.mjs" --full <id>`.
4. Answer briefly, in this order:
   - **Where it stands:** maturity and target in words, and the gap.
   - **Next unlock:** the open issue (number, title, link) that takes it to the next level, or say that none is labelled for the next level, which means nothing is moving it forward.
   - **What good looks like:** the requirements and success criteria, as given. Do not paraphrase them into promises.
   - **Existing issues:** the list, so the user links to one rather than filing a duplicate.
   - **The tag:** the card's `#technique/` tag, for anyone writing about this work.
5. Offer `/pm-agentic-ai:file-component-issue` if no existing issue fits, and `/pm-agentic-ai:tag-my-work` if they are about to write something up.

State only what the catalog printed. If a card has no requirements or success criteria yet, say so; do not invent them.
