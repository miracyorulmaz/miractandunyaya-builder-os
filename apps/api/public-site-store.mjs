import { randomBytes } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";

const projectStatuses = new Set(["live", "shipped", "prototype", "research", "in-progress", "case-study-pending"]);
const linkKinds = new Set(["live", "repository"]);
const contentKinds = new Set(["writing", "note"]);

export const seedPublicProjects = [
  {
    id: "digital-worker-poc",
    published: true,
    name: "Adaptive Professional Digital Worker",
    label: "Finance Specialist PoC",
    description: "Sentetik finans verisini izinli deterministik araçlarla analiz eden; kanıta dayalı rapor, değerlendirme, yetkinlik evrimi ve sürümlü profesyonel hafıza üreten rol tabanlı dijital çalışan PoC’u.",
    outcome: "110/110 test · PASS WITH LIMITATIONS",
    tags: ["Python", "FastAPI", "LangGraph", "PostgreSQL"],
    status: "prototype",
    statusLabel: "Doğrulanmış PoC",
    links: [{ label: "GitHub reposu", href: "https://github.com/miracyorulmaz/digital-worker-poc", kind: "repository" }],
  },
  {
    id: "juventus-academy-ankara",
    published: true,
    name: "Juventus Academy Ankara",
    label: "Futbol akademisi platformu",
    description: "Public siteyi, kayıt başvuru akışını ve Supabase tabanlı içerik yönetimini aynı üründe birleştiren futbol akademisi platformu.",
    outcome: "Canlı ürün · içerik yönetimi ve başvuru akışı",
    tags: ["Next.js", "TypeScript", "Supabase"],
    status: "live",
    statusLabel: "Canlı",
    detailPath: "/calismalar/juventus-academy-ankara",
    links: [
      { label: "Canlı site", href: "https://www.juventusacademyankara.com/", kind: "live" },
      { label: "Kaynak kodu", href: "https://github.com/miracyorulmaz/Juventus", kind: "repository" },
    ],
  },
  {
    id: "ybs-vault",
    published: true,
    name: "YBS Vault",
    label: "Ders notu arşivi prototipi",
    description: "Sınıf, dönem, ders ve seçmeli ders katmanlarında gezinmeyi araştıran; mock veriyle çalışan frontend prototipi.",
    outcome: "Frontend prototipi · backend bağlı değil",
    tags: ["React", "Vite", "Tailwind CSS"],
    status: "prototype",
    statusLabel: "Prototip",
    links: [
      { label: "Canlı prototip", href: "https://ybs-vault-beta.vercel.app/", kind: "live" },
      { label: "Kaynak kodu", href: "https://github.com/miracyorulmaz/ybs-vault", kind: "repository" },
    ],
  },
  {
    id: "educhain",
    published: true,
    name: "EduChain",
    label: "Akademik güven altyapısı",
    description: "Not ve sertifika kayıtlarını doğrulanabilir hâle getirmeyi hedefleyen blockchain temelli ürün çalışması.",
    outcome: "Hackathon · ürün ve sistem tasarımı",
    tags: ["Blockchain", "Product", "Web"],
    status: "case-study-pending",
    statusLabel: "Vaka anlatısı bekliyor",
  },
  {
    id: "kastonom",
    published: true,
    name: "Kastonom",
    label: "Takım üretimi",
    description: "Belirsiz bir problem alanını ekipçe parçalayıp sunulabilir bir ürüne dönüştürdüğümüz hackathon çalışması.",
    outcome: "Hackathon · uçtan uca prototipleme",
    tags: ["MVP", "Takım", "Prototip"],
    status: "case-study-pending",
    statusLabel: "Vaka anlatısı bekliyor",
  },
];

export const seedPublicWriting = [];
export const seedPublicNotes = [];

function clone(value) {
  return structuredClone(value);
}

function isHttpsUrl(value) {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

function isBoundedString(value, maximum, { required = true } = {}) {
  return typeof value === "string" && value.length <= maximum && (!required || value.trim().length > 0);
}

export function projectsAreValid(projects) {
  if (!Array.isArray(projects) || projects.length > 50) return false;
  const ids = new Set();
  for (const project of projects) {
    if (!project || typeof project !== "object" || Array.isArray(project)) return false;
    if (!isBoundedString(project.id, 80) || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/u.test(project.id) || ids.has(project.id)) return false;
    ids.add(project.id);
    if (typeof project.published !== "boolean"
      || !isBoundedString(project.name, 160)
      || !isBoundedString(project.label, 160)
      || !isBoundedString(project.description, 1_200)
      || !isBoundedString(project.outcome, 300)
      || !projectStatuses.has(project.status)
      || !isBoundedString(project.statusLabel, 100)
      || !Array.isArray(project.tags)
      || project.tags.length > 8
      || project.tags.some((tag) => !isBoundedString(tag, 40))) return false;
    if (project.detailPath !== undefined
      && (!isBoundedString(project.detailPath, 240) || !project.detailPath.startsWith("/calismalar/"))) return false;
    if (project.links !== undefined) {
      if (!Array.isArray(project.links) || project.links.length > 4) return false;
      if (project.links.some((link) => !link || typeof link !== "object"
        || !isBoundedString(link.label, 100)
        || !isBoundedString(link.href, 2_048)
        || !isHttpsUrl(link.href)
        || !linkKinds.has(link.kind))) return false;
    }
  }
  return true;
}

export function contentEntriesAreValid(entries, expectedKind) {
  if (!contentKinds.has(expectedKind) || !Array.isArray(entries) || entries.length > 200) return false;
  const ids = new Set();
  const slugs = new Set();
  for (const entry of entries) {
    if (!entry || typeof entry !== "object" || Array.isArray(entry)) return false;
    if (!isBoundedString(entry.id, 80) || ids.has(entry.id)) return false;
    if (!isBoundedString(entry.slug, 100, { required: entry.published })
      || (entry.slug && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/u.test(entry.slug))
      || (entry.slug && slugs.has(entry.slug))) return false;
    ids.add(entry.id);
    slugs.add(entry.slug);
    if (entry.kind !== expectedKind
      || typeof entry.published !== "boolean"
      || !isBoundedString(entry.title, 180, { required: entry.published })
      || !isBoundedString(entry.section, 120, { required: entry.published })
      || !isBoundedString(entry.summary, 500, { required: entry.published })
      || !isBoundedString(entry.body, 50_000, { required: entry.published })
      || !Array.isArray(entry.tags)
      || entry.tags.length > 10
      || entry.tags.some((tag) => !isBoundedString(tag, 40))) return false;
    if (entry.date !== undefined && (!isBoundedString(entry.date, 10) || !/^\d{4}-\d{2}-\d{2}$/u.test(entry.date))) return false;
    if (entry.term !== undefined && !isBoundedString(entry.term, 80, { required: false })) return false;
  }
  return true;
}

function createFilePublicSiteStore(rootDirectory) {
  const dataPath = resolve(rootDirectory, ".data/public-site.json");

  async function readData() {
    try {
      const data = JSON.parse(await readFile(dataPath, "utf8"));
      return {
        projects: projectsAreValid(data.projects) ? data.projects : clone(seedPublicProjects),
        writing: contentEntriesAreValid(data.writing, "writing") ? data.writing : clone(seedPublicWriting),
        notes: contentEntriesAreValid(data.notes, "note") ? data.notes : clone(seedPublicNotes),
      };
    } catch (error) {
      if (error && typeof error === "object" && "code" in error && error.code === "ENOENT") {
        return { projects: clone(seedPublicProjects), writing: [], notes: [] };
      }
      throw error;
    }
  }

  async function writeData(data) {
    const next = { ...data, updatedAt: new Date().toISOString() };
    await mkdir(dirname(dataPath), { recursive: true });
    const temporaryPath = `${dataPath}.${randomBytes(6).toString("hex")}.tmp`;
    await writeFile(temporaryPath, JSON.stringify(next, null, 2), "utf8");
    await rename(temporaryPath, dataPath);
  }

  return {
    async getProjects({ includeDrafts = false } = {}) {
      const { projects } = await readData();
      return clone(includeDrafts ? projects : projects.filter((project) => project.published));
    },
    async replaceProjects(projects) {
      const data = await readData();
      await writeData({ ...data, projects: clone(projects) });
      return clone(projects);
    },
    async getContent(kind, { includeDrafts = false } = {}) {
      const data = await readData();
      const entries = kind === "writing" ? data.writing : data.notes;
      return clone(includeDrafts ? entries : entries.filter((entry) => entry.published));
    },
    async replaceContent(kind, entries) {
      const data = await readData();
      await writeData({ ...data, [kind === "writing" ? "writing" : "notes"]: clone(entries) });
      return clone(entries);
    },
  };
}

function createPostgresPublicSiteStore(sql) {
  async function readProjects() {
    const rows = await sql.query("SELECT data FROM public_site_state WHERE key = 'projects'");
    const projects = rows[0]?.data?.projects;
    return projectsAreValid(projects) ? projects : clone(seedPublicProjects);
  }

  return {
    async getProjects({ includeDrafts = false } = {}) {
      const projects = await readProjects();
      return clone(includeDrafts ? projects : projects.filter((project) => project.published));
    },
    async replaceProjects(projects) {
      await sql.query(
        `INSERT INTO public_site_state (key, data, version, updated_at)
         VALUES ('projects', $1::jsonb, 1, now())
         ON CONFLICT (key) DO UPDATE
         SET data = EXCLUDED.data, version = public_site_state.version + 1, updated_at = now()`,
        [JSON.stringify({ projects })],
      );
      return clone(projects);
    },
    async getContent(kind, { includeDrafts = false } = {}) {
      const key = kind === "writing" ? "writing" : "notes";
      const rows = await sql.query("SELECT data FROM public_site_state WHERE key = $1", [key]);
      const entries = rows[0]?.data?.entries;
      const safeEntries = contentEntriesAreValid(entries, kind) ? entries : [];
      return clone(includeDrafts ? safeEntries : safeEntries.filter((entry) => entry.published));
    },
    async replaceContent(kind, entries) {
      const key = kind === "writing" ? "writing" : "notes";
      await sql.query(
        `INSERT INTO public_site_state (key, data, version, updated_at)
         VALUES ($1, $2::jsonb, 1, now())
         ON CONFLICT (key) DO UPDATE
         SET data = EXCLUDED.data, version = public_site_state.version + 1, updated_at = now()`,
        [key, JSON.stringify({ entries })],
      );
      return clone(entries);
    },
  };
}

export function createPublicSiteStore(rootDirectory, sql) {
  return sql ? createPostgresPublicSiteStore(sql) : createFilePublicSiteStore(rootDirectory);
}
