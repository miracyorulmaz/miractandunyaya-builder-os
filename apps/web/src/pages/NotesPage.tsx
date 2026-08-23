import { ArrowRight, BookOpen, ExternalLink, FolderOpen } from "lucide-react";
import { Link } from "../app/navigation";
import { usePageTitle } from "../app/usePageTitle";
import { noteCollections } from "../data/publicSite";
import { usePublicProjects } from "../data/publicProjectsRepository";
import { usePublicContent } from "../data/publicContentRepository";

export function NotesPage() {
  usePageTitle("YBS ders notlarım");
  const publicProjects = usePublicProjects();
  const { entries, status } = usePublicContent("note");
  const hasEntries = entries.length > 0;
  const ybsVault = publicProjects.find((project) => project.name === "YBS Vault");

  return (
    <main id="main-content" className="public-main public-page" tabIndex={-1}>
      <header className="public-page-hero">
        <p className="public-kicker">/ ybs bilgi arşivi</p>
        <h1>{hasEntries ? <>Derslerden kalanları <span className="accent-text">kullanılabilir bilgiye.</span></> : <>Henüz yayınlanmış not yok; <span className="accent-text">koleksiyon planı hazır.</span></>}</h1>
        <p>{hasEntries ? "YBS derslerinden kişisel çalışma notları; ders ve dönem bağlamıyla düzenlenmiş bir arşiv." : "Bu alan, YBS notlarını yazılım, veri ve yönetim eksenlerinde düzenlemek için ayrıldı. Aşağıdaki başlıklar içerik değil, planlanan koleksiyonlardır."}</p>
      </header>

      {status === "error" ? <p className="public-content-inline-state" role="status">Not arşivi şu anda alınamadı; koleksiyon planı gösteriliyor.</p> : null}
      <section className="notes-system" aria-label="Ders notu koleksiyonları">
        <div className="notes-system__status">
          <div><BookOpen aria-hidden="true" /><span><strong>{entries.length} yayınlanmış not</strong><small>{hasEntries ? "Public arşiv açık" : "Koleksiyon yapısı hazırlanıyor"}</small></span></div>
          <span>{hasEntries ? `${new Set(entries.map((entry) => entry.section)).size} ders alanı` : `${noteCollections.length} planlanan konu alanı`}</span>
        </div>
        <div className="notes-system__folders">
          {hasEntries ? entries.map((entry) => <article key={entry.id}><BookOpen aria-hidden="true" /><span>{entry.section}</span><h2><Link to={`/ders-notlari/${entry.slug}`}>{entry.title}</Link></h2><p>{entry.summary}</p><small>{entry.term || (entry.date ? `Güncellendi · ${entry.date}` : "Ders notu")}</small></article>) : noteCollections.map((collection) => (
            <article key={collection.code}>
              <FolderOpen aria-hidden="true" />
              <span>{collection.code}</span>
              <h2>{collection.title}</h2>
              <p>{collection.description}</p>
              <small>Planlanan koleksiyon</small>
            </article>
          ))}
        </div>
      </section>

      {ybsVault?.links ? (
        <aside className="notes-evidence" aria-labelledby="notes-evidence-title">
          <div>
            <p className="public-kicker">İlgili prototip</p>
            <h2 id="notes-evidence-title">YBS Vault</h2>
            <p>Ders notu gezinme yapısını araştıran bu frontend prototipi mock veri kullanıyor; gerçek not arşivi veya bağlı backend sunmuyor.</p>
          </div>
          <div className="notes-evidence__links">
            {ybsVault.links.map((link) => (
              <a href={link.href} key={link.href} target="_blank" rel="noreferrer">{link.label} <ExternalLink aria-hidden="true" /></a>
            ))}
          </div>
        </aside>
      ) : null}

      <div className="notes-disclaimer">
        <p><strong>Not:</strong> Bunlar kişisel çalışma notlarıdır; resmî ders materyali değildir. Kaynaklar eklendikçe açıkça belirtilecek.</p>
        <Link className="public-text-link" to="/iletisim">Not paylaş veya düzeltme öner <ArrowRight aria-hidden="true" /></Link>
      </div>
    </main>
  );
}
