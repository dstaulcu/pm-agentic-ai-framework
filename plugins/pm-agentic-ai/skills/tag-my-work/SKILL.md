---
name: tag-my-work
description: Works out the right project tags (for example #technique/goal-decomposition #tool/jira) for an email, Jira issue, Confluence page or note about Agentic AI framework work, and can draft the text with the tags in place so the work rolls up to the board. Use when the user wants to tag or label communication about this work, asks which tag to use, or is drafting a status update about it.
when_to_use: The user is writing or posting something about agentic AI work (an email, Jira issue or comment, Confluence page, chat message) and wants it tagged; or asks "what tag is X", "how do I tag this", or "which component is this".
argument-hint: "[what you are working on, or paste the draft]"
---

# Tag my work

The board maps every agentic AI capability to a card. Each card has one `#technique/<name>` tag. People put that tag in the emails, Jira issues and Confluence pages about their work, so the work rolls up to the card. Your job is to pick the right tags and never to invent one. What the user said: $ARGUMENTS

## 1. Read the board
Run `node "${CLAUDE_PLUGIN_ROOT}/scripts/catalog.mjs"`. It prints one line per card: id, tag, label, ring, maturity, next unlock, plus the allowed facets and the project tag if one is set. If it fails (usually `gh` is not signed in to the repo's host), say what it reported and stop; do not guess tags from memory.

## 2. Match the work to cards
- Choose the 1 to 3 cards the work is most directly about. Prefer the most specific card over a general one (Tool Orchestration over Tool Use, if the work is about routing between tools).
- For each, give one short reason in the user's own terms.
- If two cards fit equally, show both and let the user choose. If nothing fits, say so, show the two closest cards, and tell them a maintainer can add a card. Do not make up a `#technique/` tag.

## 3. Build the tag line
- **Technique tags:** the tag exactly as the catalog prints it, with the `#` and the `technique/` prefix.
- **Tool tags:** for each named product or service the work integrates with (Jira, Confluence, GitHub and so on), add `#tool/<name>`, lowercase and hyphenated, but only if `tool` is among the catalog's facets. Say these are not on the board's cards; they follow the same `<facet>/<name>` convention.
- **Project tag:** add it only if the catalog shows a `projectTag`.
- Never add a tag from any other facet unless the user supplies it. Never put people, customer names or other personal details in a tag.

## 4. Answer
1. One copy-paste line of tags.
2. A short list: each tag and why.
3. If the user pasted a draft or asked for one, return the text with the tags placed for the medium: **email** on the last line; **Jira** on the first line of the description or comment (use a label only if their Jira accepts `/` and `#`); **Confluence** at the bottom of the page, and as a page label if their site allows it. Keep the user's wording. Do not add facts, numbers, names or commitments they did not give you.
4. If the user is really asking where the work stands, point them to `/pm-agentic-ai:find-component`.
