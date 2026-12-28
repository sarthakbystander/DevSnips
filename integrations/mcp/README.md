# devsnips-mcp

A lightweight, read-only [MCP](https://modelcontextprotocol.io) server that exposes
[DevSnips](https://github.com/sarthakbystander/DevSnips) — the source-first UI library for
marketing sites — to AI coding agents. Use it to find landing-page sections, product-page
templates, pricing blocks, and the components those pages use.

## Connect online

Add **DevSnips** as a Streamable HTTP server at `https://mcp.devsnips.site/mcp`.
No Python installation, DevSnips account or API key is needed.
Try asking your agent to find a Tailwind pricing section and read its `code.html`.

The [remote Worker](worker/README.md) provides `plan_page`, `extract_design_system`,
`review_ui`, `search_resources`, `get_resource`,
`get_resource_file`, `list_facets`, `list_skills` and `get_skill` from a deployed
snapshot. Use the local server below for decision plugins and offline workflows.

## Local Python server

Python 0.2.0 includes all nine remote tools plus two decision tools. It reads
`snippets-index.json` and runs over stdio with the MCP SDK. CSS parsing and color
analysis run locally using tinycss2 and ColorAide.

```
AI coding agent → devsnips-mcp → snippets-index.json → library/<path>/<file>
```

### Local tools

| Tool | Purpose |
| --- | --- |
| `plan_page` | Choose ordered sections, source files and install commands for a single stack |
| `extract_design_system` | Find CSS variables, theme overrides, repeated values and reuse suggestions |
| `review_ui` | Check supplied HTML, CSS, color pairs and measured overflow |
| `get_skill` | Read the full guide for a name from `list_skills` offline |
| `search_resources` | Deterministic keyword/filter search over the whole library |
| `get_resource` | Metadata, README, template AGENTS.md and file manifest for one resource |
| `get_resource_file` | One allowlisted source/doc file from a resource |
| `list_facets` | Current inventory: technologies, types, categories, families (with counts) |
| `list_decision_plugins` | Structured decision plugins + active decision engine (free local/cloud) |
| `decide` | Run a decision plugin: choice/noul/score questions, interpreted verdict, offline fallback |
| `list_skills` | The DevSnips skill catalog with install commands, triggers and use cases |

Everything is read-only. Nothing writes outside the cache directory.

## The AI MCP: decision models, free local or cloud

The same server also carries a small decision-model layer. It asks typed questions
(`choice`, `noul`, `score`) through the
[System One API](https://github.com/typesafe-ai) (`/v1/systemone`) and is free either
way: run it locally with Ollama or point it at any compatible cloud endpoint. With no
model reachable, every plugin falls back to a deterministic heuristic and says so.

```bash
# Free local path (about 100ms per decision)
ollama pull nimble
export TYPESAFE_BASE_URL=http://localhost:11434
export TYPESAFE_API_KEY=ollama
export TYPESAFE_DEFAULT_MODEL=nimble

# Or any System One compatible cloud endpoint
export DEVSNIPS_DECISION_BASE_URL=https://your-endpoint
export DEVSNIPS_DECISION_API_KEY=...
export DEVSNIPS_DECISION_MODEL=...
```

Built-in plugins: `ui-direction` (visual direction, density, motion),
`skill-router` (which DevSnips skill should lead), `ship-gate` (ship / fix first /
block), and `component-choice` (pick and integrate between candidates). Add your own
through the `devsnips_mcp.decision_plugins` entry point group or a `*.py` folder in
`DEVSNIPS_MCP_PLUGINS`. Full guide:
[docs/mcp/decision-models.md](../../docs/mcp/decision-models.md).

## Install

Requires Python 3.10+.

### Option 1 — from PyPI (published releases)

```bash
python -m pip install --upgrade devsnips-mcp
```

### Option 2 — directly from the DevSnips repository

Use this command to try development changes. For the released 0.2.0 package, use [PyPI](https://pypi.org/project/devsnips-mcp/0.2.0/). See the [MCP guide](../../docs/mcp/overview.md) for client setup, offline configuration and troubleshooting.

```bash
pip install --upgrade "devsnips-mcp @ git+https://github.com/sarthakbystander/DevSnips.git#subdirectory=integrations/mcp"
```

Run the server directly:

```bash
devsnips-mcp                # console script
python -m devsnips_mcp      # module form
```

## Connect from an MCP client

Clients that support stdio MCP servers launch the server as a subprocess. Configure the
command (and any `env` overrides) in the client's MCP configuration.

### Claude Desktop (`claude_desktop_config.json`)

```json
{
  "mcpServers": {
    "devsnips": {
      "command": "devsnips-mcp",
      "args": []
    }
  }
}
```

### Cursor and Windsurf

```json
{
  "mcpServers": {
    "devsnips": {
      "command": "devsnips-mcp",
      "args": []
    }
  }
}
```

Most clients accept the same shape; the two things that vary per client are the config
file location and whether `env` is honored.

## Configuration

All settings are optional environment variables — no CLI flags. A client injects them
through its `env` block.

| Variable | Default | Purpose |
| --- | --- | --- |
| `DEVSNIPS_MCP_SOURCE` | `auto` | `auto` \| `github` \| `local` \| `http` |
| `DEVSNIPS_MCP_REF` | `main` | git ref for the remote registry |
| `DEVSNIPS_MCP_BASE_URL` | `https://raw.githubusercontent.com/sarthakbystander/DevSnips` | remote base |
| `DEVSNIPS_MCP_LOCAL_ROOT` | — | path to a DevSnips checkout (enables `local`) |
| `DEVSNIPS_MCP_CACHE_DIR` | platform cache dir | cache directory |
| `DEVSNIPS_MCP_INDEX_TTL` | `86400` | registry cache TTL (s) |
| `DEVSNIPS_MCP_FILE_TTL` | `604800` | file cache TTL (s) |
| `DEVSNIPS_MCP_TIMEOUT` | `30` | network timeout (s) |
| `DEVSNIPS_MCP_MAX_FILE_BYTES` | `524288` | per-file retrieval cap |
| `DEVSNIPS_MCP_MAX_RESPONSE_BYTES` | `1048576` | per-tool-response cap |
| `DEVSNIPS_MCP_MAX_CACHE_BYTES` | `209715200` | total cache cap |
| `DEVSNIPS_MCP_LOG_LEVEL` | `WARNING` | logging level (goes to stderr) |

`DEVSNIPS_MCP_SOURCE=local` reads a local DevSnips checkout (fastest, fully offline, and
can enumerate the complete file tree of a template, which the remote provider cannot).
`auto` prefers a local checkout when one is detected, else falls back to GitHub raw. `http`
is reserved for a future DevSnips registry API.

### Example (`local` mode)

```json
{
  "mcpServers": {
    "devsnips": {
      "command": "devsnips-mcp",
      "args": [],
      "env": {
        "DEVSNIPS_MCP_SOURCE": "local",
        "DEVSNIPS_MCP_LOCAL_ROOT": "/path/to/DevSnips"
      }
    }
  }
}
```

## Tool usage

### Plan and review a page

1. Call `extract_design_system(css=":root { --surface: white } .dark { --surface: #111 }")`.
   Pass the returned `designTokens` names into the planner.
2. Call `plan_page(brief="Portfolio with a gallery", technology="React", exclude=["navbar"], designTokens=["--surface"])`.
   Set `sections` to request a specific order. Check for missing roles and pass each
   matched `source` to `get_resource_file`.
3. Read `get_skill(name="match-reference")` for a guide to comparing the implementation.
4. Call `review_ui` with rendered HTML, CSS, `contrastPairs` or browser `measurements`.
   For example, pass `[{"target":"main","viewport":320,"clientWidth":320,"scrollWidth":405}]`
   as `measurements`. Repeat at 375 and 768 px. The tool checks the evidence you
   supply without running scripts or opening a browser.

The local server keeps CSS and HTML analysis on your machine. Registry tools
report the data source in `registry`. If the default GitHub registry and its cache
are unavailable in `auto` mode, `plan_page` can use the index bundled with the
package. It flags that data as `source: snapshot` and `stale: true`. The package
includes skill guides and metadata. To read source code offline, use a local
checkout or a populated file cache. Set `DEVSNIPS_DECISION_BASE_URL=off` to
disable model requests from the separate decision tools.

### search_resources

```text
search_resources(
  query?, technology?, type?, category?, family?, tags?, tagsMode?, styles?,
  features?, installableOnly?, limit?, offset?)
```

```text
search_resources(query="responsive SaaS pricing section", technology="React")
search_resources(query="dark dashboard sidebar", type="component")
search_resources(technology="Tailwind CSS", type="section", family="Pricing")
```

Returns ranked items with `id`, `name`, `type`, `tech`, `category`, `family`, `path`,
`description`, `tags`, `features`, `styles`, `files`, `install`, `score`, `matched_fields`.

### get_resource

```text
get_resource(id, include?, maxBytes?)
```

Returns the canonical metadata plus README (and AGENTS.md for templates), and the file
manifest — without pulling source code into context.

### get_resource_file

```text
get_resource_file(id, file, maxBytes?, truncate?)
```

Fetch one file listed in the resource's manifest (plus README.md/AGENTS.md/metadata.json).
`preview.html` is retrievable only by explicit request.

### list_facets

```text
list_facets(facet?, technology?, includeVariants?)
```

Inventory with live counts — always read from the current registry, never hardcoded.

## Examples for agent prompts

```
"Find a responsive SaaS pricing section for React."
"Find a dark dashboard sidebar."
"Find a minimal hero section using Tailwind."
"List all template families."
```

For a template, prefer `get_resource(id)` to read its AGENTS.md before adapting it, and
fetch multi-page templates page by page with `get_resource_file`, or install the whole
template with the CLI command in its `install` field.

## Security model

- **Read-only** — no write tools; nothing writes outside the cache dir.
- **Path safelisting** — ids and filenames must match strict patterns, and every file is
  checked against the registry manifest allowlist. Arbitrary paths (`..`, absolute paths,
  backslashes, URL-encoded separators) are rejected before any fetch.
- **No arbitrary URLs** — tools never accept URLs; the provider is configured server-side.
- **Remote hardening** — HTML error pages are never treated as content; redirects are
  limited to same-host HTTPS.
- **Oversized responses** — per-file and per-response byte caps with explicit truncation.

## Registry parity

Derived `id` and `install` values mirror the specialized agent indexes
(`agents/resources/indexes/*.json`) and the CLI's installability predicate. This is pinned
by a parity test so any future drift fails loudly.

## Development

```bash
cd integrations/mcp
python -m unittest discover -s tests      # unit + integration + stdio smoke
python scripts/tooling/validators/validate.py   # repo-level validation (from repo root)
ruff check src tests
mypy src/devsnips_mcp
```

Live network tests are opt-in with `DEVSNIPS_MCP_NETWORK_TESTS=1`.

## Relationship to the DevSnips CLI

The CLI (`npx devsnips add <id>`) installs source into a user project; the MCP discovers
and reads the same resources for AI agents. Both resolve against the same registry and
share the same path conventions (`library/<path>/<file>`), installability rules and
`npx devsnips add <id>` install command, but they are separate processes with no runtime
dependency on each other.

## License

MIT. Part of the [DevSnips](https://github.com/sarthakbystander/DevSnips) project.
