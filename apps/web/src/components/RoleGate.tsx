import { useEffect, useState, type PropsWithChildren } from "react";
import { getSession, type AppRole } from "../app/auth";
import { useNavigate } from "../app/navigation";

export function RoleGate({ role, children }: PropsWithChildren<{ role: AppRole }>) {
  const navigate = useNavigate();
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    let active = true;
    getSession()
      .then((session) => {
        if (!active) return;
        if (session.role !== role) {
          navigate("/giris", { replace: true });
          return;
        }
        setAllowed(true);
      })
      .catch(() => navigate("/giris", { replace: true }));
    return () => { active = false; };
  }, [navigate, role]);

  if (!allowed) {
    return (
      <div className="studio-shell">
        <main id="main-content" className="studio-auth-state" aria-live="polite">
          <p className="studio-kicker"><span className="studio-status-dot" /> Oturum doğrulanıyor</p>
        </main>
      </div>
    );
  }

  return children;
}
