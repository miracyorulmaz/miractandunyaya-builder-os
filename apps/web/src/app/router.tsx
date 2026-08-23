import { AppShell } from "../components/AppShell";
import { RoleGate } from "../components/RoleGate";
import { AboutPage } from "../pages/AboutPage";
import { ContactPage } from "../pages/ContactPage";
import { HomePage } from "../pages/HomePage";
import { LoginPage } from "../pages/LoginPage";
import { NotesPage } from "../pages/NotesPage";
import { ProjectCaseStudyPage } from "../pages/ProjectCaseStudyPage";
import { ProjectsPage } from "../pages/ProjectsPage";
import { PublicContentDetailPage } from "../pages/PublicContentDetailPage";
import { PublicContentStudioPage } from "../pages/PublicContentStudioPage";
import { PublicNotFoundPage } from "../pages/PublicNotFoundPage";
import { PublicSiteStudioPage } from "../pages/PublicSiteStudioPage";
import { SprintPage } from "../pages/SprintPage";
import { WritingPage } from "../pages/WritingPage";
import { usePathname } from "./navigation";

function normalizePath(pathname: string) {
  if (pathname === "/") return pathname;
  return pathname.replace(/\/+$/, "");
}

function AdminRoute({ children }: { children: React.ReactNode }) {
  return <RoleGate role="admin">{children}</RoleGate>;
}

export function AppRouter() {
  const pathname = normalizePath(usePathname());
  let page;

  if (pathname === "/") page = <HomePage />;
  else if (pathname === "/ben-kimim") page = <AboutPage />;
  else if (pathname === "/calismalar") page = <ProjectsPage />;
  else if (pathname === "/calismalar/juventus-academy-ankara") page = <ProjectCaseStudyPage />;
  else if (pathname === "/ders-notlari") page = <NotesPage />;
  else if (pathname === "/yazilar") page = <WritingPage />;
  else if (pathname === "/3-gunluk-sprint") page = <SprintPage />;
  else if (pathname === "/iletisim") page = <ContactPage />;
  else if (pathname === "/giris") page = <LoginPage />;
  else if (pathname === "/yonetim" || pathname === "/yonetim/site") page = <AdminRoute><PublicSiteStudioPage /></AdminRoute>;
  else if (pathname === "/yonetim/yazilar" || pathname === "/yonetim/site/yazilar") page = <AdminRoute><PublicContentStudioPage key="writing" kind="writing" /></AdminRoute>;
  else if (pathname === "/yonetim/ders-notlari" || pathname === "/yonetim/site/ders-notlari") page = <AdminRoute><PublicContentStudioPage key="note" kind="note" /></AdminRoute>;
  else {
    const writingMatch = pathname.match(/^\/yazilar\/([a-z0-9]+(?:-[a-z0-9]+)*)$/);
    const noteMatch = pathname.match(/^\/ders-notlari\/([a-z0-9]+(?:-[a-z0-9]+)*)$/);

    if (writingMatch) page = <PublicContentDetailPage kind="writing" slug={writingMatch[1]} />;
    else if (noteMatch) page = <PublicContentDetailPage kind="note" slug={noteMatch[1]} />;
    else if (pathname.startsWith("/yonetim")) page = <AdminRoute><PublicSiteStudioPage /></AdminRoute>;
    else page = <PublicNotFoundPage />;
  }

  return <AppShell>{page}</AppShell>;
}
