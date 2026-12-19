import { readFile, writeFile } from "node:fs/promises";

const html = await readFile(new URL("./dist/index.html", import.meta.url), "utf8");
const preview = html.replace(/^[ \t]+(?=\r?$)/gm, "");
await writeFile(new URL("./preview.html", import.meta.url), preview);
