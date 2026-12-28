# DevSnips remote MCP

Add the URL `https://mcp.devsnips.site/mcp` as a **Streamable HTTP** server in an MCP client.
No local Python package, API key or DevSnips account is required. A browser GET on
`/mcp` returns 405 because the server uses stateless POST requests. Use
[health](https://mcp.devsnips.site/health) to inspect the deployed inventory.

DevSnips is the source-first UI library for marketing sites. Try asking your agent to find a
React pricing section, read its source and adapt it to your project's typography. Use
`list_skills` and `get_skill` to load a skill guide directly.

## Design workflow

Use only public or sanitized snippets. Inputs go to Cloudflare. The tools do not access
your local filesystem, execute supplied HTML or CSS, or call an AI provider. The client
decides which snippets and measurements to share.

1. Call `extract_design_system` with a stylesheet fragment. The result includes scope
   and line information, repeated literal values, existing variables that could replace
   them and suggestions for new declarations. Keep light and dark overrides in place.

```json
{"css":":root { --paper: #fff; --gap: 16px } .dark { --paper: #161616 } .card { padding: var(--gap) }"}
```

2. Pass its `designTokens` array to `plan_page`. Supply exact ordered roles in
   `sections` when order matters. Otherwise the planner uses keywords and common page
   structures. The source object for each match is ready for `get_resource_file`.
   A custom slot means the agent must supply that part of the layout. A style match
   is a metadata hint, so check the rendered component.

```json
{"brief":"A minimal pricing page for a team inbox","technology":"React","sections":["hero","pricing","faq"],"exclude":["navbar","footer"],"designTokens":["--gap","--paper"]}
```

3. Call `review_ui` with rendered HTML, CSS rules, measured colors, viewport data or
   a combination. Use a short fragment and identify the theme and element in each target.

```json
{
  "html": "<button></button>",
  "contrastPairs": [{"target":"light caption","foreground":"#777","background":"#fff","fontSizePx":14}],
  "measurements": [{"target":"document","viewport":320,"clientWidth":320,"scrollWidth":416}]
}
```

The sample finds an unnamed action, low contrast and 96 px of overflow. Apply fixes
and send fresh measurements. Separate intentional scrollers with `intentional: true`.
Static rules cannot resolve the full cascade, compositing, dynamic behavior or accessible
name computation. Check the rendered result and keyboard flow. For the criteria behind
the checks, see [text contrast](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)
and [reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html).

## How it works

- `build.py` uses the Python MCP registry parser, file allowlist, search weights, tokenizer,
  technology aliases and skill catalog. It runs from the upstream checkout.
- The Worker bundles a search index and fetches one JSON asset per requested resource or
  skill through its private assets binding. Only manifest text files and listed skill guides
  are available. Binary media remains listed in the manifest.
- Search prioritizes complete keyword matches and then tries matching at least half the
  tokens. Exact ranking can differ from the Python server, which also supports fuzzy search.
- The server exposes nine read-only tools. Model-backed decisions and user-supplied plugins
  stay local. There is no project upload, external model call or shared conversation state.
  Search terms and tool inputs reach Cloudflare. Keep credentials and private source out of them.
- The SDK accepts requests up to 32 KiB. A single file read returns at most 512 KiB. Clients
  should send no Origin header or a trusted DevSnips origin. Cross-site browser apps need
  their own trusted backend.

## Development

Use Node.js 24, npm and Python 3.10+ from this directory. The build has no pip dependencies.

```sh
npm ci
npm test
npm run check
npm run dev
```

The tests compare all asset packs against the checkout, exercise search and source reads
on all three stacks and verify HTTP boundaries. The check command runs a Wrangler dry run.
The local endpoint is `http://127.0.0.1:8787/mcp`.

## Publishing

Deploy from a clean checkout with the intended library revision. Rebuild and deploy after
catalog or skill changes. A Git push alone does not refresh this snapshot.

```sh
npx wrangler login
npm run deploy
```

The checked-in Wrangler configuration targets the DevSnips subdomain. For a fork, change
the Worker name, custom domain and trusted origins before publishing. The apex site and
its Pages project are separate. After deployment check `/health`, list the tools, and read
a real file with an MCP client. Monitor CPU time and daily request usage in Workers & Pages.
See [Workers limits](https://developers.cloudflare.com/workers/platform/limits/).
