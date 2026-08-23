import { ArrowDown, ArrowUp, Check, ChevronRight, Eye, EyeOff, Plus, Save } from "lucide-react";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { usePageTitle } from "../app/usePageTitle";
import { StudioHeader } from "../components/StudioHeader";
import {
  getAdminContent,
  saveAdminContent,
  type PublicContentEntry,
  type PublicContentKind,
} from "../data/publicContentRepository";

const copy = {
  writing: {
    pageTitle: "Araştırma Yazıları Studio",
    publicPath: "/yazilar",
    kicker: "Araştırma yayın kontrolü",
    title: "Araştırma yazılarını hazırla ve yayına al.",
    plural: "Araştırma yazıları",
    singular: "yazı",
    sectionLabel: "Araştırma alanı",
    sectionPlaceholder: "Yapay zekâ · ürün · otomasyon",
    termLabel: "",
    dateLabel: "Yayın tarihi",
    bodyLabel: "Yazı metni",
    bodyHelp: "Düz metin kullan. Boş bıraktığın her satır aralığı public sayfada yeni paragraf oluşturur.",
  },
  note: {
    pageTitle: "Ders Notları Studio",
    publicPath: "/ders-notlari",
    kicker: "Ders notu yayın kontrolü",
    title: "Ders notlarını düzenle ve yayına al.",
    plural: "Ders notları",
    singular: "not",
    sectionLabel: "Ders",
    sectionPlaceholder: "Yönetim Bilişim Sistemleri",
    termLabel: "Dönem / sınıf",
    dateLabel: "Güncelleme tarihi",
    bodyLabel: "Not metni",
    bodyHelp: "Düz metin kullan. Boş bıraktığın her satır aralığı public sayfada yeni paragraf oluşturur.",
  },
} as const;

type LoadState = "loading" | "ready" | "error";
type SaveState = "idle" | "saving" | "saved" | "error";

function slugify(value: string) {
  return value.toLocaleLowerCase("tr-TR")
    .replaceAll("ı", "i").replaceAll("ş", "s").replaceAll("ğ", "g").replaceAll("ü", "u").replaceAll("ö", "o").replaceAll("ç", "c")
    .normalize("NFD").replace(/[\u0300-\u036f]/gu, "")
    .replace(/[^a-z0-9]+/gu, "-").replace(/^-+|-+$/gu, "").slice(0, 100);
}

function newEntry(kind: PublicContentKind): PublicContentEntry {
  return { id: `${kind}-${crypto.randomUUID()}`, kind, published: false, title: "", slug: "", section: "", summary: "", body: "", tags: [] };
}

function invalidField(entry: PublicContentEntry) {
  if (!entry.published) return undefined;
  if (!entry.title.trim()) return "title";
  if (!entry.slug.trim() || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/u.test(entry.slug)) return "slug";
  if (!entry.section.trim()) return "section";
  if (!entry.summary.trim()) return "summary";
  if (!entry.body.trim()) return "body";
  return undefined;
}

const errors: Record<string, string> = {
  title: "Başlığı yaz.",
  slug: "Küçük harf, rakam ve tirelerden oluşan geçerli bir kısa ad yaz.",
  section: "İçeriğin ait olduğu alanı yaz.",
  summary: "Public listede görünecek özeti yaz.",
  body: "İçerik metnini yaz.",
};

export function PublicContentStudioPage({ kind }: { kind: PublicContentKind }) {
  const labels = copy[kind];
  usePageTitle(labels.pageTitle);
  const [entries, setEntries] = useState<PublicContentEntry[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [loadState, setLoadState] = useState<LoadState>("loading");
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const [dirty, setDirty] = useState(false);
  const [errorField, setErrorField] = useState<string>();
  const editorHeadingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    let active = true;
    getAdminContent(kind)
      .then((next) => { if (active) { setEntries(next); setSelectedId(next[0]?.id ?? ""); setLoadState("ready"); } })
      .catch(() => { if (active) setLoadState("error"); });
    return () => { active = false; };
  }, [kind]);

  useEffect(() => {
    const previous = document.documentElement.style.colorScheme;
    document.documentElement.style.colorScheme = "dark";
    return () => { document.documentElement.style.colorScheme = previous; };
  }, []);

  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => { if (dirty) event.preventDefault(); };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const selectedIndex = entries.findIndex((entry) => entry.id === selectedId);
  const selected = entries[selectedIndex];
  const publishedCount = entries.filter((entry) => entry.published).length;

  const updateEntry = (update: (entry: PublicContentEntry) => PublicContentEntry) => {
    setEntries((current) => current.map((entry) => entry.id === selectedId ? update(entry) : entry));
    setDirty(true); setSaveState("idle"); setErrorField(undefined);
  };

  const selectEntry = (id: string) => {
    setSelectedId(id); setErrorField(undefined);
    requestAnimationFrame(() => editorHeadingRef.current?.focus());
  };

  const addEntry = () => {
    const entry = newEntry(kind);
    setEntries((current) => [...current, entry]); setSelectedId(entry.id); setDirty(true); setSaveState("idle");
    requestAnimationFrame(() => editorHeadingRef.current?.focus());
  };

  const moveEntry = (id: string, direction: -1 | 1) => {
    setEntries((current) => {
      const index = current.findIndex((entry) => entry.id === id); const target = index + direction;
      if (index < 0 || target < 0 || target >= current.length) return current;
      const next = [...current]; [next[index], next[target]] = [next[target], next[index]]; return next;
    });
    setDirty(true); setSaveState("idle");
  };

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const invalid = entries.find((entry) => invalidField(entry));
    const duplicate = entries.find((entry, index) => entry.slug && entries.findIndex((candidate) => candidate.slug === entry.slug) !== index);
    if (invalid || duplicate) {
      const target = invalid ?? duplicate!;
      const field = invalid ? invalidField(invalid) : "slug";
      setSelectedId(target.id); setErrorField(field); setSaveState("error");
      requestAnimationFrame(() => document.querySelector<HTMLElement>(`[data-field="${field}"]`)?.focus());
      return;
    }
    setSaveState("saving");
    try {
      const saved = await saveAdminContent(kind, entries);
      setEntries(saved); setDirty(false); setSaveState("saved");
    } catch { setSaveState("error"); }
  };

  return (
    <div className="studio-shell">
      <a className="studio-skip-link" href="#studio-editor">Düzenleyiciye geç</a>
      <StudioHeader publicPath={labels.publicPath} />
      <main id="main-content" className="studio-main">
        <section className="studio-intro" aria-labelledby="studio-title">
          <div><p className="studio-kicker"><span className="studio-status-dot" />{labels.kicker}</p><h1 id="studio-title">{labels.title}</h1></div>
          <dl className="studio-stats" aria-label={`${labels.plural} özeti`}>
            <div><dt>Toplam</dt><dd>{entries.length}</dd></div><div><dt>Yayında</dt><dd>{publishedCount}</dd></div><div><dt>Taslak</dt><dd>{entries.length - publishedCount}</dd></div>
          </dl>
        </section>

        {loadState === "loading" ? <p className="studio-state" role="status">{labels.plural} yükleniyor…</p> : null}
        {loadState === "error" ? <section className="studio-state studio-state--error" role="alert"><h2>İçerikler yüklenemedi.</h2><p>Oturumunu ve API bağlantısını kontrol edip sayfayı yenile.</p><button type="button" onClick={() => window.location.reload()}>Yeniden dene</button></section> : null}

        {loadState === "ready" ? (
          <form className="studio-workspace" onSubmit={save}>
            <aside className="studio-projects" aria-labelledby="content-list-title">
              <div className="studio-panel-heading"><div><p>01 / Yayın sırası</p><h2 id="content-list-title">{labels.plural}</h2></div><button className="studio-icon-button" type="button" onClick={addEntry} aria-label={`Yeni ${labels.singular} ekle`}><Plus aria-hidden="true" /></button></div>
              <ol className="studio-project-list">
                {entries.map((entry, index) => <li key={entry.id} data-selected={entry.id === selectedId}>
                  <button className="studio-project-choice" type="button" onClick={() => selectEntry(entry.id)} aria-label={`${entry.title || `İsimsiz ${labels.singular}`} kaydını düzenle`} aria-pressed={entry.id === selectedId}><span>{String(index + 1).padStart(2, "0")}</span><span><strong>{entry.title || `İsimsiz ${labels.singular}`}</strong><small>{entry.published ? "Yayında" : "Gizli taslak"} · {entry.section || "Alan bekliyor"}</small></span><ChevronRight aria-hidden="true" /></button>
                  <div className="studio-project-order" aria-label={`${entry.title || `İsimsiz ${labels.singular}`} sıralama kontrolleri`}><button type="button" disabled={index === 0} onClick={() => moveEntry(entry.id, -1)} aria-label="Yukarı taşı"><ArrowUp aria-hidden="true" /></button><button type="button" disabled={index === entries.length - 1} onClick={() => moveEntry(entry.id, 1)} aria-label="Aşağı taşı"><ArrowDown aria-hidden="true" /></button></div>
                </li>)}
              </ol>
              <p className="studio-list-note">Buradaki sıra public listeye aynen yansır. Taslak kayıtlar dışarıdan görünmez.</p>
            </aside>

            {selected ? <section id="studio-editor" className="studio-editor" aria-labelledby="editor-title">
              <div className="studio-panel-heading studio-panel-heading--editor"><div><p>02 / İçerik kaydı</p><h2 id="editor-title" ref={editorHeadingRef} tabIndex={-1}>{selected.title || `İsimsiz ${labels.singular}`}</h2></div><label className="studio-publish-toggle"><input name="published" type="checkbox" checked={selected.published} onChange={(event) => updateEntry((entry) => ({ ...entry, published: event.target.checked }))} /><span aria-hidden="true" /><strong>{selected.published ? <><Eye aria-hidden="true" /> Yayında</> : <><EyeOff aria-hidden="true" /> Taslak</>}</strong></label></div>

              <fieldset className="studio-fieldset"><legend>Kimlik ve adres</legend>
                <div className="studio-field-grid"><label>Başlık<input name="contentTitle" autoComplete="off" data-field="title" aria-invalid={errorField === "title"} aria-describedby={errorField === "title" ? "content-title-error" : undefined} value={selected.title} onChange={(event) => updateEntry((entry) => ({ ...entry, title: event.target.value, slug: !entry.slug || entry.slug === slugify(entry.title) ? slugify(event.target.value) : entry.slug }))} />{errorField === "title" ? <span id="content-title-error" className="studio-field-error" role="alert">{errors.title}</span> : null}</label>
                  <label>URL kısa adı<input name="contentSlug" autoComplete="off" spellCheck={false} data-field="slug" aria-invalid={errorField === "slug"} aria-describedby={errorField === "slug" ? "content-slug-error slug-help" : "slug-help"} value={selected.slug} onChange={(event) => updateEntry((entry) => ({ ...entry, slug: slugify(event.target.value) }))} />{errorField === "slug" ? <span id="content-slug-error" className="studio-field-error" role="alert">{errors.slug}</span> : null}</label></div>
                <p id="slug-help" className="studio-help">Public adres: {labels.publicPath}/{selected.slug || "kisa-ad"}</p>
                <div className="studio-field-grid"><label>{labels.sectionLabel}<input name="contentSection" autoComplete="off" placeholder={labels.sectionPlaceholder} data-field="section" aria-invalid={errorField === "section"} aria-describedby={errorField === "section" ? "content-section-error" : undefined} value={selected.section} onChange={(event) => updateEntry((entry) => ({ ...entry, section: event.target.value }))} />{errorField === "section" ? <span id="content-section-error" className="studio-field-error" role="alert">{errors.section}</span> : null}</label>
                  {labels.termLabel ? <label>{labels.termLabel} <span>· isteğe bağlı</span><input name="contentTerm" autoComplete="off" value={selected.term ?? ""} onChange={(event) => updateEntry((entry) => ({ ...entry, term: event.target.value || undefined }))} /></label> : <label>{labels.dateLabel} <span>· isteğe bağlı</span><input name="contentDate" type="date" value={selected.date ?? ""} onChange={(event) => updateEntry((entry) => ({ ...entry, date: event.target.value || undefined }))} /></label>}
                </div>
              </fieldset>

              <fieldset className="studio-fieldset"><legend>Public içerik</legend>
                <label>Özet<textarea name="contentSummary" rows={3} data-field="summary" aria-invalid={errorField === "summary"} aria-describedby={errorField === "summary" ? "content-summary-error summary-help" : "summary-help"} value={selected.summary} onChange={(event) => updateEntry((entry) => ({ ...entry, summary: event.target.value }))} />{errorField === "summary" ? <span id="content-summary-error" className="studio-field-error" role="alert">{errors.summary}</span> : null}</label><p id="summary-help" className="studio-help">Liste kartında ve arama motoru açıklamasında kullanılır.</p>
                <label>{labels.bodyLabel}<textarea className="studio-body-editor" name="contentBody" rows={14} data-field="body" aria-invalid={errorField === "body"} aria-describedby={errorField === "body" ? "content-body-error body-help" : "body-help"} value={selected.body} onChange={(event) => updateEntry((entry) => ({ ...entry, body: event.target.value }))} />{errorField === "body" ? <span id="content-body-error" className="studio-field-error" role="alert">{errors.body}</span> : null}</label><p id="body-help" className="studio-help">{labels.bodyHelp}</p>
                <label>Etiketler <span>· isteğe bağlı</span><input name="contentTags" autoComplete="off" value={selected.tags.join(", ")} onChange={(event) => updateEntry((entry) => ({ ...entry, tags: event.target.value.split(",").map((tag) => tag.trim()).filter(Boolean).slice(0, 10) }))} aria-describedby="content-tags-help" /></label><p id="content-tags-help" className="studio-help">Virgülle ayır. En fazla 10 etiket.</p>
                {labels.termLabel ? <label>{labels.dateLabel} <span>· isteğe bağlı</span><input name="contentDate" type="date" value={selected.date ?? ""} onChange={(event) => updateEntry((entry) => ({ ...entry, date: event.target.value || undefined }))} /></label> : null}
              </fieldset>

              <footer className="studio-savebar"><p aria-live="polite">{saveState === "saving" ? "Değişiklikler kaydediliyor…" : null}{saveState === "saved" ? <><Check aria-hidden="true" /> Değişiklikler kaydedildi.</> : null}{saveState === "error" && !errorField ? "Kaydetme başarısız. Bağlantıyı kontrol edip yeniden dene." : null}{saveState === "idle" && dirty ? "Kaydedilmemiş değişiklikler var." : null}{saveState === "idle" && !dirty ? "Tüm değişiklikler kayıtlı." : null}</p><button className="studio-save-button" type="submit" disabled={!dirty || saveState === "saving"}><Save aria-hidden="true" />{saveState === "saving" ? "Kaydediliyor…" : "Değişiklikleri kaydet"}</button></footer>
            </section> : <section id="studio-editor" className="studio-editor studio-editor--empty"><h2>Henüz {labels.singular} yok.</h2><button type="button" onClick={addEntry}><Plus aria-hidden="true" /> İlk {labels.singular} kaydını ekle</button></section>}
          </form>
        ) : null}
      </main>
    </div>
  );
}
