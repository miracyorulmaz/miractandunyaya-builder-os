import { ArrowLeft, ArrowRight, KeyRound, ShieldCheck } from "lucide-react";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { loginWithPassword, logout } from "../app/auth";
import { Link, useNavigate } from "../app/navigation";
import { usePageTitle } from "../app/usePageTitle";

export function LoginPage() {
  usePageTitle("Yönetim girişi");
  const navigate = useNavigate();
  const passwordRef = useRef<HTMLInputElement>(null);
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "error">("idle");

  useEffect(() => {
    const root = document.documentElement;
    const previousColorScheme = root.style.colorScheme;
    root.style.colorScheme = "dark";
    return () => { root.style.colorScheme = previousColorScheme; };
  }, []);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus("submitting");

    try {
      const session = await loginWithPassword(password);
      if (session.role !== "admin") {
        await logout();
        throw new Error("admin_required");
      }
      navigate("/yonetim", { replace: true });
    } catch {
      setPassword("");
      setStatus("error");
      requestAnimationFrame(() => passwordRef.current?.focus());
    }
  };

  return (
    <div className="studio-shell studio-login-shell">
      <a className="studio-skip-link" href="#main-content">Giriş formuna geç</a>

      <header className="studio-login-header">
        <Link className="studio-brand" to="/" aria-label="builder-os control — Miraç'tan Dünyaya ana sayfasına dön">
          <span aria-hidden="true">~/</span> builder-os <strong>control</strong>
        </Link>
        <Link className="studio-login-back" to="/"><ArrowLeft aria-hidden="true" /> Public siteye dön</Link>
      </header>

      <main id="main-content" className="studio-login-main" tabIndex={-1}>
        <section className="studio-login-intro" aria-labelledby="login-title">
          <p className="studio-kicker"><span className="studio-status-dot" /> Yetkili çalışma alanı</p>
          <h1 id="login-title">İçeriği yönet.<br /><span>Kimliği koru.</span></h1>
          <p>Projeleri, araştırma yazılarını ve ders notlarını tek bir kontrol yüzeyinden yayına al.</p>

          <dl className="studio-login-register" aria-label="Yönetim sistemi özeti">
            <div><dt>Sistem</dt><dd>Public Site Studio</dd></div>
            <div><dt>Erişim</dt><dd>Admin only</dd></div>
            <div><dt>Durum</dt><dd><ShieldCheck aria-hidden="true" /> Güvenli oturum</dd></div>
          </dl>
        </section>

        <section className="studio-login-panel" aria-label="Yönetim oturumu">
          <div className="studio-login-panel__head">
            <span aria-hidden="true">01</span>
            <div><p>AUTH / CONTROL PLANE</p><h2>Yönetim girişi</h2></div>
            <KeyRound aria-hidden="true" />
          </div>

          <form onSubmit={submit} className="studio-login-form">
            <label htmlFor="admin-password">Yönetim parolası</label>
            <input
              ref={passwordRef}
              id="admin-password"
              autoComplete="current-password"
              aria-describedby="password-hint"
              aria-invalid={status === "error"}
              disabled={status === "submitting"}
              name="password"
              onChange={(event) => {
                setPassword(event.target.value);
                if (status === "error") setStatus("idle");
              }}
              required
              type="password"
              value={password}
            />
            <p id="password-hint" className="studio-login-hint">Bu alan public navigasyonda listelenmez. Oturum güvenli cookie ile korunur.</p>
            {status === "error" ? <p className="studio-login-error" role="alert">Yönetim parolası doğrulanamadı. Yeniden dene.</p> : null}
            <button className="studio-login-submit" disabled={status === "submitting"} type="submit">
              {status === "submitting" ? "Oturum doğrulanıyor…" : <>Kontrol panelini aç <ArrowRight aria-hidden="true" /></>}
            </button>
          </form>

          <footer><span>builder-os / auth</span><span>v2.0</span></footer>
        </section>
      </main>
    </div>
  );
}
