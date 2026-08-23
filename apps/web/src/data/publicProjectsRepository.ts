import { useEffect, useState } from "react";
import { publicProjects, type PublicProject } from "./publicSite";

const fallbackProjects = publicProjects.filter((project) => project.published);
let cachedProjects: PublicProject[] | undefined;
let pendingRequest: Promise<PublicProject[]> | undefined;

async function readJson<T>(response: Response): Promise<T> {
  if (!response.ok) throw new Error(`request_failed_${response.status}`);
  return response.json() as Promise<T>;
}

export async function getPublicProjects(): Promise<PublicProject[]> {
  if (cachedProjects) return cachedProjects;
  if (!pendingRequest) {
    pendingRequest = fetch("/api/public/projects", { cache: "no-store" })
      .then((response) => readJson<{ projects: PublicProject[] }>(response))
      .then(({ projects }) => {
        cachedProjects = projects;
        return projects;
      })
      .finally(() => { pendingRequest = undefined; });
  }
  return pendingRequest;
}

export function usePublicProjects() {
  const [projects, setProjects] = useState<PublicProject[]>(cachedProjects ?? fallbackProjects);

  useEffect(() => {
    let active = true;
    getPublicProjects()
      .then((nextProjects) => { if (active) setProjects(nextProjects); })
      .catch(() => { /* The verified build-time project list remains visible offline. */ });
    return () => { active = false; };
  }, []);

  return projects;
}

export function primePublicProjects(projects: PublicProject[]) {
  cachedProjects = projects.filter((project) => project.published);
}

export function clearPublicProjectsCache() {
  cachedProjects = undefined;
  pendingRequest = undefined;
}

export async function getAdminProjects(): Promise<PublicProject[]> {
  const response = await fetch("/api/admin/public-projects", { cache: "no-store" });
  return (await readJson<{ projects: PublicProject[] }>(response)).projects;
}

export async function saveAdminProjects(projects: PublicProject[]): Promise<PublicProject[]> {
  const response = await fetch("/api/admin/public-projects", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ projects }),
  });
  const saved = (await readJson<{ projects: PublicProject[] }>(response)).projects;
  primePublicProjects(saved);
  return saved;
}
