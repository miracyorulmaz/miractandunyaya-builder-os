import { ArrowUpRight, Camera, Code2, Network } from "lucide-react";
import { usePageTitle } from "../app/usePageTitle";
import { publicSocials } from "../data/publicSite";
import type { PublicSocial } from "../data/publicSite";

const socialIcons = { GitHub: Code2, LinkedIn: Network, Instagram: Camera };
const verifiedChannels = publicSocials
  .filter((social): social is PublicSocial & { href: string } => Boolean(social.href))
  .sort((a, b) => Number(b.name === "LinkedIn") - Number(a.name === "LinkedIn"));

const channelDescriptions: Record<PublicSocial["name"], string> = {
  GitHub: "Kod ve teknik bağlam",
  LinkedIn: "Proje ve işbirliği",
  Instagram: "Güncel paylaşımlar",
};

export function ContactPage() {
  usePageTitle("Bağlantı kur");

  return (
    <main id="main-content" className="public-main public-page contact-page" tabIndex={-1}>
      <header className="contact-hero">
        <p className="public-kicker">/ bağlantı kur</p>
        <h1>Bir problem, proje veya <span className="accent-text">çılgınca bir fikir?</span></h1>
        <p>Proje ve işbirliği için LinkedIn, kod ve teknik bağlam için GitHub, güncel paylaşımlar için Instagram üzerinden ulaşabilirsin. Bu sayfada doğrulanmamış e-posta veya çalışmayan form yok.</p>
      </header>

      <section className="contact-channels" aria-label="İletişim kanalları">
        {verifiedChannels.map((social) => {
          const Icon = socialIcons[social.name];
          return (
            <a key={social.name} href={social.href} target="_blank" rel="noreferrer">
              <Icon aria-hidden="true" />
              <span><small>{channelDescriptions[social.name]}</small><strong>{social.handle}</strong></span>
              <ArrowUpRight aria-hidden="true" />
            </a>
          );
        })}
      </section>

      <section className="contact-brief">
        <p className="public-kicker">İyi bir ilk mesaj</p>
        <ol>
          <li><span>01</span>Ne yapıyoruz?</li>
          <li><span>02</span>Kimin için yapıyoruz?</li>
          <li><span>03</span>Ne zaman yayında olmalı?</li>
          <li><span>04</span>Hazır içerik ve örnek var mı?</li>
        </ol>
      </section>
    </main>
  );
}
