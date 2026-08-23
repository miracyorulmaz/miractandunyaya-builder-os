import { ArrowLeft } from "lucide-react";
import { Link } from "../app/navigation";
import { useContentMetadata } from "../app/publicMetadata";
import { usePageTitle } from "../app/usePageTitle";
import { usePublicContent, type PublicContentKind } from "../data/publicContentRepository";

function formatDate(value?: string) {
  if (!value) return undefined;
  return new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "long", year: "numeric" }).format(new Date(`${value}T12:00:00`));
}

export function PublicContentDetailPage({ kind, slug }: { kind: PublicContentKind; slug: string }) {
  const { entries, status } = usePublicContent(kind);
  const entry = entries.find((candidate) => candidate.slug === slug);
  const basePath = kind === "writing" ? "/yazilar" : "/ders-notlari";
  const listLabel = kind === "writing" ? "Araştırma yazıları" : "Ders notları";
  usePageTitle(entry?.title ?? (status === "loading" ? "İçerik yükleniyor" : "İçerik bulunamadı"));
  useContentMetadata(entry, `${basePath}/${slug}`, status === "ready" && !entry);

  if (status === "loading") return <main id="main-content" className="public-main public-page public-content-state" tabIndex={-1} aria-live="polite"><h1>İçerik yükleniyor…</h1></main>;
  if (status === "error") return <main id="main-content" className="public-main public-page public-content-state" tabIndex={-1}><h1>İçerik şu anda açılamıyor.</h1><p>Biraz sonra yeniden deneyebilirsin.</p><Link className="public-text-link" to={basePath}><ArrowLeft aria-hidden="true" /> {listLabel} sayfasına dön</Link></main>;
  if (!entry) return <main id="main-content" className="public-main public-page public-content-state" tabIndex={-1}><p className="public-kicker">/ 404</p><h1>Bu içerik yayında değil.</h1><p>Bağlantı değişmiş veya kayıt taslağa alınmış olabilir.</p><Link className="public-text-link" to={basePath}><ArrowLeft aria-hidden="true" /> {listLabel} sayfasına dön</Link></main>;

  const paragraphs = entry.body.split(/\n\s*\n/gu).map((paragraph) => paragraph.trim()).filter(Boolean);
  return (
    <main id="main-content" className="public-main public-page public-content-detail" tabIndex={-1}>
      <header className="public-content-detail__hero">
        <Link className="public-text-link" to={basePath}><ArrowLeft aria-hidden="true" /> {listLabel}</Link>
        <p className="public-kicker">/ {entry.section}</p>
        <h1>{entry.title}</h1>
        <p>{entry.summary}</p>
        <dl aria-label="İçerik bilgileri">
          <div><dt>Tür</dt><dd>{kind === "writing" ? "Araştırma yazısı" : "Ders notu"}</dd></div>
          {entry.term ? <div><dt>Dönem</dt><dd>{entry.term}</dd></div> : null}
          {entry.date ? <div><dt>{kind === "writing" ? "Yayın" : "Güncelleme"}</dt><dd><time dateTime={entry.date}>{formatDate(entry.date)}</time></dd></div> : null}
        </dl>
      </header>
      <article className="public-content-detail__body">
        {paragraphs.map((paragraph, index) => <p key={`${entry.id}-${index}`}>{paragraph}</p>)}
      </article>
      {entry.tags.length ? <ul className="public-content-tags" aria-label="Etiketler">{entry.tags.map((tag) => <li key={tag}>{tag}</li>)}</ul> : null}
    </main>
  );
}
