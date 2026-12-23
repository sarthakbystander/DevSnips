import { createMcpHandler, McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";
import { facets, listSkills, resource, search, skill, status } from "./catalog.js";
import { planPage, planSchema } from "./plan.js";
import { extractDesignSystem, designSchema } from "./design.js";
import { reviewUI, reviewSchema } from "./review.js";
import pkg from "../package.json" with { type: "json" };

const { version } = pkg;

const term = z.string().trim().min(1).max(100);
const id = z.string().trim().min(1).max(200);
const technology = term.optional().describe("React, Tailwind CSS or Vanilla HTML/CSS/JS");
const maxBytes = z.number().int().min(1).max(524288).optional();
const terms = z.array(term).max(12).optional();
const tools = [
  ["plan_page", "Compose a page brief into ordered, stack-specific sections, real source requests, install commands and explicit gaps. Pass only a public or sanitized brief.",
    planSchema, planPage],
  ["extract_design_system", "Find scoped theme variables, repeated values and reuse suggestions in sanitized CSS. Pass the returned designTokens to plan_page. Never send private code or secrets.",
    designSchema, extractDesignSystem],
  ["review_ui", "Review sanitized rendered HTML, CSS, measured color pairs and viewport widths. Returns prioritized fixes and verification gaps. Never send private markup, user data or secrets.",
    reviewSchema, reviewUI],
  ["search_resources", "Find DevSnips marketing sections, templates, and supporting components. Returns canonical IDs, source manifests and CLI commands.",
    z.strictObject({
      query: z.string().max(240).optional(), technology,
      type: z.enum(["component", "section", "template"]).optional(),
      category: z.enum(["Components", "Sections", "Templates"]).optional(),
      family: term.optional(), tags: terms, styles: terms, features: terms,
      tagsMode: z.enum(["all", "any"]).optional(), installableOnly: z.boolean().optional(),
      limit: z.number().int().min(1).max(50).optional(), offset: z.number().int().nonnegative().optional(),
    }), search],
  ["get_resource", "Read a resource description, manifest and optional documentation. Use its id from search_resources.",
    z.strictObject({ id, maxBytes,
      include: z.array(z.enum(["metadata", "readme", "agents", "files", "family"])).max(5).optional(),
    }), resource],
  ["get_resource_file", "Read a text file from a resource manifest. Prefer code.tsx or code.html over a demo preview.",
    z.strictObject({ id, file: id, maxBytes, truncate: z.boolean().optional() }), resource],
  ["list_facets", "Explore library families, technologies, types and categories with inventory counts.",
    z.strictObject({ facet: z.enum(["all", "families", "technologies", "types", "categories"]).optional(),
      technology, includeVariants: z.boolean().optional() }), facets],
  ["list_skills", "Find a design or engineering skill by task, name or category.",
    z.strictObject({ category: z.enum(["core", "design", "quality", "workflow"]).optional(),
      query: term.optional() }), listSkills],
  ["get_skill", "Read a complete SKILL.md by name from list_skills. No local install required.",
    z.strictObject({ name: term }), skill],
];

function makeServer(assets) {
  const server = new McpServer({ name: status.name, version });
  for (const [name, description, inputSchema, run] of tools) {
    server.registerTool(name, {
      description, inputSchema,
      annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    }, async args => {
      let result;
      try {
        result = await run(args, assets);
      } catch {
        result = { error: { code: "tool_failed", message: "Unable to complete this tool call. Check the input or retry with a smaller example." } };
      }
      return { isError: Boolean(result.error), content: [{ type: "text", text: JSON.stringify(result) }] };
    });
  }
  return server;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get("Origin");
    if (origin !== null && origin !== "https://mcp.devsnips.site" && origin !== "https://devsnips.site") {
      return new Response("Forbidden", { status: 403 });
    }
    if (url.pathname === "/health" && request.method === "GET") {
      return Response.json({ ...status, version, tools: tools.map(([name]) => name) });
    }
    if (url.pathname !== "/mcp") return new Response("Not found", { status: 404 });
    const handler = createMcpHandler(() => makeServer(env.ASSETS), {
      legacy: "stateless", maxRequestBodySize: 32768, maxSubscriptions: 0,
    });
    return handler.fetch(request);
  },
};
