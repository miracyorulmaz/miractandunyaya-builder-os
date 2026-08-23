import { Camera, Code2, Menu, Network, X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import type { PropsWithChildren } from "react";
import { Link, usePathname } from "../app/navigation";
import { usePublicMetadata } from "../app/publicMetadata";
import { publicProfile, publicSocials } from "../data/publicSite";
import { OpeningWalkIntro } from "./OpeningWalkIntro";

const navigationItems = [
  { to: "/calismalar", label: "Çalışmalarım" },
  { to: "/yazilar", label: "Yazılarım" },
  { to: "/ben-kimim", label: "Ben kimim?" },
  { to: "/ders-notlari", label: "Ders notlarım" },
  { to: "/3-gunluk-sprint", label: "3 günlük sprint" },
] as const;

function isRouteActive(pathname: string, target: string) {
  return pathname === target || pathname.startsWith(`${target}/`);
}

const socialIcons = {
  GitHub: Code2,
  LinkedIn: Network,
  Instagram: Camera,
};

export function PublicShell({ children }: PropsWithChildren) {
  const pathname = usePathname();
  const [menuPath, setMenuPath] = useState<string | null>(null);
  const [introVisible, setIntroVisible] = useState(() => (
    pathname === "/" && !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
  ));
  const completeIntro = useCallback(() => setIntroVisible(false), []);
  const menuOpen = menuPath === pathname;
  const contactActive = pathname === "/iletisim";

  usePublicMetadata();

  useEffect(() => {
    const root = document.documentElement;
    const previousColorScheme = root.style.colorScheme;
    root.style.colorScheme = "dark";
    return () => {
      root.style.colorScheme = previousColorScheme;
    };
  }, []);

  return (
    <div className="public-shell">
      {introVisible ? <OpeningWalkIntro onComplete={completeIntro} /> : null}
      <a className="public-skip-link" href="#main-content">İçeriğe geç</a>

      <header className="public-header">
        <div className="public-header__inner">
          <Link className="public-brand" to="/" aria-label="Miraç'tan Dünyaya ana sayfa">
            <span className="public-brand__prompt" aria-hidden="true">~/</span>
            <span>Miraç'tan Dünyaya</span>
          </Link>

          <nav className="public-nav" aria-label="Ana menü">
            {navigationItems.map((item) => {
              const active = isRouteActive(pathname, item.to);
              return (
                <Link
                  key={item.to}
                  className="public-nav__link"
                  data-active={active || undefined}
                  aria-current={active ? "page" : undefined}
                  to={item.to}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <Link
            className="public-header__contact"
            data-active={contactActive || undefined}
            aria-current={contactActive ? "page" : undefined}
            to="/iletisim"
          >
            Bağlantı kur
          </Link>

          <button
            className="public-menu-button"
            type="button"
            aria-label={menuOpen ? "Menüyü kapat" : "Menüyü aç"}
            aria-expanded={menuOpen}
            aria-controls="public-mobile-menu"
            onClick={() => setMenuPath(menuOpen ? null : pathname)}
          >
            {menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </button>
        </div>

        <div id="public-mobile-menu" className="public-mobile-menu" data-open={menuOpen || undefined}>
          <nav aria-label="Mobil menü">
            {navigationItems.map((item, index) => {
              const active = isRouteActive(pathname, item.to);
              return (
                <Link
                  key={item.to}
                  data-active={active || undefined}
                  aria-current={active ? "page" : undefined}
                  to={item.to}
                >
                  <span aria-hidden="true">0{index + 1}</span>
                  {item.label}
                </Link>
              );
            })}
            <Link
              data-active={contactActive || undefined}
              aria-current={contactActive ? "page" : undefined}
              to="/iletisim"
            >
              <span aria-hidden="true">06</span>Bağlantı kur
            </Link>
          </nav>
        </div>
      </header>

      {children}

      <footer className="public-footer">
        <div className="public-footer__lead">
          <p className="public-kicker">Birlikte üretelim</p>
          <p>Bir fikrin varsa, çalışan hâlini konuşalım.</p>
          <Link to="/iletisim">Bağlantı kur <span aria-hidden="true">↗</span></Link>
        </div>

        <div className="public-footer__meta">
          <div>
            <strong>{publicProfile.name}</strong>
            <span>{publicProfile.education}</span>
          </div>
          <nav className="public-footer__socials" aria-label="Sosyal bağlantılar">
            {publicSocials.map((social) => {
              const Icon = socialIcons[social.name];
              return social.href ? (
                <a key={social.name} href={social.href} target="_blank" rel="noreferrer" aria-label={`${social.name} profilini aç`}>
                  <Icon aria-hidden="true" />
                </a>
              ) : null;
            })}
          </nav>
          <span className="public-footer__build">2026 · Sakarya</span>
        </div>
      </footer>
    </div>
  );
}
