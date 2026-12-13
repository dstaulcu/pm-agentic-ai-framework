# Handbook: using the board, for PMs and teams

This is for the people who *use* the board: project managers running a review, team leads deciding what to work on, and contributors tagging their work. For setup and hosting, see the [README](../README.md).

**Contents:** [The five-minute read](#the-five-minute-read) · [Maturity, targets and gaps](#maturity-targets-and-gaps) · [Where "Stage 3 of 5" comes from](#where-stage-3-of-5-comes-from) · [Running a review meeting](#running-a-review-meeting) · [What moves the board](#what-moves-the-board) · [Writing good requirements and success criteria](#writing-good-requirements-and-success-criteria) · [Tags](#tags) · [The survey](#the-survey) · [From demo data to real data](#from-demo-data-to-real-data) · [Questions you will get](#questions-you-will-get) · [Terms](#terms)

---

## The five-minute read

The board is a map of the building blocks of agentic AI, arranged in five rings: **AI & ML** and **Deep Learning** (the foundations), then **Gen AI**, **AI Agents** and **Agentic AI**. Each building block is a **card**. A card tells you three things:

1. **How far along it is** (the colored dot): unassessed, prototype, pilot or production.
2. **What good looks like** (hover or open it): what it requires and what success is.
3. **What is being done about it** (the red badge and the drawer): the GitHub issues that will mature it.

Read the screen top to bottom:

- **Banner.** The gauge, "Stage N of 5", and the **Next best bets**: the cards most worth working on now.
- **Cards.** Click one to open its drawer: tags, maturity against target, what good looks like, the path to the next level, what is actually running, and the issues.
- **Color.** Switch between *Maturity* (where it is), *Gap* (how far from target, biggest first) and *Open work* (how much is in flight).

Three ways to see it: **Wall** (the working view, one column per ring), **Map** (the concentric-circle picture, good for slides) and **Glossary** (every tag in A–Z, for looking things up). Press `?` in the page for keyboard shortcuts, and `Ctrl K` to jump to anything.

## Maturity, targets and gaps

Every card has a maturity from 0 to 3:

| Level | Name | What it means |
|---|---|---|
| 0 | Unassessed | Nobody has looked. Not the same as "bad". |
| 1 | Prototype | Works on a sample, by hand. |
| 2 | Pilot | One team uses it on real work and someone owns it. |
| 3 | Production | The card's success criteria are met and monitored. |

The levels are deliberately about **evidence, not effort**. "We have a plan" is still 0. "It works on my laptop" is 1. A card reaches 2 when a team actually relies on it, and 3 only when its own success criteria are being met and watched.

Each card also has a **target**, the level you want it to reach (default 3). The **gap** is target minus maturity. **Not every card should be 3.** The foundation rings (AI & ML, Deep Learning) are shipped with their target set to their current level: they are things to *understand*, not things to close. Set a lower target for anything you deliberately will not build, so it stops showing up as a gap. A board where everything is a gap tells you nothing.

## Where "Stage 3 of 5" comes from

The journey has five stages, from **Pre-AI** through **AI**, **Marketplaces and plugins** and **Workflows / Orchestration** to **Shared context**. Each stage lists a few cards that characterize it and a **need**: the maturity those cards must reach. Your stage is the first one that is not yet met. The gauge is the average progress toward each stage's need, so it moves smoothly instead of jumping.

**Next best bets** are scored from the gap (bigger is better), whether any open issue already advances the card (no work in flight scores higher), and whether the card holds up the *current* stage (that scores highest). Read them as "where would one more issue help most", not as a plan.

The stages and the cards behind them are in `data/journey.json`. If the stage story does not match how your organization actually works, edit that file: it is the point of the template.

## Running a review meeting

A 30-minute monthly review works well. Use **Present mode** (the default on a wide screen) on a projector.

| Time | Do this | Look at |
|---|---|---|
| 3 min | **Where are we?** | The stage and gauge. Has it moved since last time? Compare with the survey, if you run one. |
| 10 min | **Next best bets** | Open each one. Read the requirements. Ask: who owns this, and is there an issue? If not, file one from the drawer (**+ New issue** fills in the labels). |
| 10 min | **Walk the gaps** | Press `C` to switch to *Gap*. The biggest gaps float to the top of each column. Pick the top three and decide: work, or lower the target. |
| 5 min | **What is stuck?** | Press `C` again for *Open work*. Red means many open issues. Ask what is blocking, not who is slow. |
| 2 min | **Decisions** | Each decision becomes an issue, an edit to a target, or a note on a card. Nothing leaves the room unowned. |

Tips: `R` resets every filter if you get lost. A stage pill in the banner filters the board to that stage's cards. `L` switches between the room layout and the phone layout. After a change, the page may need a hard refresh (`Ctrl+F5`): GitHub Pages caches for ten minutes.

## What moves the board

Some things are **derived** from GitHub and some are **hand-edited**. Knowing which is which settles most arguments.

| What | How it changes | Who |
|---|---|---|
| A card's **maturity** | Derived: the highest `maturity:N` label among its *closed* issues, or the baseline in `data/components.json` if higher. | Anyone who closes an issue |
| **Open work** badges | Derived from open issues labelled `component:<id>`. | Anyone who files one |
| **Stage and gauge** | Derived from maturity and `data/journey.json`. | Follows from the above |
| A card's **target**, **requirements**, **success criteria**, **expressions**, **tags** | Hand-edited in `data/components.json`. | Whoever owns the board: use a pull request |
| **Journey stages** | Hand-edited in `data/journey.json`. | Whoever owns the board |

The rule for **maturity:N**: put the label on the issue whose completion *causes* that level. "Add retention policy for memory" gets `maturity:2` on `memory-governance`. When someone closes it, the card becomes a pilot. This keeps the board honest: **you cannot raise maturity by editing a number, only by finishing work you can point to.** The drawer shows *Reached via #N* so anyone can ask "what is that based on?"

The board rebuilds on every issue change and nightly. The baseline in `components.json` is for what existed before you started tracking.

**Treat edits to `components.json` like code.** A target set lower to make a gap disappear is a decision, not a typo. Use pull requests, and consider a code owner for the data folder.

## Writing good requirements and success criteria

Each card shows **Requires** (what must be true to start or to run it) and **Success looks like** (how you know it works). The wording shipped with the template is a sample. Replace it with your own thresholds. Good ones:

- are **observable**: someone can check them without a meeting. "Hit rate above target on the eval set" beats "good retrieval quality";
- name an **owner or a number** where they can. "An owner for each memory store" beats "clear ownership";
- stay short: two or three of each. If you need ten, the card is really several cards;
- describe **production** (level 3). The ladder for 1 and 2 is the same for every card.

If a requirement is really a different capability, point to that card instead of repeating it.

## Tags

Tags let people connect their own work to the board without opening it. A contributor puts the tag for what they are working on in an email, a Jira issue or a Confluence page, and anyone searching for that tag finds the work. Tags look like `#technique/goal-decomposition`: a **facet** (what kind of thing) then a **name**.

| Facet | Use it for | Example |
|---|---|---|
| `technique` | A capability, named by the capability (what every card on the board is) | `technique/agent-memory` |
| `tool` | A named product or service | `tool/jira` |
| `project` | An initiative (set your own with `projectTag`) | `project/q3-support-agent` |
| `team`, `org`, `person`, `area`, `with`, `objective` | As your organization defines them | `team/platform` |

**How to tag:** open a card, click **Copy tags for an email, Jira or Confluence**, paste. Or use the Claude Code skill `/pm-agentic-ai:tag-my-work` and describe your work in a sentence: it picks the card and never invents a tag. Rule of thumb: one to three techniques, plus the tools you used, plus your project.

The **Glossary** view is the lookup for every tag in use. Do not make up new technique tags: if the board is missing a capability, add a card.

## The survey

The board shows what the *issues* say. The survey asks what *people* say, and shows the two side by side. Disagreement is the interesting part: people rating a capability higher than the issues support usually means the work is real but undocumented, or optimistic; the reverse usually means finished work nobody noticed.

**Three levels, one survey:**

| Who | Effort | Use it to |
|---|---|---|
| **Individual** | About 5 minutes | See what everyday work is like: do people reuse each other's tools, how often does context get lost. |
| **Team** | About 15 minutes, together | Diagnose a team's maturity by area and what blocks it. Do it as a retro: the conversation is the point. |
| **Organization** | No form | A roll-up of everything, grouped by the team tag. Shows the stage people think you are at, the most common dependencies, and what blocks progress. |

It asks ten statements (mapped to the five journey stages), one maturity question per area, what blocks progress most, and **dependencies in both directions**: what you rely on others for, and what others rely on you for. Dependencies are entered as tags and team names (`technique/agent-memory`, `team/security`), so the same tags that connect work to cards connect teams to each other.

**Reading the results:**

- A **stage** is "reached" when its statements average 3.5 out of 5.
- **Said vs. board** bars flag areas where the two differ by 0.75 or more. Treat a flag as a question: "what is the evidence?"
- **Most common dependencies** is your list of shared services and bottleneck teams. If one team shows up in every response, that team is a platform whether or not it knows.
- Numbers appear only where **at least three people** stand behind them, and the page publishes only aggregates.

**Run it** once a quarter, or before a planning cycle, and compare rounds.

**Before you switch it on, read this:** responses are issues, so they are visible to everyone who can read the repository, and the author is shown. Use a private repository (or one whose readers are exactly the people you are surveying) and ask people to keep answers free of confidential detail. GitLab can make the issues confidential; GitHub cannot. The survey is **off** in the template and the page shows clearly marked **demo data**. To turn it on, follow [`survey/README.md`](../survey/README.md).

## From demo data to real data

The template ships with demo values so every screen has something to show. To go live:

1. **Delete the demo issues.** All carry the label `template-example`; filter on it and close or delete them.
2. **Reset the baselines.** In `data/components.json`, set each card's `maturity` to what is true today (0 if unassessed) and `target` to what you actually want.
3. **Replace the sample text.** The "(sample)" **expressions** (what is actually running, with an owner and a link) and the sample **requirements and success criteria** are placeholders.
4. **Set `projectTag`** so "Copy tags" appends your project.
5. **Review `data/journey.json`** so the stages and their cards reflect your organization.
6. **Replace the demo survey** (see above) or leave it off.
7. **Change the credits** if you reuse the page.

Then close issues with a `maturity:N` label as work completes, and the board takes care of itself.

## Questions you will get

**"The board did not change after I closed the issue."** The page rebuilds on issue changes and nightly, then GitHub Pages caches for ten minutes. Wait a few minutes and hard-refresh (`Ctrl+F5`). Check the issue has a `component:<id>` label *and* a `maturity:N` label.

**"Why is that card still at 1 when we finished it?"** Maturity moves only when an issue with a higher `maturity:N` label is *closed*. Either the issue was not labelled, or the work was done without one. File the issue, label it, close it, and say in the description what was done.

**"Why are AI & ML and Deep Learning folded on the projector?"** On smaller screens the two foundation rings fold into a header rail so the text of the other three can stay readable. Click the rail to open it.

**"Who can see this?"** Anyone who can open the published page, which is not always the same group as the repository's readers. Check both before putting anything sensitive in a card, and never in the survey.

**"Does this work with GitLab?"** Only in part, and none of it is tested on GitLab. The survey ships GitLab issue templates, and the page builds GitLab-style links when its issue data carries GitLab URLs. But the board's own **issue sync** uses the GitHub CLI and has not been written for GitLab, so there the board's maturity would have to be hand-edited or fed from your own export of issues.

**"Can a card be added or renamed?"** Yes: add or edit it in `data/components.json`. Never rename an `id`, because issue labels, links and the journey all refer to it. Change the `label` instead, and run `node scripts/create-labels.mjs` for a new card.

## Terms

- **Card**: one building block (a note in Wall, a node in Map).
- **Ring**: one of five groups, from foundations outward to Agentic AI.
- **Maturity**: 0 to 3, derived from closed issues.
- **Target / gap**: the level you want, and the distance to it.
- **Expression**: something actually running that realizes a card, with an owner and a link.
- **Stage**: one of five steps in the journey; your stage is the first not yet met.
- **Next best bet**: a card worth working on next.
- **Tag**: `#facet/name` that ties a piece of work to a card.
- **Drawer**: the panel that opens when you select a card.
