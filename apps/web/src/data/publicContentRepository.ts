import { useEffect, useState } from "react";

export type PublicContentKind = "writing" | "note";

export interface PublicContentEntry {
  id: string;
  kind: PublicContentKind;
  published: boolean;
  title: string;
  slug: string;
  section: string;
  summary: string;
  body: string;
  tags: string[];
  date?: string;
  term?: string;
}

type ContentState = { entries: PublicContentEntry[]; status: "loading" | "ready" | "error" };
const caches: Partial<Record<PublicContentKind, PublicContentEntry[]>> = {};
const pending: Partial<Record<PublicContentKind, Promise<PublicContentEntry[]>>> = {};

async function readJson<T>(response: Response): Promise<T> {
  if (!response.ok) throw new Error(`request_failed_${response.status}`);
  return response.json() as Promise<T>;
}

function endpointKind(kind: PublicContentKind) {
  return kind === "writing" ? "writing" : "notes";
}

export async function getPublicContent(kind: PublicContentKind): Promise<PublicContentEntry[]> {
  if (caches[kind]) return caches[kind];
  if (!pending[kind]) {
    pending[kind] = fetch(`/api/public/${endpointKind(kind)}`, { cache: "no-store" })
      .then((response) => readJson<{ entries: PublicContentEntry[] }>(response))
      .then(({ entries }) => {
        caches[kind] = entries;
        return entries;
      })
      .finally(() => { pending[kind] = undefined; });
  }
  return pending[kind];
}

export function usePublicContent(kind: PublicContentKind): ContentState {
  const [state, setState] = useState<ContentState>({
    entries: caches[kind] ?? [],
    status: caches[kind] ? "ready" : "loading",
  });

  useEffect(() => {
    let active = true;
    getPublicContent(kind)
      .then((entries) => { if (active) setState({ entries, status: "ready" }); })
      .catch(() => { if (active) setState({ entries: [], status: "error" }); });
    return () => { active = false; };
  }, [kind]);

  return state;
}

export async function getAdminContent(kind: PublicContentKind): Promise<PublicContentEntry[]> {
  const response = await fetch(`/api/admin/public-${endpointKind(kind)}`, { cache: "no-store" });
  return (await readJson<{ entries: PublicContentEntry[] }>(response)).entries;
}

export async function saveAdminContent(kind: PublicContentKind, entries: PublicContentEntry[]): Promise<PublicContentEntry[]> {
  const response = await fetch(`/api/admin/public-${endpointKind(kind)}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ entries }),
  });
  const saved = (await readJson<{ entries: PublicContentEntry[] }>(response)).entries;
  caches[kind] = saved.filter((entry) => entry.published);
  return saved;
}

export function clearPublicContentCache() {
  delete caches.writing;
  delete caches.note;
  delete pending.writing;
  delete pending.note;
}
