---
name: devsnips-decide
description: "Use when a UI or release decision needs to be explicit and repeatable: choosing a direction among options, routing work to the right skill, picking between candidate resources, or deciding ship vs fix-first vs block. Uses free decision models (local Ollama System One, cloud, or deterministic offline heuristics) and works without AI using a weighted decision sheet. Trigger for 'help me decide', 'run a decision model', 'which approach', 'pick the best option', 'compare options', or 'is this ready to ship'."
license: MIT
metadata:
  author: sarthakbystander
  version: 1.0.0
  category: workflow
  repository: sarthakbystander/DevSnips
  repository_url: https://github.com/sarthakbystander/DevSnips
---

# DevSnips Decide

Opinions are cheap; a decision is a state with a reason. This skill turns a choice
into a structured brief, asks typed questions (`choice`, `noul`, `score`), records the
answers with the engine that produced them, and hands off to the skill that executes.
It works in three modes, all free:

1. **Local decision model** via Ollama (`nimble`) through the DevSnips MCP `decide` tool.
2. **Cloud decision model** through any System One compatible endpoint.
3. **No AI / offline:** a deterministic heuristic or a manual weighted decision sheet.

## When to use

- You have 2+ plausible options and cannot justify one with evidence.
- A skill should be chosen before acting: taste, motion, audit, polish, ship, or the
  core `devsnips` workflow.
- You need a release verdict with a risk level: `ship`, `fix_first`, or `block`.
- You must choose among candidate components/sections from the library.

Do not use it for facts. Inventory, file content, and test results come from the
registry, filesystem, and actual runs, never from a decision model.

## Question types

| Type | Meaning | Example |
| --- | --- | --- |
| `choice` | Pick exactly one label from a fixed list | direction: minimal / editorial / bold / playful / technical / luxury |
| `noul` | Yes or no | Should motion be noticeable? |
| `score` | Graded judgement, 0 to 1 | How well does candidate A fit the brief? |

Questions are named. Answers come back keyed by those names, then the plugin
interprets them into a stable result with `summary` and `next_skills`.

## Running with the MCP (recommended)

One-time free local setup:

```bash
ollama pull nimble
# defaults already target http://localhost:11434 with key "ollama", model "nimble"
```

Or point at a cloud System One compatible endpoint with `DEVSNIPS_DECISION_BASE_URL`,
`DEVSNIPS_DECISION_API_KEY`, and `DEVSNIPS_DECISION_MODEL`. Set
`DEVSNIPS_DECISION_BASE_URL=off` to force heuristics.

Tools:

- `list_decision_plugins` - see plugins, engine status, and question types.
- `decide` - run one plugin over `state` (brief/release state) and optional `context`.
- `list_skills` - see the skills that results can route to.

Built-in plugins:

| Plugin | Use it for | Returns |
| --- | --- | --- |
| `ui-direction` | Art direction before design | `direction`, `density`, `motion`, `next_skills` |
| `skill-router` | Choosing which skill leads | `primary_skill`, `supporting_skill`, `needs_mcp`, `skills` |
| `ship-gate` | Release readiness | `action`, `risk`, `ready`, `next_skills` |
| `component-choice` | Picking among candidates (`context.candidates`) | `pick`, `approach`, `fits` |

Every `decide` response includes `engine` (`systemone` or `heuristic`). If the model
was unreachable, `fallback` names the code, reason, and hint; heuristics are
deterministic and safe to use in CI. Set `useModel: false` to skip the network entirely.

## Writing a good decision brief

A decision is only as good as its state. Include:

- **Goal:** what outcome the decision serves.
- **Constraints:** stack, brand, accessibility, deadline, content volume.
- **Options:** explicit names for `component-choice`; otherwise what is on the table.
- **Known evidence:** test results, user feedback, analytics, hard requirements.
- **What is unknown:** mark it so the decision stays provisional.

Avoid leading the state ("obviously choose the flashy one"). State facts, not the
answer you want.

Example:

```json
{
  "plugin": "ship-gate",
  "state": "Release candidate for pricing page. Build passes, keyboard audit verified. Mobile 320px overflow still unverified. No blocking security issues.",
  "context": {}
}
```

## Manual fallback (no AI, no MCP)

Use this weighted sheet when you cannot or should not use a model. It is the same
structure the heuristics follow, made explicit.

1. **Frame the options:** 2-5 concrete choices. Reject "do nothing" as an option
   unless it is genuinely on the table.
2. **List criteria:** 3-5, weighted to total 100. Example for direction:
   brief fit 35, audience trust 20, accessibility 20, build cost 15, distinctiveness 10.
3. **Score each option per criterion from 1 to 5.** Multiply by weight, sum.
4. **Check hard constraints separately.** An option that fails a hard constraint
   (contrast, keyboard access, budget, deadline) is eliminated regardless of score.
5. **Decide and record:** chosen option, total scores, the strongest counter-argument,
   what would change the decision, and the review date.

Template:

```md
Decision: <one line>
Options: A, B, C
| Criterion | Weight | A | B | C |
| --- | --- | --- | --- | --- |
| ... | ... | ... | ... | ... |
Hard constraints: ...
Chosen: ... because ...
Counter-argument: ...
Revisit if: ...
```

## Rules

- Never use a decision model to invent library inventory or file contents.
- Never claim `engine: systemone` unless the response actually came from the model;
  check the `engine` field and report `fallback` honestly.
- One decision per call. Split compound questions.
- A `block` or `fix_first` verdict is not a failure; it is the gate working.
- Record the decision next to the work (PR description, issue, or a `docs/decisions/`
  note) so the next person sees why.

## Output format

Report: plugin used, engine used (and fallback if any), the state in one sentence, the
answers, the interpreted result, the next skill(s) to load, and what remains unknown.
