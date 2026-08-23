import { ArrowRight, ArrowUpRight, Camera, CheckCircle2, Clock3, Code2, ExternalLink, Network } from "lucide-react";
import { Link } from "../app/navigation";
import { usePageTitle } from "../app/usePageTitle";
import { PublicSectionHeading } from "../components/PublicSectionHeading";
import { publicProfile, publicSocials, researchTracks, sprintDays } from "../data/publicSite";
import type { PublicProject } from "../data/publicSite";
import { usePublicProjects } from "../data/publicProjectsRepository";

const socialIcons = { GitHub: Code2, LinkedIn: Network, Instagram: Camera };

function SprintPortrait() {
  return (
    <figure
      className="sprint-preview__portrait"
      role="img"
      aria-label="Miraç Burak Yorulmaz gözlüğünün üzerinden sprint başlığına bakıyor"
    >
      <img
        className="sprint-preview__portrait-image"
        src="/images/mirac-builder-glasses-lift.webp"
        alt=""
        width="881"
        height="1786"
        loading="lazy"
        decoding="async"
      />
    </figure>
  );
}

function HomeProjectRow({ project, index }: { project: PublicProject; index: number }) {
  const rowContent = (
    <>
      <span className="project-row__number" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
      <div className="project-row__title"><p>{project.label}</p><h3>{project.name}</h3></div>
      <div className="project-row__body"><p>{project.description}</p><span>{project.outcome}</span></div>
      <div className="project-row__tags">{project.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
    </>
  );

  if (project.detailPath) {
    return (
      <Link className="project-row-link" to={project.detailPath}>
        <article className="project-row project-row--linked">
          {rowContent}
          <span className="project-row__link" aria-hidden="true"><ArrowRight /></span>
        </article>
      </Link>
    );
  }

  return (
    <article className="project-row">
      {rowContent}
      {project.links ? (
        <nav className="project-row__evidence" aria-label={`${project.name} kanıt bağlantıları`}>
          {project.links.map((link) => (
            <a href={link.href} key={link.href} target="_blank" rel="noreferrer" aria-label={`${link.kind === "live" ? "Canlı" : "Kod"} — ${project.name}: ${link.label}`}>
              {link.kind === "live" ? "Canlı" : "Kod"} <ExternalLink aria-hidden="true" />
            </a>
          ))}
        </nav>
      ) : <span className="project-row__pending">{project.statusLabel}</span>}
    </article>
  );
}

export function HomePage() {
  usePageTitle();
  const publicProjects = usePublicProjects();

  return (
    <main id="main-content" className="public-main" tabIndex={-1}>
      <section className="builder-hero" aria-labelledby="builder-title">
        <div className="builder-hero__copy">
          <p className="public-kicker"><span className="status-dot" />Ürün geliştirici · YBS öğrencisi</p>
          <h1 id="builder-title">
            Fikirden çalışan ürüne. <span>Uçtan uca.</span>
          </h1>
          <p className="builder-hero__intro">{publicProfile.introduction}</p>
          <div className="builder-hero__actions">
            <Link className="public-button public-button--primary" to="/calismalar">
              Çalışmaları incele <ArrowRight aria-hidden="true" />
            </Link>
            <Link className="public-button public-button--quiet" to="/3-gunluk-sprint">
              3 günlük sprint <Clock3 aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="builder-hero__visual">
          <div
            className="builder-hero__character"
            role="img"
            aria-label="Miraç Burak Yorulmaz derinden yavaş adımlarla yaklaşıp elini açıyor"
          >
            <span className="builder-hero__ground-shadow" aria-hidden="true" />
            <div className="builder-hero__walk-cycle" aria-hidden="true">
              <img
                className="builder-hero__portrait builder-hero__portrait--step-a"
                src="/images/mirac-builder-walking.webp"
                alt=""
                width="879"
                height="1790"
                decoding="async"
                fetchPriority="high"
              />
              <img
                className="builder-hero__portrait builder-hero__portrait--step-pass"
                src="/images/mirac-builder-walk-passing.webp"
                alt=""
                width="874"
                height="1800"
                decoding="async"
                fetchPriority="high"
              />
              <img
                className="builder-hero__portrait builder-hero__portrait--step-b"
                src="/images/mirac-builder-walk-contact-b.webp"
                alt=""
                width="873"
                height="1801"
                decoding="async"
                fetchPriority="high"
              />
            </div>
            <img
              className="builder-hero__portrait builder-hero__portrait--gesture"
              src="/images/mirac-builder-walk-gesture.webp"
              alt=""
              width="878"
              height="1792"
              decoding="async"
              fetchPriority="high"
            />
            <img
              className="builder-hero__portrait builder-hero__portrait--presenting"
              src="/images/mirac-builder-portrait.webp"
              alt=""
              width="875"
              height="1798"
              decoding="async"
              fetchPriority="high"
            />
          </div>
          <aside className="system-console system-console--hero" aria-label="Miraç hakkında kısa sistem özeti">
            <div className="system-console__bar">
              <span>identity.sh</span>
              <span aria-hidden="true">● ● ●</span>
            </div>
            <div className="system-console__body">
              <p><span className="console-prompt">$</span> whoami</p>
              <strong>{publicProfile.name}</strong>
              <p><span className="console-prompt">$</span> current_context</p>
              <dl>
                <div><dt>education</dt><dd>Sakarya Üniversitesi - Yönetim Bilişim Sistemleri</dd></div>
                <div><dt>mode</dt><dd>build · test · ship</dd></div>
                <div><dt>focus</dt><dd>web / ai / automation</dd></div>
                <div><dt>location</dt><dd>{publicProfile.location}</dd></div>
              </dl>
              <p className="system-console__ready"><CheckCircle2 aria-hidden="true" /> Yeni fikirler arıyor</p>
            </div>
          </aside>
        </div>
      </section>

      <section className="capability-rail" aria-label="Odak alanları">
        <span className="capability-rail__label">Çalışma alanı</span>
        <div>
          {publicProfile.focus.map((focus) => <span key={focus}>{focus}</span>)}
        </div>
      </section>

      <section className="public-section">
        <PublicSectionHeading
          index="01"
          eyebrow="Seçili çalışmalar"
          title={<>Fikir değil, <span className="accent-text">çalışan çıktı.</span></>}
          description="Gerçek işletme ihtiyaçlarına uzanan; ürün, yazılım ve iş tarafını birlikte düşündüğüm çalışmalar."
        />
        <div className="project-ledger">
          {publicProjects.map((project, index) => <HomeProjectRow project={project} index={index} key={project.name} />)}
        </div>
        <Link className="public-text-link" to="/calismalar">Tüm çalışma notları <ArrowRight aria-hidden="true" /></Link>
      </section>

      <section className="public-section public-section--split">
        <PublicSectionHeading
          index="02"
          eyebrow="Yazılar ve araştırmalar"
          title={<>Ne yaptığım kadar, <span className="accent-text">nasıl düşündüğüm.</span></>}
          description="Ürün geliştirirken karşıma çıkan soruları, araştırmaları ve saha notlarını açık bir çalışma günlüğüne dönüştürüyorum."
        />
        <div className="research-list">
          {researchTracks.map((track) => (
            <article key={track.index}>
              <span>{track.index}</span>
              <div>
                <h3>{track.title}</h3>
                <p>{track.description}</p>
              </div>
              <small>{track.status}</small>
            </article>
          ))}
          <Link className="public-text-link" to="/yazilar">Yazı masasına git <ArrowRight aria-hidden="true" /></Link>
        </div>
      </section>

      <section className="public-section sprint-preview">
        <div className="sprint-preview__heading">
          <div>
            <p className="public-kicker"><span className="status-dot status-dot--lime" />Sınırlı kapsam · hızlı teslim</p>
            <h2>Bir web sitesini üç günlük odaklı sprintle yayına alalım.</h2>
          </div>
          <p>Portfolyo, etkinlik, restoran, yerel işletme veya ürün tanıtım sayfası. Kapsamı ilk gün kilitler, üçüncü gün çalışan siteyi teslim ederim.</p>
          <SprintPortrait />
        </div>
        <ol className="sprint-preview__days">
          {sprintDays.map((item) => (
            <li key={item.day}>
              <span>GÜN {item.day}</span>
              <strong>{item.title}</strong>
              <p>{item.description}</p>
            </li>
          ))}
        </ol>
        <Link className="public-button public-button--lime" to="/3-gunluk-sprint">
          Sprint kapsamını gör <ArrowUpRight aria-hidden="true" />
        </Link>
      </section>

      <section className="public-section social-terminal" aria-labelledby="social-title">
        <div>
          <p className="public-kicker">Bağlantılar</p>
          <h2 id="social-title">Kod, kariyer ve günlük akış.</h2>
        </div>
        <div className="social-terminal__links">
          {publicSocials.map((social) => {
            const Icon = socialIcons[social.name];
            return social.href ? (
              <a key={social.name} href={social.href} target="_blank" rel="noreferrer">
                <Icon aria-hidden="true" />
                <span><strong>{social.name}</strong><small>{social.handle}</small></span>
                <ArrowUpRight aria-hidden="true" />
              </a>
            ) : (
              <div className="social-terminal__pending" key={social.name}>
                <Icon aria-hidden="true" />
                <span><strong>{social.name}</strong><small>{social.handle}</small></span>
              </div>
            );
          })}
        </div>
      </section>
    </main>
  );
}
