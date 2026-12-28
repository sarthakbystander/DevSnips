# Decision models: the AI MCP

`devsnips-mcp` is a read-only UI-library server first. On top of that it carries a
**decision-model layer**: small, named plugins that turn a brief or a release state
into a structured decision. It is free on both paths:

- **Local (default):** [Ollama](https://ollama.com) speaks the System One API. Pull
  the `nimble` model once and decisions run on your machine in roughly 100ms with no
  account, key, or network call.
- **Cloud:** point the same client at any System One compatible endpoint.
- **Offline:** when no model is reachable, or `useModel: false`, each plugin answers
  with its deterministic heuristic engine and marks the response with `fallback`.

The layer adds no third-party dependency: the client uses the Python standard library
over stdio, like the rest of the server.

## Quick start (free local)

```bash
pip install devsnips-mcp        # or install from the repository
ollama pull nimble              # Bespoke Labs' 9B model, Apache 2.0
```

The default settings already target local Ollama:

| Setting | Default |
| --- | --- |
| `DEVSNIPS_DECISION_BASE_URL` (or `TYPESAFE_BASE_URL`) | `http://localhost:11434` |
| `DEVSNIPS_DECISION_API_KEY` (or `TYPESAFE_API_KEY`) | `ollama` for localhost |
| `DEVSNIPS_DECISION_MODEL` (or `TYPESAFE_DEFAULT_MODEL`) | `nimble` |
| `DEVSNIPS_DECISION_TIMEOUT` | `12` seconds |

In an MCP client config, add the env block explicitly so the intent is visible:

```json
{
  "mcpServers": {
    "devsnips": {
      "command": "devsnips-mcp",
      "env": {
        "TYPESAFE_BASE_URL": "http://localhost:11434",
        "TYPESAFE_API_KEY": "ollama",
        "TYPESAFE_DEFAULT_MODEL": "nimble"
      }
    }
  }
}
```

Set `DEVSNIPS_DECISION_BASE_URL=off` to disable the model path entirely and always use
the heuristic engine.

## Tools

### `list_decision_plugins`

Lists every registered plugin, the typed question primitives (`choice`, `noul`,
`score`), the active engine configuration (`configured`, `base_url`, `model`), and any
plugin load errors. Call it before `decide` when you do not know which plugin fits.

### `decide`

Runs one plugin over a state string and returns stable JSON:

```json
{
  "plugin": "ui-direction",
  "engine": "systemone",
  "model": "nimble",
  "answers": { "direction": "bold", "density": "airy", "motion": true },
  "result": {
    "direction": "bold",
    "density": "airy",
    "motion": true,
    "summary": "Go bold at airy density with noticeable, purposeful motion.",
    "next_skills": ["devsnips-taste", "devsnips-polish", "devsnips-motion"]
  }
}
```

Arguments:

- `plugin` (required): a plugin name.
- `state` (required): plain-text brief or release state, up to 8,000 characters.
- `context` (optional object): plugin-specific context. `component-choice` requires
  `candidates` (a list of resource ids/names, max 12, or a comma-separated string).
- `useModel` (default `true`): set `false` to force the deterministic heuristic.

When the model is unavailable the payload keeps the same shape, sets
`engine: "heuristic"` and includes `fallback: { code, reason, hint }` so nothing fails
just because Ollama is not running.

### `list_skills`

Returns the DevSnips skill catalog: `name`, `title`, `category`, `summary`,
`keywords`, `triggers`, `path`, and a one-line `install`. Optional filters:
`category` (`core | design | quality | workflow`) and `query`. Every skill works
without AI; `skill-router` uses the same catalog to recommend which one to load.

## Built-in plugins

| Plugin | Asks | Returns | Pairs with |
| --- | --- | --- | --- |
| `ui-direction` | visual direction, density, whether motion should be noticeable | direction, density, motion, summary, next skills | `devsnips-taste`, `devsnips-motion`, `devsnips-polish` |
| `skill-router` | primary skill, supporting skill, whether MCP tools help | skills to load, MCP hint, summary | all skills |
| `ship-gate` | release verdict, residual risk, whether critical checks passed | `ship` / `fix_first` / `block`, risk, readiness, next skills | `devsnips-ship`, `devsnips-audit` |
| `component-choice` | winning candidate, integration approach, fit | pick, approach, fit, summary | `devsnips`, `devsnips-polish`, `devsnips-audit` |

Example prompts to pair with the tools:

- "Run `decide` with `ui-direction` on this brief: a playful, colorful onboarding
  flow for a budgeting app for teens."
- "Use `skill-router` to decide which DevSnips skill should lead this request, then
  load it."
- "Run `ship-gate` on this release state: tests failing in checkout, keyboard focus
  not verified."
- "Use `component-choice` with candidates `Tables/pricing-table, Cards/pricing-card`
  for a SaaS pricing page."

## Writing a plugin

A plugin is any object with:

- `name` (2-40 lowercase letters/digits/hyphens), `title`, `description`
- optional `use_cases` and `skills`
- `build_questions(state, context)` returning `DecisionQuestion` values
- `heuristic(state, context)` returning deterministic answers
- `interpret(answers, state, context)` returning the final `result` dict

```python
from devsnips_mcp.decision.types import DecisionQuestion


class VoicePlugin:
    name = "tone-check"
    title = "Tone check"
    description = "Picks a copy tone and checks whether the headline is specific."

    def build_questions(self, state, context):
        return [
            DecisionQuestion("tone", "choice", "Which tone fits?",
                             ("plain", "confident", "playful")),
            DecisionQuestion("specific", "noul", "Does the headline name a concrete outcome?"),
        ]

    def heuristic(self, state, context):
        return {"tone": "plain", "specific": "as of" in state.lower()}

    def interpret(self, answers, state, context):
        return {"tone": answers["tone"], "specific": bool(answers["specific"]),
                "summary": f"Use a {answers['tone']} tone."}


PLUGIN = VoicePlugin()
```

Register it in either of two ways:

1. **Directory:** save the file as `tone_check.py` in a folder and set
   `DEVSNIPS_MCP_PLUGINS=/absolute/path/to/folder`. Modules may export `PLUGIN`,
   `PLUGINS` (list), or a zero-arg `create_plugin()`.
2. **Entry point:** publish a package with an entry point in the group
   `devsnips_mcp.decision_plugins` that resolves to the instance, class, or factory.

A broken plugin file is reported in `list_decision_plugins.plugin_loading.load_errors`
and never prevents the server or other plugins from starting. Built-in plugin names
are reserved in practice: registering the same name replaces the built-in for that
session, which is useful for testing but not recommended in shared configs.

## Engine behavior and privacy

- **Model path:** one `POST {base_url}/v1/systemone` with `{model, state, questions}`.
  The request carries only what `decide` was given (the state string and question
  text); nothing is read from the library or filesystem for it.
- **Response parsing:** answers are read from flat maps, `answers`/`results`/`choices`/
  `data` envelopes, or list items keyed by `name`/`id`/`question`. An unrecognizable
  response raises `decision_failed`, which the `decide` tool converts into the
  heuristic fallback with a reason.
- **Heuristics:** deterministic keyword rules, no randomness, no network. They are
  intentionally predictable rather than smart, so tests and offline environments get
  stable answers.
- **Read-only:** the decision layer never writes to the library, registry, or disk.
- **Free:** local Ollama needs no key or account; cloud is your own endpoint.

## Errors

Stable codes added by the decision layer:

| Code | Meaning |
| --- | --- |
| `decision_unavailable` | Endpoint disabled, unreachable, or no client configured (falls back in `decide`) |
| `decision_failed` | Endpoint answered with an HTTP error or unusable payload (falls back in `decide`) |
| `plugin_not_found` | Unknown plugin name; details list `available` plugins |
| `plugin_invalid` | Plugin module missing attributes or using an invalid name/question |

Validation failures still use `invalid_argument` (empty or oversized state, missing
`context.candidates`, invalid skill category).
