# DevSnips MCP

Connect your coding agent to DevSnips with the [Model Context Protocol (MCP)](https://modelcontextprotocol.io). DevSnips is the source-first UI library for marketing sites: landing pages, product pages, pricing, launch pages, agency sites, and campaign pages. Both servers are free and read-only. Use them to search the library, read source, load skill guides, plan pages and review UI.

| | Cloud MCP | Local Python MCP |
| --- | --- | --- |
| Connection | Hosted Streamable HTTP endpoint | Client starts a local stdio process |
| Setup | Add the URL in your client | Install `devsnips-mcp` 0.2.0 or later with Python 3.10+ |
| Tools | Nine library, skill and design tools | The same nine plus two decision tools |
| Registry | Published DevSnips snapshot | Checkout, GitHub or cache |
| Data handling | Tool inputs go to the hosted service | CSS and HTML analysis runs on your machine. Your client and any configured decision model have their own data handling |
| Offline | Requires a connection | Use a checkout for full source access, or bundled guides and planning metadata for a smaller offline workflow |

## Connect online

In your client's MCP settings, add a server named `devsnips`, select **Streamable HTTP** and paste this URL.

```text
https://mcp.devsnips.site/mcp
```

No DevSnips account, API key or local server is required. Try asking your agent to find a React pricing section, read the source and apply the `type-hierarchy` skill.

### Cloud setup by client

**Codex CLI**

```bash
codex mcp add devsnips-cloud --url https://mcp.devsnips.site/mcp
codex mcp list
```

**Claude Code**

```bash
claude mcp add --transport http devsnips-cloud https://mcp.devsnips.site/mcp
claude mcp list
```

**VS Code** in `.vscode/mcp.json`

```json
{
  "servers": {
    "devsnips-cloud": { "type": "http", "url": "https://mcp.devsnips.site/mcp" }
  }
}
```

See [Codex MCP](https://developers.openai.com/codex/mcp), [Claude Code MCP](https://code.claude.com/docs/en/mcp) and [VS Code MCP](https://code.visualstudio.com/docs/agent-customization/mcp-servers) for client-specific settings. If you connect both servers, use distinct names such as `devsnips-cloud` and `devsnips-local`.

| Remote tool | Use |
| --- | --- |
| `extract_design_system` | Inspect sanitized CSS for scoped variables, repeated values and reuse suggestions |
| `plan_page` | Turn a brief into ordered sections, real file requests and install commands for one stack |
| `review_ui` | Find issues in rendered HTML, CSS and supplied browser measurements, with specific fixes |
| `list_facets` | Browse technologies, resource types and families |
| `search_resources` | Search the deployed library by keyword and filters |
| `get_resource` | Inspect a resource's metadata, documentation and file manifest |
| `get_resource_file` | Read a listed text file such as `code.html` or `code.tsx` |
| `list_skills` | Find skill guides by name, task or category |
| `get_skill` | Read a complete guide by name without installing it |

For example, ask your agent to plan a minimal React pricing page, keep the existing header and footer, and reuse the project's theme variables. Have it fetch each matched source and flag missing sections. After implementation, ask it to measure overflow at 320, 375 and 768 px and check text in both themes. The review tool evaluates supplied evidence. Your agent still needs to render the interface and test keyboard behavior.

The remote service uses a snapshot of the public repository. Check the [deployed inventory](https://mcp.devsnips.site/health) for its registry date. Tool inputs travel to Cloudflare. Keep secrets and private code out of requests.

## Local server

Python 0.2.0 provides all nine tools above over stdio, plus `list_decision_plugins` and `decide`. The local server analyzes your CSS, HTML, color pairs and viewport measurements on your machine. It also includes complete skill guides.

```
AI coding agent → devsnips-mcp → snippets-index.json → library/<path>/<file>
```

The MCP is a **consumer** of DevSnips, not a second database. It reads the same canonical registry (`snippets-index.json`) and the same `library/` tree that the CLI and the agent docs use. It never registers or writes resources; v1 is strictly read-only.

## Why use it

- Let an AI coding agent find the right marketing section, template, or supporting component inside your editor.
- Fetch full template source, page by page, into context.
- Plan a page against your checkout or the configured registry. If the default GitHub source and cache are unavailable in `auto` mode, `plan_page` can use bundled metadata and reports `registry.source` as `snapshot` with `stale` set to true. Offline source reads still require a checkout or cached files.
- Run structured decisions with named plugins through a free local Ollama model (`nimble`), any System One compatible cloud endpoint, or deterministic offline heuristics.
- Discover the available agent skills with `list_skills` and use `skill-router` to select one for a task.
- Run locally with the MCP SDK, tinycss2 and ColorAide. Set `DEVSNIPS_DECISION_BASE_URL=off` to use the decision plugins without a model endpoint.

## Install

Requires Python 3.10+.

### Option 1 — from PyPI (published releases)

```bash
python -m pip install --upgrade devsnips-mcp
python -m pip show devsnips-mcp
```

### Option 2 — directly from the DevSnips repository

Use this command to try development changes from `main`. Stable releases are available on [PyPI](https://pypi.org/project/devsnips-mcp/).

```bash
pip install --upgrade "devsnips-mcp @ git+https://github.com/sarthakbystander/DevSnips.git#subdirectory=integrations/mcp"
```

Run directly to confirm it starts:

```bash
devsnips-mcp
python -m devsnips_mcp
```

## Connect from a client

Clients that support stdio start the process on demand. Install into the Python environment your client will use. If the client cannot find `devsnips-mcp`, set `command` to the absolute path of that environment’s Python executable and `args` to `["-m", "devsnips_mcp"]`.

### Codex CLI and Claude Code

```bash
codex mcp add devsnips-local -- devsnips-mcp
claude mcp add --transport stdio devsnips-local -- devsnips-mcp
```

Run the command for your client. Reopen the client or session after changing its config.

### VS Code in `.vscode/mcp.json`

```json
{
  "servers": {
    "devsnips-local": { "type": "stdio", "command": "devsnips-mcp", "args": [] }
  }
}
```

### Claude Desktop — `claude_desktop_config.json`

```json
{ "mcpServers": { "devsnips": { "command": "devsnips-mcp", "args": [] } } }
```

### Cursor — `.cursor/mcp.json`

```json
{ "mcpServers": { "devsnips": { "command": "devsnips-mcp", "args": [] } } }
```

### Windsurf — `mcp_config.json`

```json
{ "mcpServers": { "devsnips": { "command": "devsnips-mcp", "args": [] } } }
```

### Using a local checkout (offline, complete file trees)

```json
{ "mcpServers": { "devsnips": {
    "command": "devsnips-mcp", "args": [],
    "env": {
      "DEVSNIPS_MCP_SOURCE": "local",
      "DEVSNIPS_MCP_LOCAL_ROOT": "/path/to/DevSnips",
      "DEVSNIPS_DECISION_BASE_URL": "off"
    }
} } }
```

Point `DEVSNIPS_MCP_LOCAL_ROOT` at the checkout containing `snippets-index.json` and `library/`. In Windows JSON, use forward slashes such as `C:/projects/DevSnips` or escape backslashes. This setup reads files locally and disables model requests for the decision tools. Your coding client may still require a network connection for its own model.

The default `auto` mode prefers a local checkout when it can find one, then uses GitHub. A fresh installation includes the skill guides and an index for planning when the default registry is unreachable. For offline resource searches and source reads, use a checkout or populate the cache while online.

## Try a complete workflow

1. **Confirm the connection.** Ask your agent to call `list_facets` for available technologies and `get_skill` with `name: "match-reference"`.
2. **Extract tokens.** Send a small stylesheet to `extract_design_system`. Use the returned `designTokens` names in your page plan.
3. **Plan a page.** Call `plan_page` with `brief: "Minimal portfolio with a gallery"`, `technology: "React"`, and `exclude: ["navbar", "footer"]` if those already exist. Use `sections` when the order is known. Check the returned `missing` list, then pass each matched `source` object to `get_resource_file`.
4. **Review the result.** Give `review_ui` a rendered HTML fragment, CSS, effective foreground/background pairs or browser widths. For overflow, pass `target`, `viewport`, `clientWidth` and `scrollWidth` for 320, 375 and 768 px. Verify themes and interactive states in the browser.

## Troubleshooting

| Symptom | Check |
| --- | --- |
| Cloud tools do not appear | Use the HTTPS URL ending in `/mcp`, select Streamable HTTP, and reload your client. Check [service health](https://mcp.devsnips.site/health). |
| Local command is missing | Check `python -m pip show devsnips-mcp` in the intended environment. Configure the absolute Python path if your client uses a different PATH. |
| Only seven local tools appear | Upgrade to 0.2.0 or later in the environment that launches the server and restart the client. |
| Offline plan works but source fails | Check `registry.source`. A bundled snapshot supplies planning metadata. Configure a checkout for full source access. |
| A decision uses heuristics | Check `list_decision_plugins` and the `engine` field. With the endpoint off or unavailable, the tool uses its offline fallback. |

## How it reads data (providers)

Tools never see or accept a URL — data access is chosen server-side through a provider. This means moving DevSnips from GitHub raw to a CDN or a future registry API is a config change, not a tool-contract change.

- **GitHub raw (default).** Registry from `{base_url}/{ref}/snippets-index.json`, files from `library/<path>/<file>`. Same-host HTTPS redirects only; HTML responses and empty bodies are rejected.
- **Local checkout.** Reads a DevSnips checkout on disk; the only provider that can enumerate the real file tree (recovers nested files the manifest omits).
- **Source selection** (`DEVSNIPS_MCP_SOURCE`): `auto` (default: prefer local, else GitHub raw) · `github` · `local` · `http` (reserved for a future registry API, not yet implemented).

**stdout is the JSON-RPC wire.** All logging goes to stderr; the tool layer never prints to stdout. The server adapts to both MCP SDK lines (`MCPServer` on the current line, `FastMCP` on the v1 maintenance line).

## Caching

One directory of small files with JSON sidecar metadata: atomic writes, LRU eviction under a byte cap (registry entries never evicted), ETag/304 revalidation, and corruption recovery. The cache serves stale copies when the origin is unreachable, so the MCP stays useful offline. Defaults: index TTL 1 day, file TTL 7 days, per-OS cache directory.

## Tools and contracts

Every tool returns a JSON string. Registry-backed results include a `registry` provenance block. Tool failures use a structured `{ error: { code, message, details } }` payload.

| Tool | What it does |
|---|---|
| `search_resources` | Keyword + filter search over the whole library |
| `get_resource` | Metadata, README, template AGENTS.md, and the file manifest for one resource |
| `get_resource_file` | One allowlisted source/doc file from a resource |
| `list_facets` | List current technologies, types, categories, families (with counts) |
| `list_decision_plugins` | List decision plugins (built-in and custom) and the active model engine |
| `decide` | Run one decision plugin: typed questions to a local/cloud model, or deterministic offline heuristic |
| `list_skills` | List agent skills with install commands, triggers and categories |
| `get_skill` | Read a bundled guide by name, such as `match-reference` |
| `extract_design_system` | Parse CSS variables, theme overrides and repeated values. Pass `designTokens` to the planner |
| `plan_page` | Select a stack, infer or specify section order, exclude existing sections and get source requests |
| `review_ui` | Check rendered HTML, CSS, color pairs and supplied browser widths. The tool does not launch a browser |

### search_resources

```text
search_resources(query?, technology?, type?, category?, family?, tags?, tagsMode?,
                 styles?, features?, installableOnly?, limit?, offset?)
```

- `type`: `component` | `section` | `template`; `category`: `Components` | `Sections` | `Templates`.
- `technology`: a registered display name or a known alias (`react`, `tailwind`, `vanilla`, …). Unknown technologies pass through as exact display-name matches, so future technologies work without MCP changes.
- `tagsMode`: `all` (AND, default) or `any` (OR). `limit` 1–50 (default 10), `offset` ≥ 0.
- Returns `{ mode, items, total_matches, truncated, query, registry }` where `mode` is `exact` | `partial` | `fuzzy` | `filtered`. Ranking is deterministic — field-weighted token scoring with a fixed tie-break; no embeddings, no randomness.

### get_resource

```text
get_resource(id, include?, maxBytes?)
```

- `id`: canonical registry id, e.g. `Tailwind/Components/Accordions/minimal-accordion`.
- `include`: subset of `metadata`, `readme`, `agents`, `files`, `family` (default `metadata`+`readme`+`files`; templates auto-add `agents` when `AGENTS.md` exists).
- Returns metadata, docs, the file manifest, and a `files_complete` honesty flag — `true` only when the provider can walk the real tree (local checkout). In remote mode a template manifest may list only one level of `src/**`, so you get `files_complete: false` plus a `files_note`.

### get_resource_file

```text
get_resource_file(id, file, maxBytes?, truncate?)
```

- `file`: a file listed in the variant's manifest, plus the documented doc set (`README.md`, `AGENTS.md`, `metadata.json` by explicit request). `preview.html` is never bundled implicitly.
- `maxBytes`: byte cap (default 512 KiB); `truncate: false` returns `file_too_large` instead of truncating.
- Returns `content`, `bytes`, `truncated`, `encoding_lossless`, `source`, `install`, `registry`.

### list_facets

```text
list_facets(facet?, technology?, includeVariants?)
```

- `facet`: `all` | `technologies` | `types` | `categories` | `families`.
- `includeVariants`: for the families facet, list variant ids (capped at 500).
- Inventory is read from the current registry, never hardcoded — so a technology or type added after this server shipped appears automatically.


### list_decision_plugins

```text
list_decision_plugins()
```

Returns the registered decision plugins, the question primitives (`choice`, `noul`, `score`), the active engine (`configured`, `base_url`, `model`), the plugin loading config (entry point group `devsnips_mcp.decision_plugins`, directory `DEVSNIPS_MCP_PLUGINS`) and any load errors. Built-ins: `ui-direction`, `skill-router`, `ship-gate`, `component-choice`.

### decide

```text
decide(plugin, state, context?, useModel?)
```

Runs one decision plugin over a plain-text brief or release state (max 8,000 characters). With a reachable model the tool posts `{ model, state, questions }` to `{base_url}/v1/systemone`; with no model, `useModel: false`, or `DEVSNIPS_DECISION_BASE_URL=off`, it answers with the plugin's deterministic heuristic and says so in `fallback`. Response shape: `plugin`, `engine` (`systemone` or `heuristic`), `model`, `answers`, `result` (including `summary` and `next_skills`). `component-choice` requires `context.candidates` (max 12).

### list_skills

```text
list_skills(category?, query?)
```

Lists the skills shipped in `agents/skills/<name>/SKILL.md` with names, categories, summaries, triggers, keywords and install commands. Filter by `core`, `design`, `quality` or `workflow`. For example, `list_skills(query="dark mode")` finds `theme-pairs`. You can also [browse the guides](https://devsnips.site/skills/) without connecting to the server.

See [Decision models: the AI MCP](decision-models.md) for setup, plugin authoring and privacy details.

## Registry integrity

- The MCP parses `snippets-index.json` directly; a malformed family/variant is skipped with a warning, never fatal.
- Master index variants have **no `id` field** — `id` is the path minus the trailing slash.
- `install` (`npx devsnips add <id>`) is derived only when at least one file passes the CLI's installability predicate — mirroring the CLI exactly.
- **Parity:** a dedicated test asserts MCP-derived ids/installs/types agree with the specialized indexes for every variant — the gate against drift between MCP, the CLI, and the index contract.
- **Schema gate:** supported registry schema is `2.0`. An unknown version is served in degraded mode (`schema.supported: false`), never a hard failure.

## Security model

- **Read-only library** - no write tools; nothing writes to the registry, library, or filesystem outside the cache directory.
- **Optional outbound HTTP for decisions** - all library tools stay offline unless you configured a registry provider. Only `decide` (with `useModel` true, the default) contacts the configured decision endpoint, sending just the state string and typed questions. Set `DEVSNIPS_DECISION_BASE_URL=off` or pass `useModel: false` for zero-network operation.
- **Dual path gates** — (1) ids and filenames must match strict patterns (no `..`, no backslashes, no absolute paths, no URL-encoded separators, bounded length); (2) the id must exist in the loaded registry and the filename must be a member of that variant's manifest (+ documented doc set). A traversal string can never reach a fetch.
- **No arbitrary URLs** — tools never accept them; the provider is configured server-side.
- **Remote hardening** — same-host HTTPS redirects only; HTML error pages are never served as content; empty bodies treated as failures.
- **Error model** — stable codes (`invalid_argument`, `path_rejected`, `resource_not_found`, `file_not_found`, `not_installable`, `file_too_large`, `registry_unavailable`, `registry_invalid`, `schema_unsupported`, `internal_error`), each as structured JSON.

## Configuration reference

All settings are optional environment variables (no CLI flags — clients inject them via `env`). Key variables:

| Variable | Default | Purpose |
|---|---|---|
| `DEVSNIPS_MCP_SOURCE` | `auto` | `auto` \| `github` \| `local` \| `http` |
| `DEVSNIPS_MCP_REF` | `main` | git ref for the remote registry |
| `DEVSNIPS_MCP_LOCAL_ROOT` | — | path to a DevSnips checkout |
| `DEVSNIPS_MCP_CACHE_DIR` | platform cache dir | cache location |
| `DEVSNIPS_MCP_INDEX_TTL` | `86400` | registry TTL (seconds) |
| `DEVSNIPS_MCP_FILE_TTL` | `604800` | file TTL (seconds) |
| `DEVSNIPS_MCP_TIMEOUT` | `30` | network timeout (seconds) |
| `DEVSNIPS_MCP_MAX_FILE_BYTES` | `524288` | per-file retrieval cap |
| `DEVSNIPS_MCP_MAX_RESPONSE_BYTES` | `1048576` | per-tool-response cap |
| `DEVSNIPS_MCP_MAX_CACHE_BYTES` | `209715200` | total cache cap |
| `DEVSNIPS_MCP_LOG_LEVEL` | `WARNING` | logging level (stderr) |
| `DEVSNIPS_DECISION_BASE_URL` / `TYPESAFE_BASE_URL` | `http://localhost:11434` | System One endpoint; `off` disables the model path |
| `DEVSNIPS_DECISION_API_KEY` / `TYPESAFE_API_KEY` | `ollama` for localhost | bearer key for a cloud endpoint |
| `DEVSNIPS_DECISION_MODEL` / `TYPESAFE_DEFAULT_MODEL` | `nimble` | model name sent to the endpoint |
| `DEVSNIPS_DECISION_TIMEOUT` | `12` | decision request timeout (seconds) |
| `DEVSNIPS_MCP_PLUGINS` | - | directory of extra `*.py` decision plugins |

See the package [README](https://github.com/sarthakbystander/DevSnips/tree/main/integrations/mcp) for the full table.

## Example agent prompts

```
Find a responsive SaaS pricing section for React.
Find a dark dashboard sidebar.
Find a minimal hero section using Tailwind.
List all template families.
Get the docs for Tailwind/Templates/ai-saas-platform.
```

For templates, read the resource's AGENTS.md (`get_resource`) before adapting it, and fetch multi-page templates page by page with `get_resource_file`, or install the whole template with the CLI command shown in its `install` field.

## Development

```bash
cd integrations/mcp
python -m unittest discover -s tests   # unit + contract + parity + integration + stdio smoke
ruff check src tests
mypy src/devsnips_mcp
```

Live network tests are opt-in via `DEVSNIPS_MCP_NETWORK_TESTS=1`.

## Go deeper

This page is the human-facing MCP reference. The implementation-anchored reference (provider protocol, cache internals, the search scoring pipeline, and the full test matrix) is maintained for agents in [`agents/resources/mcp.md`](https://github.com/sarthakbystander/DevSnips/blob/main/agents/resources/mcp.md).

