import { ArrowLeft } from "lucide-react";
import { Link } from "../app/navigation";
import { usePageTitle } from "../app/usePageTitle";

export function PublicNotFoundPage() {
  usePageTitle("404");

  return (
    <main id="main-content" className="public-main public-not-found" tabIndex={-1}>
      <span aria-hidden="true">404</span>
      <p className="public-kicker">Sayfa bulunamadı</p>
      <h1>Bu yol henüz sisteme bağlı değil.</h1>
      <Link className="public-button public-button--primary" to="/"><ArrowLeft aria-hidden="true" />Ana sisteme dön</Link>
    </main>
  );
}
