import { ArrowUpRight } from "lucide-react";
import { usePageTitle } from "../app/usePageTitle";
import { publicProfile, publicSocials } from "../data/publicSite";

export function AboutPage() {
  usePageTitle("Ben kimim?");

  return (
    <main id="main-content" className="public-main public-page" tabIndex={-1}>
      <header className="identity-hero">
        <div>
          <p className="public-kicker">/ ben kimim?</p>
          <h1>Tek bir role sığmayan, <span className="accent-text">ürün odaklı bir üretici.</span></h1>
        </div>
        <p>{publicProfile.introduction}</p>
      </header>

      <section className="identity-grid" aria-label="Miraç hakkında">
        <article className="identity-grid__bio">
          <span className="identity-grid__label">01 · Arka plan</span>
          <h2>{publicProfile.name}</h2>
          <p>23 yaşındayım. Sakarya Üniversitesi Yönetim Bilişim Sistemleri üçüncü sınıf öğrencisiyim. Teknik ayrıntıyla iş hedefi arasında köprü kurmayı; sistemi parçalarına ayırıp tekrar çalışan bir bütün olarak kurmayı seviyorum.</p>
          <p>Hackathonlar bana hızlı karar vermeyi, takım içinde sorumluluk almayı ve yalnızca sunum değil çalışan çıktı üretmeyi öğretti. Ben de bu öğrendiklerimi sizlerin hizmetine sunmak istiyorum.</p>
        </article>
        <article>
          <span className="identity-grid__label">02 · Nasıl düşünürüm?</span>
          <ul className="principle-list">
            <li><span>01</span><strong>Önce problemi tam olarak anlamaya çalışırım ve sonrasında başarıya giden yolu kurgularım.</strong></li>
            <li><span>02</span><strong>Kurguladığım senaryoda sistemi uçtan uca görerek en kritik halkayı netleştiririm.</strong></li>
            <li><span>03</span><strong>Güvenlik ve veri sınırını kırmızı çizgi olarak işaretler ve ürünü en hızlı şekilde üretirim.</strong></li>
            <li><span>04</span><strong>Çalışan bir ürünü her zaman süslü bir sunuma tercih ederim.</strong></li>
          </ul>
        </article>
        <article>
          <span className="identity-grid__label">03 · Şu an</span>
          <dl className="now-list">
            <div><dt>Öğreniyorum</dt><dd>LLM sistemleri, ürün mimarisi, veri odaklı otomasyon</dd></div>
            <div><dt>Üretiyorum</dt><dd>Web deneyimleri, hızlı MVP'ler ve kişisel araştırma notları</dd></div>
            <div><dt>Arıyorum</dt><dd>Gerçek probleme dokunan ekipler, hackathonlar ve iyi ürün fikirleri</dd></div>
          </dl>
        </article>
        <article>
          <span className="identity-grid__label">04 · Bağlantılar</span>
          <div className="identity-socials">
            {publicSocials.map((social) => social.href ? (
              <a key={social.name} href={social.href} target="_blank" rel="noreferrer">
                <span><strong>{social.name}</strong><small>{social.handle}</small></span>
                <ArrowUpRight aria-hidden="true" />
              </a>
            ) : (
              <div key={social.name}><span><strong>{social.name}</strong><small>{social.handle}</small></span></div>
            ))}
          </div>
        </article>
      </section>
    </main>
  );
}

