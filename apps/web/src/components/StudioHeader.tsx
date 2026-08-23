import { ArrowUpRight, LogOut } from "lucide-react";
import { logout } from "../app/auth";
import { Link, useNavigate, usePathname } from "../app/navigation";

const sections = [
  { to: "/yonetim", aliases: ["/yonetim/site"], label: "Projeler" },
  { to: "/yonetim/yazilar", aliases: ["/yonetim/site/yazilar"], label: "Araştırma yazıları" },
  { to: "/yonetim/ders-notlari", aliases: ["/yonetim/site/ders-notlari"], label: "Ders notları" },
];

export function StudioHeader({ publicPath = "/" }: { publicPath?: string }) {
  const navigate = useNavigate();
  const pathname = usePathname();
  const signOut = async () => {
    await logout();
    navigate("/giris", { replace: true });
  };

  return (
    <>
      <header className="studio-header">
        <Link className="studio-brand" to="/yonetim" aria-label="Public Site Studio ana ekranı">
          <span aria-hidden="true">~/</span> public-site <strong>studio</strong>
        </Link>
        <div className="studio-header__actions">
          <a href={publicPath} target="_blank" rel="noreferrer">Siteyi görüntüle <ArrowUpRight aria-hidden="true" /></a>
          <button type="button" onClick={signOut}>Çıkış <LogOut aria-hidden="true" /></button>
        </div>
      </header>
      <nav className="studio-section-nav" aria-label="Public içerik alanları">
        {sections.map((section) => (
          <Link key={section.to} to={section.to} aria-current={pathname === section.to || section.aliases.includes(pathname) ? "page" : undefined}>{section.label}</Link>
        ))}
      </nav>
    </>
  );
}
