import { ArrowRight, Check, X } from "lucide-react";
import { Link } from "../app/navigation";
import { usePageTitle } from "../app/usePageTitle";
import { sprintDays } from "../data/publicSite";

const suitableFor = ["Kişisel portfolyo", "Yerel işletme veya restoran", "Etkinlik / lansman sayfası", "Tek ürün veya hizmet tanıtımı"];
const outsideScope = ["E-ticaret altyapısı", "Karmaşık üyelik sistemi", "Çok rollü yönetim paneli", "Uzun içerik ve entegrasyon listesi"];

export function SprintPage() {
  usePageTitle("3 günlük web sprinti");

  return (
    <main id="main-content" className="public-main public-page" tabIndex={-1}>
      <header className="sprint-hero">
        <div>
          <p className="public-kicker"><span className="status-dot status-dot--lime" />3 günlük web sprinti</p>
          <h1>Uzayan toplantılar değil. <span>Net kapsam, çalışan site.</span></h1>
        </div>
        <div className="sprint-hero__brief">
          <p>İçeriğin ve karar verecek tek kişinin hazırsa, küçük ama özenli bir web sitesini üç günlük yoğun sprintle tasarlayıp yayına alabiliriz.</p>
          <Link className="public-button public-button--lime" to="/iletisim">Sprint konuşalım <ArrowRight aria-hidden="true" /></Link>
        </div>
      </header>

      <section className="sprint-timeline" aria-label="Üç günlük süreç">
        {sprintDays.map((item) => (
          <article key={item.day}>
            <span>GÜN {item.day}</span>
            <div><h2>{item.title}</h2><p>{item.description}</p></div>
          </article>
        ))}
      </section>

      <section className="scope-grid" aria-label="Sprint kapsamı">
        <div>
          <p className="public-kicker">İyi eşleşme</p>
          <h2>Bu sprint ne için uygun?</h2>
          <ul>{suitableFor.map((item) => <li key={item}><Check aria-hidden="true" />{item}</li>)}</ul>
        </div>
        <div>
          <p className="public-kicker">Kapsam dışı</p>
          <h2>Üç güne neyi sıkıştırmayız?</h2>
          <ul>{outsideScope.map((item) => <li key={item}><X aria-hidden="true" />{item}</li>)}</ul>
        </div>
      </section>

      <section className="delivery-strip">
        <p className="public-kicker">Teslim</p>
        <div><strong>Responsive arayüz</strong><span>Telefon, tablet ve masaüstü</span></div>
        <div><strong>Canlı deployment</strong><span>Domain bağlantısına hazır</span></div>
        <div><strong>Kaynak kod</strong><span>Temiz ve devredilebilir proje</span></div>
        <div><strong>Son kontrol</strong><span>Temel erişilebilirlik ve performans</span></div>
      </section>
    </main>
  );
}
