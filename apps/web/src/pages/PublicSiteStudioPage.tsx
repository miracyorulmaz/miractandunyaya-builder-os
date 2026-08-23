import {
  ArrowDown,
  ArrowUp,
  Check,
  ChevronRight,
  Eye,
  EyeOff,
  Plus,
  Save,
} from "lucide-react";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { usePageTitle } from "../app/usePageTitle";
import { StudioHeader } from "../components/StudioHeader";
import { getAdminProjects, saveAdminProjects } from "../data/publicProjectsRepository";
import type { PublicProject, PublicProjectLink, PublicProjectStatus } from "../data/publicSite";

const statusOptions: Array<{ value: PublicProjectStatus; label: string }> = [
  { value: "live", label: "Canlı" },
  { value: "shipped", label: "Yayınlandı" },
  { value: "prototype", label: "Prototip" },
  { value: "research", label: "Araştırma" },
  { value: "in-progress", label: "Devam ediyor" },
  { value: "case-study-pending", label: "Vaka anlatısı bekliyor" },
];

type LoadState = "loading" | "ready" | "error";
type SaveState = "idle" | "saving" | "saved" | "error";

const fieldErrors: Record<string, string> = {
  name: "Proje adını yaz.",
  label: "Kısa etiketi yaz.",
  description: "Proje açıklamasını yaz.",
  outcome: "Doğrulanabilir sonucu veya mevcut durumu yaz.",
  statusLabel: "Ziyaretçinin göreceği durum metnini yaz.",
  detailPath: "Vaka yolu /calismalar/ ile başlamalı.",
  liveUrl: "Canlı site için geçerli bir HTTPS adresi gir.",
  repositoryUrl: "Kaynak kodu için geçerli bir HTTPS adresi gir.",
};

function FieldError({ field, active }: { field: string; active: boolean }) {
  return active ? <span className="studio-field-error" id={`${field}-error`} role="alert">{fieldErrors[field]}</span> : null;
}

function newProject(): PublicProject {
  return {
    id: `project-${crypto.randomUUID()}`,
    published: false,
    name: "",
    label: "",
    description: "",
    outcome: "",
    tags: [],
    status: "in-progress",
    statusLabel: "Taslak",
  };
}

function getLink(project: PublicProject, kind: PublicProjectLink["kind"]) {
  return project.links?.find((link) => link.kind === kind)?.href ?? "";
}

function withLink(project: PublicProject, kind: PublicProjectLink["kind"], href: string): PublicProject {
  const otherLinks = (project.links ?? []).filter((link) => link.kind !== kind);
  const trimmedHref = href.trim();
  const links = trimmedHref
    ? [...otherLinks, { label: kind === "live" ? "Canlı site" : "Kaynak kodu", href: trimmedHref, kind }]
    : otherLinks;
  return { ...project, links: links.length ? links : undefined };
}

function invalidProject(project: PublicProject) {
  if (!project.name.trim()) return "name";
  if (!project.label.trim()) return "label";
  if (!project.description.trim()) return "description";
  if (!project.outcome.trim()) return "outcome";
  if (!project.statusLabel.trim()) return "statusLabel";
  if (project.detailPath && !project.detailPath.startsWith("/calismalar/")) return "detailPath";
  const invalidLink = project.links?.find((link) => {
    try { return new URL(link.href).protocol !== "https:"; } catch { return true; }
  });
  return invalidLink?.kind === "live" ? "liveUrl" : invalidLink ? "repositoryUrl" : undefined;
}

export function PublicSiteStudioPage() {
  usePageTitle("Public Site Studio");
  const [projects, setProjects] = useState<PublicProject[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [loadState, setLoadState] = useState<LoadState>("loading");
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const [dirty, setDirty] = useState(false);
  const [errorField, setErrorField] = useState<string>();
  const editorHeadingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    let active = true;
    getAdminProjects()
      .then((nextProjects) => {
        if (!active) return;
        setProjects(nextProjects);
        setSelectedId(nextProjects[0]?.id ?? "");
        setLoadState("ready");
      })
      .catch(() => { if (active) setLoadState("error"); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    const previousColorScheme = root.style.colorScheme;
    root.style.colorScheme = "dark";
    return () => { root.style.colorScheme = previousColorScheme; };
  }, []);

  useEffect(() => {
    const warnOnExit = (event: BeforeUnloadEvent) => {
      if (!dirty) return;
      event.preventDefault();
    };
    window.addEventListener("beforeunload", warnOnExit);
    return () => window.removeEventListener("beforeunload", warnOnExit);
  }, [dirty]);

  const selectedIndex = projects.findIndex((project) => project.id === selectedId);
  const selected = projects[selectedIndex];
  const publishedCount = projects.filter((project) => project.published).length;

  const updateProject = (update: (project: PublicProject) => PublicProject) => {
    setProjects((current) => current.map((project) => project.id === selectedId ? update(project) : project));
    setDirty(true);
    setSaveState("idle");
    setErrorField(undefined);
  };

  const selectProject = (id: string) => {
    setSelectedId(id);
    setErrorField(undefined);
    requestAnimationFrame(() => editorHeadingRef.current?.focus());
  };

  const moveProject = (id: string, direction: -1 | 1) => {
    setProjects((current) => {
      const index = current.findIndex((project) => project.id === id);
      const target = index + direction;
      if (index < 0 || target < 0 || target >= current.length) return current;
      const next = [...current];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
    setDirty(true);
    setSaveState("idle");
  };

  const addProject = () => {
    const project = newProject();
    setProjects((current) => [...current, project]);
    setSelectedId(project.id);
    setDirty(true);
    setSaveState("idle");
    requestAnimationFrame(() => editorHeadingRef.current?.focus());
  };

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const invalid = projects.find((project) => invalidProject(project));
    if (invalid) {
      setSelectedId(invalid.id);
      setErrorField(invalidProject(invalid));
      setSaveState("error");
      requestAnimationFrame(() => document.querySelector<HTMLElement>(`[data-field="${invalidProject(invalid)}"]`)?.focus());
      return;
    }

    setSaveState("saving");
    try {
      const saved = await saveAdminProjects(projects);
      setProjects(saved);
      setDirty(false);
      setSaveState("saved");
    } catch {
      setSaveState("error");
    }
  };

  return (
    <div className="studio-shell">
      <a className="studio-skip-link" href="#studio-editor">Düzenleyiciye geç</a>
      <StudioHeader publicPath="/calismalar" />

      <main id="main-content" className="studio-main">
        <section className="studio-intro" aria-labelledby="studio-title">
          <div>
            <p className="studio-kicker"><span className="studio-status-dot" />Public içerik kontrolü</p>
            <h1 id="studio-title">Çalışmalarını seç, sırala ve yayına al.</h1>
          </div>
          <dl className="studio-stats" aria-label="Proje özeti">
            <div><dt>Toplam</dt><dd>{projects.length}</dd></div>
            <div><dt>Yayında</dt><dd>{publishedCount}</dd></div>
            <div><dt>Gizli</dt><dd>{projects.length - publishedCount}</dd></div>
          </dl>
        </section>

        {loadState === "loading" ? <p className="studio-state" role="status">Projeler yükleniyor…</p> : null}
        {loadState === "error" ? (
          <section className="studio-state studio-state--error" role="alert">
            <h2>Proje verisi yüklenemedi.</h2>
            <p>Oturumunu ve API bağlantısını kontrol edip sayfayı yenile.</p>
            <button type="button" onClick={() => window.location.reload()}>Yeniden dene</button>
          </section>
        ) : null}

        {loadState === "ready" ? (
          <form className="studio-workspace" onSubmit={save}>
            <aside className="studio-projects" aria-labelledby="project-list-title">
              <div className="studio-panel-heading">
                <div><p>01 / İçerik sırası</p><h2 id="project-list-title">Projeler</h2></div>
                <button className="studio-icon-button" type="button" onClick={addProject} aria-label="Yeni proje ekle" title="Yeni proje ekle"><Plus aria-hidden="true" /></button>
              </div>
              <ol className="studio-project-list">
                {projects.map((project, index) => (
                  <li key={project.id} data-selected={project.id === selectedId}>
                    <button className="studio-project-choice" type="button" onClick={() => selectProject(project.id)} aria-label={`${project.name || "İsimsiz proje"} projesini düzenle`} aria-pressed={project.id === selectedId}>
                      <span>{String(index + 1).padStart(2, "0")}</span>
                      <span><strong>{project.name || "İsimsiz proje"}</strong><small>{project.published ? "Yayında" : "Gizli taslak"} · {project.statusLabel}</small></span>
                      <ChevronRight aria-hidden="true" />
                    </button>
                    <div className="studio-project-order" aria-label={`${project.name || "İsimsiz proje"} sıralama kontrolleri`}>
                      <button type="button" disabled={index === 0} onClick={() => moveProject(project.id, -1)} aria-label={`${project.name || "İsimsiz proje"} projesini yukarı taşı`}><ArrowUp aria-hidden="true" /></button>
                      <button type="button" disabled={index === projects.length - 1} onClick={() => moveProject(project.id, 1)} aria-label={`${project.name || "İsimsiz proje"} projesini aşağı taşı`}><ArrowDown aria-hidden="true" /></button>
                    </div>
                  </li>
                ))}
              </ol>
              <p className="studio-list-note">Sıra, ana sayfa ve Çalışmalarım sayfasında aynen kullanılır.</p>
            </aside>

            {selected ? (
              <section id="studio-editor" className="studio-editor" aria-labelledby="editor-title">
                <div className="studio-panel-heading studio-panel-heading--editor">
                  <div><p>02 / Proje kaydı</p><h2 id="editor-title" ref={editorHeadingRef} tabIndex={-1}>{selected.name || "İsimsiz proje"}</h2></div>
                  <label className="studio-publish-toggle">
                    <input name="published" type="checkbox" checked={selected.published} onChange={(event) => updateProject((project) => ({ ...project, published: event.target.checked }))} />
                    <span aria-hidden="true" />
                    <strong>{selected.published ? <><Eye aria-hidden="true" /> Yayında</> : <><EyeOff aria-hidden="true" /> Gizli</>}</strong>
                  </label>
                </div>

                <fieldset className="studio-fieldset">
                  <legend>Temel bilgi</legend>
                  <div className="studio-field-grid">
                    <label>Proje adı<input autoComplete="off" name="projectName" data-field="name" aria-describedby={errorField === "name" ? "name-error" : undefined} aria-invalid={errorField === "name"} value={selected.name} onChange={(event) => updateProject((project) => ({ ...project, name: event.target.value }))} /><FieldError field="name" active={errorField === "name"} /></label>
                    <label>Kısa etiket<input autoComplete="off" name="projectLabel" data-field="label" aria-describedby={errorField === "label" ? "label-error" : undefined} aria-invalid={errorField === "label"} value={selected.label} onChange={(event) => updateProject((project) => ({ ...project, label: event.target.value }))} /><FieldError field="label" active={errorField === "label"} /></label>
                  </div>
                  <label>Açıklama<textarea autoComplete="off" name="projectDescription" data-field="description" aria-describedby={errorField === "description" ? "description-error" : undefined} aria-invalid={errorField === "description"} rows={5} value={selected.description} onChange={(event) => updateProject((project) => ({ ...project, description: event.target.value }))} /><FieldError field="description" active={errorField === "description"} /></label>
                  <label>Doğrulanabilir sonuç<input autoComplete="off" name="projectOutcome" data-field="outcome" aria-describedby={errorField === "outcome" ? "outcome-error" : undefined} aria-invalid={errorField === "outcome"} value={selected.outcome} onChange={(event) => updateProject((project) => ({ ...project, outcome: event.target.value }))} /><FieldError field="outcome" active={errorField === "outcome"} /></label>
                </fieldset>

                <fieldset className="studio-fieldset">
                  <legend>Durum ve teknoloji</legend>
                  <div className="studio-field-grid studio-field-grid--three">
                    <label>Durum<select autoComplete="off" name="projectStatus" value={selected.status} onChange={(event) => updateProject((project) => ({ ...project, status: event.target.value as PublicProjectStatus }))}>{statusOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select></label>
                    <label>Görünen durum<input autoComplete="off" name="projectStatusLabel" data-field="statusLabel" aria-describedby={errorField === "statusLabel" ? "statusLabel-error" : undefined} aria-invalid={errorField === "statusLabel"} value={selected.statusLabel} onChange={(event) => updateProject((project) => ({ ...project, statusLabel: event.target.value }))} /><FieldError field="statusLabel" active={errorField === "statusLabel"} /></label>
                    <label>Teknolojiler<input autoComplete="off" name="projectTags" value={selected.tags.join(", ")} onChange={(event) => updateProject((project) => ({ ...project, tags: event.target.value.split(",").map((tag) => tag.trim()).filter(Boolean).slice(0, 8) }))} aria-describedby="tags-help" /></label>
                  </div>
                  <p id="tags-help" className="studio-help">Virgülle ayır. En fazla 8 teknoloji gösterilir.</p>
                </fieldset>

                <fieldset className="studio-fieldset">
                  <legend>Kanıt ve yönlendirme</legend>
                  <div className="studio-field-grid">
                    <label>Canlı site URL’si<input autoComplete="off" name="liveUrl" spellCheck={false} data-field="liveUrl" aria-describedby={errorField === "liveUrl" ? "liveUrl-error" : undefined} aria-invalid={errorField === "liveUrl"} inputMode="url" type="url" placeholder="https://…" value={getLink(selected, "live")} onChange={(event) => updateProject((project) => withLink(project, "live", event.target.value))} /><FieldError field="liveUrl" active={errorField === "liveUrl"} /></label>
                    <label>GitHub URL’si<input autoComplete="off" name="repositoryUrl" spellCheck={false} data-field="repositoryUrl" aria-describedby={errorField === "repositoryUrl" ? "repositoryUrl-error" : undefined} aria-invalid={errorField === "repositoryUrl"} inputMode="url" type="url" placeholder="https://github.com/…" value={getLink(selected, "repository")} onChange={(event) => updateProject((project) => withLink(project, "repository", event.target.value))} /><FieldError field="repositoryUrl" active={errorField === "repositoryUrl"} /></label>
                  </div>
                  <label>Site içi vaka yolu <span>· isteğe bağlı</span><input autoComplete="off" name="detailPath" spellCheck={false} data-field="detailPath" aria-describedby={errorField === "detailPath" ? "detailPath-error" : undefined} aria-invalid={errorField === "detailPath"} placeholder="/calismalar/proje-adi" value={selected.detailPath ?? ""} onChange={(event) => updateProject((project) => ({ ...project, detailPath: event.target.value.trim() || undefined }))} /><FieldError field="detailPath" active={errorField === "detailPath"} /></label>
                  <p className="studio-help">Olmayan vaka sayfası için yol ekleme; boşsa kanıt bağlantıları gösterilir.</p>
                </fieldset>

                <footer className="studio-savebar">
                  <p aria-live="polite">
                    {saveState === "saving" ? "Değişiklikler kaydediliyor…" : null}
                    {saveState === "saved" ? <><Check aria-hidden="true" /> Değişiklikler kaydedildi.</> : null}
                    {saveState === "error" && !errorField ? "Kaydetme başarısız. Bağlantıyı kontrol edip yeniden dene." : null}
                    {saveState === "idle" && dirty ? "Kaydedilmemiş değişiklikler var." : null}
                    {saveState === "idle" && !dirty ? "Tüm değişiklikler kayıtlı." : null}
                  </p>
                  <button className="studio-save-button" type="submit" disabled={!dirty || saveState === "saving"}><Save aria-hidden="true" />{saveState === "saving" ? "Kaydediliyor…" : "Değişiklikleri kaydet"}</button>
                </footer>
              </section>
            ) : (
              <section className="studio-editor studio-editor--empty"><h2>Henüz proje yok.</h2><button type="button" onClick={addProject}><Plus aria-hidden="true" /> İlk projeyi ekle</button></section>
            )}
          </form>
        ) : null}
      </main>
    </div>
  );
}
