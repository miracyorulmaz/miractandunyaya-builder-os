import { ArrowLeft, ArrowRight, ExternalLink } from "lucide-react";
import { Link } from "../app/navigation";
import { usePageTitle } from "../app/usePageTitle";
import { juventusAcademyCaseStudy } from "../data/publicSite";

export function ProjectCaseStudyPage() {
  usePageTitle("Juventus Academy Ankara vaka anlatısı");

  return (
    <main id="main-content" className="public-main public-page case-study" tabIndex={-1}>
      <article>
        <header className="case-study__hero">
          <nav className="case-study__breadcrumb" aria-label="İçerik yolu">
            <Link to="/calismalar"><ArrowLeft aria-hidden="true" /> Çalışmalar</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{juventusAcademyCaseStudy.name}</span>
          </nav>

          <div className="case-study__hero-grid">
            <div>
              <p className="public-kicker"><span className="status-dot status-dot--lime" aria-hidden="true" />{juventusAcademyCaseStudy.status}</p>
              <h1>{juventusAcademyCaseStudy.name}</h1>
              <p className="case-study__summary">{juventusAcademyCaseStudy.summary}</p>
            </div>
            <nav className="case-study__actions" aria-label="Proje bağlantıları">
              {juventusAcademyCaseStudy.links.map((link) => (
                <a
                  className={link.kind === "live" ? "public-button public-button--primary" : "public-button public-button--quiet"}
                  href={link.href}
                  key={link.href}
                  target="_blank"
                  rel="noreferrer"
                >
                  {link.label} <ExternalLink aria-hidden="true" />
                </a>
              ))}
            </nav>
          </div>
        </header>

        <section className="evidence-register" aria-labelledby="evidence-title">
          <div>
            <p className="public-kicker">Doğrulanmış kayıt</p>
            <h2 id="evidence-title">Bu vaka neye dayanıyor?</h2>
          </div>
          <dl>
            <div><dt>Durum</dt><dd>{juventusAcademyCaseStudy.status}</dd></div>
            <div><dt>Rol</dt><dd>{juventusAcademyCaseStudy.role}</dd></div>
            <div><dt>Kaynak</dt><dd>{juventusAcademyCaseStudy.source}</dd></div>
            <div><dt>Stack</dt><dd>{juventusAcademyCaseStudy.stack.join(" · ")}</dd></div>
          </dl>
        </section>

        <section className="case-study__section" aria-labelledby="context-title">
          <div className="case-study__section-label"><span>01</span><p>Bağlam</p></div>
          <div className="case-study__section-copy">
            <h2 id="context-title">Tanıtımdan başvuruya tek ürün akışı.</h2>
            <p>{juventusAcademyCaseStudy.context}</p>
          </div>
        </section>

        <section className="case-study__section" aria-labelledby="system-title">
          <div className="case-study__section-label"><span>02</span><p>Sistem</p></div>
          <div className="case-study__section-copy">
            <h2 id="system-title">Public deneyim ve operasyon aynı omurgada.</h2>
            <ol className="system-flow" aria-label="Projenin ürün ve veri akışı">
              {juventusAcademyCaseStudy.systemFlow.map((step, index) => (
                <li key={step}>
                  <span aria-hidden="true">0{index + 1}</span>
                  <strong>{step}</strong>
                  {index < juventusAcademyCaseStudy.systemFlow.length - 1 ? <ArrowRight aria-hidden="true" /> : null}
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="case-study__section" aria-labelledby="decisions-title">
          <div className="case-study__section-label"><span>03</span><p>Kararlar</p></div>
          <div className="case-study__section-copy">
            <h2 id="decisions-title">Kaynakta doğrulanabilen ürün kararları.</h2>
            <div className="decision-list">
              {juventusAcademyCaseStudy.decisions.map((decision, index) => (
                <article key={decision.title}>
                  <span aria-hidden="true">0{index + 1}</span>
                  <div><h3>{decision.title}</h3><p>{decision.description}</p></div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="case-study__section case-study__section--boundary" aria-labelledby="boundary-title">
          <div className="case-study__section-label"><span>04</span><p>Kanıt sınırı</p></div>
          <div className="case-study__section-copy">
            <h2 id="boundary-title">Canlı ürün, sonuç metriği değildir.</h2>
            <p>Canlı domain ve kaynak kodu doğrulandı. Aşağıdaki sınırlar özellikle görünür tutuluyor:</p>
            <ul>
              {juventusAcademyCaseStudy.constraints.map((constraint) => <li key={constraint}>{constraint}</li>)}
            </ul>
          </div>
        </section>

        <aside className="case-study__next" aria-labelledby="next-title">
          <div><p className="public-kicker">Sıradaki adım</p><h2 id="next-title">Public site ile operasyonu aynı üründe kurmak mı istiyorsun?</h2></div>
          <Link className="public-button public-button--primary" to="/iletisim">Bağlantı kur <ArrowRight aria-hidden="true" /></Link>
        </aside>
      </article>
    </main>
  );
}
