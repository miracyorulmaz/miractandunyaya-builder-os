import { ArrowRight, ExternalLink } from "lucide-react";
import { Link } from "../app/navigation";
import { usePageTitle } from "../app/usePageTitle";
import type { PublicProject } from "../data/publicSite";
import { usePublicProjects } from "../data/publicProjectsRepository";

function ProjectRecord({ project, index }: { project: PublicProject; index: number }) {
  const content = (
    <article className="project-case" data-status={project.status}>
      <div className="project-case__meta">
        <span>Proje {String(index + 1).padStart(2, "0")}</span>
        <span className="project-status"><span className="status-dot" aria-hidden="true" />{project.statusLabel}</span>
      </div>
      <div className="project-case__content">
        <div><p>{project.label}</p><h2>{project.name}</h2></div>
        <div className="project-case__summary"><p>{project.description}</p><small>{project.outcome}</small></div>
      </div>
      <div className="project-case__footer">
        <div>{project.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
        {project.detailPath ? (
          <span className="project-case__detail">Vaka anlatısını incele <ArrowRight aria-hidden="true" /></span>
        ) : project.links ? (
          <nav className="project-case__links" aria-label={`${project.name} bağlantıları`}>
            {project.links.map((link) => (
              <a href={link.href} key={link.href} target="_blank" rel="noreferrer">
                {link.label} <ExternalLink aria-hidden="true" />
              </a>
            ))}
          </nav>
        ) : (
          <span className="project-case__pending">{project.statusLabel}</span>
        )}
      </div>
    </article>
  );

  return project.detailPath ? (
    <Link className="project-case-link" to={project.detailPath}>
      {content}
    </Link>
  ) : content;
}

export function ProjectsPage() {
  usePageTitle("Çalışmalarım");
  const publicProjects = usePublicProjects();

  return (
    <main id="main-content" className="public-main public-page" tabIndex={-1}>
      <header className="public-page-hero">
        <p className="public-kicker">/ çalışmalarım</p>
        <h1>İddia değil, <span className="accent-text">doğrulanabilir çalışma.</span></h1>
        <p>Canlı bağlantısı veya açık kaynak kodu bulunan prototipler önde. Henüz kanıtı tamamlanmamış çalışmalar, durumları açıkça belirtilerek listeleniyor.</p>
      </header>

      <section className="project-cases" aria-label="Proje kayıtları">
        {publicProjects.map((project, index) => <ProjectRecord project={project} index={index} key={project.name} />)}
      </section>
    </main>
  );
}
