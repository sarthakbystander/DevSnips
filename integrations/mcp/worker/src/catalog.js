import data from "../build/catalog.json" with { type: "json" };

const { aliases, families, items, postings, registry, skills, stats } = data;
const stop = new Set(data.stopwords);
const ids = new Map(items.map((item, index) => [item.id.toLowerCase(), index]));
const normalize = (value) => value.normalize("NFKC").toLowerCase().trim();
export const technology = (value = "") => {
  const key = normalize(value).replace(/[\s/-]/g, "");
  return Object.hasOwn(aliases, key) ? aliases[key][0] : value.trim();
};
const error = (code, message) => ({ error: { code, message } });
const metadata = ({ familyIndex, ...item }) => item;
const includes = (fields, term) => fields.some(field => normalize(field).includes(term));

export function tokens(query) {
  const words = normalize(query).split(/[^a-z0-9]+/).filter(word => word.length >= 2 && !stop.has(word));
  return [...new Set(words.map(word => word.length >= 5 ? word.replace(/s$/, "") : word))];
}

export function search(args) {
  const { query = "", limit = 10, offset = 0, type, category, family,
    tags = [], styles = [], features = [], tagsMode = "all", installableOnly } = args;
  const tech = technology(args.technology);
  const terms = tokens(query);
  const scores = new Uint16Array(items.length);
  const hits = new Uint8Array(items.length);
  for (const term of terms) {
    if (!Object.hasOwn(postings, term)) continue;
    const list = postings[term];
    for (let i = 0; i < list.length; i += 2) {
      scores[list[i]] += list[i + 1];
      hits[list[i]]++;
    }
  }
  const contains = (values, t) => values.some(value => normalize(value) === normalize(t));
  const ranked = [];
  let best = 0;
  for (let i = 0; i < items.length; i++) {
    const v = items[i];
    if (hits[i] < Math.ceil(terms.length / 2) || (tech && tech !== v.tech) ||
        (type && type !== v.type) || (category && normalize(category) !== normalize(v.category)) ||
        (family && !normalize(v.path).includes(normalize(family))) ||
        (installableOnly && !v.installable)) continue;
    if (tags.length && !tags[tagsMode === "any" ? "some" : "every"](t => contains(v.tags, t))) continue;
    if (!styles.every(t => contains(v.styles, t)) ||
        !features.every(t => contains(v.features, t) || tokens(v.features.join(" ")).includes(normalize(t)))) continue;
    if (terms.length && normalize(v.id) === normalize(query)) scores[i] += 40;
    if (terms.length && normalize(v.name).includes(normalize(query))) scores[i] += 10;
    best = Math.max(best, hits[i]);
    ranked.push(i);
  }
  const exact = best === terms.length;
  const matches = exact ? ranked.filter(i => hits[i] === best) : ranked;
  matches.sort((a, b) => hits[b] - hits[a] || scores[b] - scores[a] || a - b);
  return {
    mode: !terms.length ? "filtered" : exact ? "exact" : "partial",
    items: matches.slice(offset, offset + limit).map(i => ({ ...metadata(items[i]), score: scores[i] })),
    total_matches: matches.length, truncated: offset + limit < matches.length,
    query: { tokens: terms, limit, offset }, registry,
  };
}

export function facets({ facet = "all", technology: tech, includeVariants }) {
  const filter = technology(tech);
  const scoped = families.filter(f => !filter || filter === f.tech);
  const result = { registry, stats };
  const want = name => facet === "all" || facet === name;
  if (want("families")) {
    result.families = scoped.map(({ name, path, tech, type, category, variants_count }) =>
      ({ name, path, tech, type, category, variants_count }));
    if (includeVariants) {
      const byPath = new Map(result.families.map(f => [f.path, f]));
      for (const item of items) {
        const entry = byPath.get(families[item.familyIndex].path);
        if (entry) (entry.variant_ids ??= []).push(item.id);
      }
    }
  }
  for (const [group, field] of [["types", "type"], ["categories", "category"], ["technologies", "tech"]]) {
    if (!want(group)) continue;
    const counts = new Map();
    for (const f of scoped) {
      const key = f[field];
      const entry = counts.get(key) ?? { [field]: key, count: 0, families: 0 };
      entry.count += f.variants_count;
      entry.families++;
      counts.set(key, entry);
    }
    result[group] = [...counts.values()].map(entry => field === "tech"
      ? { name: entry.tech, resources: entry.count, families: entry.families }
      : { [field]: entry[field], count: entry.count });
  }
  return result;
}

export function listSkills({ category, query = "" }) {
  const matches = skills.filter(s => (!category || category === s.category) &&
    includes([s.name, s.title, s.summary, ...s.keywords, ...s.triggers], normalize(query)));
  return { skills: matches, count: matches.length, total: skills.length };
}

// Keys always come from the bundled index. Caller strings never become fetch targets.
async function pack(assets, key, expected) {
  const response = await assets.fetch("https://assets.local/" + key + ".json");
  if (!response.ok) throw new Error("Missing snapshot asset");
  const body = await response.json();
  if (body.id !== expected) throw new Error("Snapshot mismatch");
  return body;
}

export async function skill({ name }, assets) {
  const i = skills.findIndex(s => s.name === normalize(name));
  if (i < 0) return error("skill_not_found", "Use list_skills to find a skill name.");
  const body = await pack(assets, "s" + i, skills[i].name);
  return { ...skills[i], content: body.content };
}

function bounded(text, limit) {
  const bytes = new TextEncoder().encode(text);
  if (bytes.length <= limit) return { content: text, bytes: bytes.length, truncated: false };
  // Do not split UTF-8 characters at the caller's byte limit.
  let end = limit;
  while ((bytes[end] & 0xc0) === 0x80) end--;
  return { content: new TextDecoder().decode(bytes.subarray(0, end)), bytes: end, truncated: true };
}

export async function resource({ id, include, file, maxBytes = 524288, truncate = true }, assets) {
  const index = ids.get(normalize(id).replace(/\/+$/, ""));
  if (index === undefined) return error("resource_not_found", "Use a canonical id from search_resources.");
  const v = items[index];
  if (file !== undefined) {
    const key = v.files.find(name => name.toLowerCase() === normalize(file));
    if (!key) return error("path_rejected", "Only files in this resource's manifest can be read.");
    const { files } = await pack(assets, "r" + index, v.id);
    if (!Object.hasOwn(files, key)) return error("unsupported_file", "Only text files are available over MCP.");
    const body = bounded(files[key], maxBytes);
    if (body.truncated && !truncate) return error("file_too_large", "File exceeds maxBytes.");
    return { id: v.id, file: key, ...body, install: v.install, registry };
  }
  const requested = include ?? ["metadata", "readme", "agents", "files"];
  const result = { ...metadata(v), registry };
  if (requested.includes("family")) result.family_context = families[v.familyIndex];
  const docs = ["README.md", "AGENTS.md"].filter(key =>
    v.files.includes(key) && requested.includes(key.split(".")[0].toLowerCase()));
  if (docs.length) {
    const { files } = await pack(assets, "r" + index, v.id);
    result.docs = Object.fromEntries(docs.map(name => [name, bounded(files[name], maxBytes)]));
  }
  return result;
}

export const status = { name: "devsnips", resources: items.length, skills: skills.length, registry };
