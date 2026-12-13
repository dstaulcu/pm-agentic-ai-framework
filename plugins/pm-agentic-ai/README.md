# pm-agentic-ai (Claude Code plugin)

Skills for contributing to the Agentic AI framework board. They read the board's data (`data/components.json`, `data/issues.json`) with the GitHub CLI, so they never guess a tag or a maturity.

| Skill | Use it to |
| --- | --- |
| `/pm-agentic-ai:tag-my-work` | Get the right `#technique/…` and `#tool/…` tags for an email, Jira issue or Confluence page, and a draft with them in place. |
| `/pm-agentic-ai:find-component` | Find which card some work belongs to; see maturity vs target, requirements, success criteria, and the open issue that unlocks the next level. |
| `/pm-agentic-ai:file-component-issue` | File an issue with `component:<id>` and `maturity:<n>` labels, after a preview and your yes. |

## Install
```
/plugin marketplace add <owner/repo>        # or the full https URL on GitHub Enterprise Server
/plugin install pm-agentic-ai@pm-agentic-ai-tools
```
You need the [GitHub CLI](https://cli.github.com/) signed in to the host (`gh auth login`). On install, set **Framework repo** if your copy of the template lives somewhere other than the default in `.claude-plugin/plugin.json`.

## Maintaining
The skills hold no component data: they read it from the repo. When you add or rename a card, nothing here changes. Treat edits to `skills/*/SKILL.md` like code (they are instructions that run in contributors' sessions) and review them in pull requests.
