import { ArrowRight } from "lucide-react";
import { Link } from "../app/navigation";
import { usePageTitle } from "../app/usePageTitle";
import { researchTracks } from "../data/publicSite";
import { usePublicContent } from "../data/publicContentRepository";

export function WritingPage() {
  usePageTitle("Yazılarım ve araştırmalarım");
  const { entries, status } = usePublicContent("writing");
  const hasEntries = entries.length > 0;

  return (
    <main id="main-content" className="public-main public-page" tabIndex={-1}>
      <header className="public-page-hero public-page-hero--editorial">
        <p className="public-kicker">/ yazılarım · araştırmalarım</p>
        <h1>{hasEntries ? <>Araştırma notlarından <span className="accent-text">yayınlanmış yazılara.</span></> : <>Yayınlanmış yazı yok; <span className="accent-text">araştırma kuyruğu açık.</span></>}</h1>
        <p>{hasEntries ? "Ürün, yazılım ve yeni sistemler üzerine tamamlanmış araştırma yazıları." : "Aşağıdaki başlıklar bitmiş makaleler veya tıklanabilir yayınlar değil; üzerinde çalışılan konu alanlarıdır."}</p>
      </header>

      {status === "error" ? <p className="public-content-inline-state" role="status">Yayınlar şu anda alınamadı; araştırma kuyruğu gösteriliyor.</p> : null}
      <section className="writing-index" aria-label={hasEntries ? "Yayınlanmış araştırma yazıları" : "Yayınlanmamış araştırma başlıkları"}>
        <div className="writing-index__head"><span>Kayıt</span><span>Konu</span><span>Durum</span></div>
        {hasEntries ? entries.map((entry, index) => <article key={entry.id}><span>{String(index + 1).padStart(2, "0")}</span><div><h2><Link to={`/yazilar/${entry.slug}`}>{entry.title}</Link></h2><p>{entry.summary}</p></div><small>{entry.section}{entry.date ? ` · ${entry.date}` : ""}</small></article>) : researchTracks.map((track) => <article key={track.index}><span>{track.index}</span><div><h2>{track.title}</h2><p>{track.description}</p></div><small>{track.status}</small></article>)}
      </section>

      <aside className="editorial-note">
        <span aria-hidden="true">//</span>
        <div>
          <p className="public-kicker">Yayın ilkesi</p>
          <h2>Yapay zekâ yardımcı olabilir; fikir ve son söz bana ait kalır.</h2>
          <p>Buradaki içerikler araştırma sürecini, kaynakları ve gerektiğinde yanıldığım noktaları görünür tutacak.</p>
        </div>
        <Link className="public-text-link" to="/iletisim">Bir konu öner <ArrowRight aria-hidden="true" /></Link>
      </aside>
    </main>
  );
}
