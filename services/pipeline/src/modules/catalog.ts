import type { BookIngestContext } from "../types";

interface CatalogEntry extends BookIngestContext {
  libriVoxSlug: string;
  gutenbergFile?: string;
}

const CATALOG: Record<string, CatalogEntry> = {
  pride: {
    slug: "pride",
    title: "Pride and Prejudice",
    author: "Jane Austen",
    gutenbergId: 1342,
    libriVoxId: 1480,
    libriVoxSlug: "pride-and-prejudice-by-jane-austen-2",
    gutenbergFile: "pg1342.txt",
  },
  carol: {
    slug: "carol",
    title: "A Christmas Carol",
    author: "Charles Dickens",
    gutenbergId: 46,
    libriVoxId: 193,
    libriVoxSlug: "a-christmas-carol-dramatic-reading-by-charles-dickens",
    gutenbergFile: "pg46.txt",
  },
};

export function resolveBookContext(alias: string): CatalogEntry {
  const normalized = alias.toLowerCase();
  const match = CATALOG[normalized as keyof typeof CATALOG];
  if (!match) {
    const keys = Object.keys(CATALOG).join(", ");
    throw new Error(`Unknown book alias "${alias}". Supported options: ${keys}`);
  }
  return match;
}

export function listCatalogEntries(): CatalogEntry[] {
  return Object.values(CATALOG);
}
