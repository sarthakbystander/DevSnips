import { siDribbble, siGithub, siLinear } from "simple-icons";

export const people = [
  { name: "Mia Chen", logo: siGithub },
  { name: "Ellis Park", logo: siLinear },
  { name: "Rowan Silva", logo: siDribbble },
] as const;

export type Folder = { id: string; name: string; parent: string; tone: string };
export type Document = { id: string; name: string; folder: string; bytes: number; owner: number; updated: string; shared?: boolean; trashed?: boolean };

export const folders: Folder[] = [
  { id: "brand", name: "Brand systems", parent: "", tone: "mint" },
  { id: "clients", name: "Client projects", parent: "", tone: "lavender" },
  { id: "research", name: "Research", parent: "", tone: "sand" },
  { id: "archive", name: "Archive", parent: "", tone: "sky" },
  { id: "fieldwork", name: "Fieldwork", parent: "clients", tone: "mint" },
  { id: "meridian", name: "Meridian", parent: "clients", tone: "lavender" },
  { id: "contracts", name: "Contracts", parent: "fieldwork", tone: "sand" },
  { id: "deliverables", name: "Deliverables", parent: "fieldwork", tone: "sky" },
];

export const seed: Document[] = [
  { id: "brief", name: "Studio brief.pdf", folder: "", bytes: 2400000, owner: 0, updated: "2026-12-18", shared: true },
  { id: "timeline", name: "Project timeline.xlsx", folder: "", bytes: 180000, owner: 1, updated: "2026-12-16" },
  { id: "notes", name: "Workshop notes.docx", folder: "", bytes: 84000, owner: 2, updated: "2026-12-14", shared: true },
  { id: "kit", name: "Creative handoff.zip", folder: "", bytes: 18400000, owner: 0, updated: "2026-12-12" },
  { id: "marks", name: "Wordmark studies.svg", folder: "", bytes: 324000, owner: 1, updated: "2026-12-10" },
  { id: "deck", name: "Direction review.pptx", folder: "", bytes: 6200000, owner: 2, updated: "2026-12-08" },
  { id: "guides", name: "Identity guidelines.pdf", folder: "brand", bytes: 4100000, owner: 0, updated: "2026-12-11", shared: true },
  { id: "agreement", name: "Fieldwork agreement.pdf", folder: "contracts", bytes: 380000, owner: 1, updated: "2026-12-09" },
  { id: "interviews", name: "Interview synthesis.docx", folder: "research", bytes: 220000, owner: 2, updated: "2026-12-07" },
];

export const extension = (name: string) => name.includes(".") ? name.split(".").pop()!.toLowerCase() : "file";
export const size = (bytes: number) => bytes >= 1e6 ? `${+(bytes / 1e6).toFixed(1)} MB` : bytes >= 1000 ? `${Math.round(bytes / 1000)} KB` : `${bytes} B`;
export const date = (value: string) => new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }).format(new Date(value));
export function breadcrumbs(id: string): Folder[] {
  const folder = folders.find((item) => item.id === id);
  return folder ? [...breadcrumbs(folder.parent), folder] : [];
}

export function readDocuments(): Document[] {
  try {
    const data = localStorage.getItem("northwind-studio-v1");
    if (data) {
      const parsed: unknown = JSON.parse(data);
      if (Array.isArray(parsed) && parsed.every((item) =>
        item && typeof item.id === "string" && typeof item.name === "string" &&
        typeof item.folder === "string" && Number.isFinite(item.bytes) &&
        Number.isInteger(item.owner) && people[item.owner] &&
        typeof item.updated === "string" && Number.isFinite(Date.parse(item.updated))
      )) return parsed;
    }
  } catch {
    // The library remains usable when storage is unavailable.
  }
  return seed;
}
