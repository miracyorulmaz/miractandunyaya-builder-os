import { useEffect } from "react";
import { publicProfile, publicSocials } from "../data/publicSite";
import type { PublicContentEntry } from "../data/publicContentRepository";
import { usePathname } from "./navigation";

export const PUBLIC_SITE_ORIGIN = "https://miractandunyaya.com";

const siteName = "Miraç'tan Dünyaya";
const homeDescription = "Miraç Burak Yorulmaz'ın doğrulanabilir projeleri, çalışma alanları, araştırma kuyruğu ve üç günlük web sprinti.";

const publicRouteMetadata: Record<string, { title: string; description: string; ogType?: "article" }> = {
  "/": {
    title: siteName,
    description: homeDescription,
  },
  "/ben-kimim": {
    title: `Ben kimim? · ${siteName}`,
    description: "Miraç Burak Yorulmaz'ın YBS eğitimi, ürün geliştirme yaklaşımı, çalışma prensipleri ve güncel odak alanları.",
  },
  "/calismalar": {
    title: `Çalışmalarım · ${siteName}`,
    description: "Adaptive Professional Digital Worker, Juventus Academy Ankara ve YBS Vault ile Miraç Burak Yorulmaz'ın doğrulanabilir AI, ürün ve web çalışmalarını inceleyin.",
  },
  "/calismalar/juventus-academy-ankara": {
    title: `Juventus Academy Ankara vaka anlatısı · ${siteName}`,
    description: "Juventus Academy Ankara için geliştirilen public site, kayıt başvurusu ve Supabase içerik operasyonunun ürün kararlarını ve kanıt sınırlarını inceleyin.",
    ogType: "article",
  },
  "/ders-notlari": {
    title: `YBS ders notlarım · ${siteName}`,
    description: "Sakarya Üniversitesi YBS odağında yazılım, veri, karar destek, işletme ve yönetim için planlanan not koleksiyonlarını inceleyin.",
  },
  "/yazilar": {
    title: `Yazılarım ve araştırmalarım · ${siteName}`,
    description: "Yapay zekâ destekli reklam sistemleri, doğrulanabilir akademik kayıtlar ve hızlı MVP geliştirme için hazırlanan araştırma kuyruğu.",
  },
  "/3-gunluk-sprint": {
    title: `3 günlük web sprinti · ${siteName}`,
    description: "Portfolyo, etkinlik, restoran, yerel işletme ve ürün tanıtım sayfaları için kapsamı net üç günlük web sprinti.",
  },
  "/iletisim": {
    title: `Bağlantı kur · ${siteName}`,
    description: "Web projesi, ürün fikri veya üç günlük sprint için Miraç Burak Yorulmaz'ın doğrulanmış GitHub, LinkedIn ve Instagram kanallarına ulaşın.",
  },
};

function upsertMeta(attribute: "name" | "property", key: string, content: string) {
  let element = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(attribute, key);
    document.head.append(element);
  }
  element.content = content;
  element.dataset.publicManaged = "true";
}

function updateCanonical(pathname: string, indexable: boolean) {
  let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!indexable) {
    canonical?.remove();
    return;
  }

  if (!canonical) {
    canonical = document.createElement("link");
    canonical.rel = "canonical";
    document.head.append(canonical);
  }
  canonical.href = `${PUBLIC_SITE_ORIGIN}${pathname === "/" ? "/" : pathname}`;
  canonical.dataset.publicManaged = "true";
}

function updateStructuredData(pathname: string) {
  let script = document.head.querySelector<HTMLScriptElement>("#public-structured-data");
  if (!script) {
    script = document.createElement("script");
    script.id = "public-structured-data";
    script.type = "application/ld+json";
    document.head.append(script);
  }

  const graph: Record<string, unknown>[] = [
    {
      "@type": "Person",
      "@id": `${PUBLIC_SITE_ORIGIN}/#person`,
      name: publicProfile.name,
      url: `${PUBLIC_SITE_ORIGIN}/`,
      sameAs: publicSocials.flatMap((social) => social.href ? [social.href] : []),
      knowsAbout: publicProfile.focus,
    },
    {
      "@type": "WebSite",
      "@id": `${PUBLIC_SITE_ORIGIN}/#website`,
      url: `${PUBLIC_SITE_ORIGIN}/`,
      name: siteName,
      description: homeDescription,
      inLanguage: "tr-TR",
      creator: { "@id": `${PUBLIC_SITE_ORIGIN}/#person` },
    },
  ];

  if (pathname === "/calismalar/juventus-academy-ankara") {
    graph.push(
      {
        "@type": "CreativeWork",
        "@id": `${PUBLIC_SITE_ORIGIN}${pathname}#case-study`,
        name: "Juventus Academy Ankara vaka anlatısı",
        description: publicRouteMetadata[pathname].description,
        url: `${PUBLIC_SITE_ORIGIN}${pathname}`,
        inLanguage: "tr-TR",
        author: { "@id": `${PUBLIC_SITE_ORIGIN}/#person` },
        isPartOf: { "@id": `${PUBLIC_SITE_ORIGIN}/#website` },
        about: {
          "@type": "SoftwareSourceCode",
          name: "Juventus Academy Ankara",
          url: "https://www.juventusacademyankara.com/",
          codeRepository: "https://github.com/miracyorulmaz/Juventus",
          programmingLanguage: ["TypeScript", "CSS"],
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Çalışmalar", item: `${PUBLIC_SITE_ORIGIN}/calismalar` },
          { "@type": "ListItem", position: 2, name: "Juventus Academy Ankara", item: `${PUBLIC_SITE_ORIGIN}${pathname}` },
        ],
      },
    );
  }

  script.textContent = JSON.stringify({
    "@context": "https://schema.org",
    "@graph": graph,
  });
}

export function usePublicMetadata() {
  const pathname = usePathname();

  useEffect(() => {
    const dynamicContent = /^\/(yazilar|ders-notlari)\/[a-z0-9]+(?:-[a-z0-9]+)*$/u.test(pathname);
    const metadata = publicRouteMetadata[pathname] ?? (dynamicContent ? {
      title: `İçerik · ${siteName}`,
      description: "Miraç Burak Yorulmaz tarafından yayınlanan araştırma yazısı veya kişisel ders notu.",
      ogType: "article" as const,
    } : undefined);
    const indexable = Boolean(metadata);
    const title = metadata?.title ?? `Sayfa bulunamadı · ${siteName}`;
    const description = metadata?.description ?? "Aradığınız public sayfa bulunamadı. Miraç'tan Dünyaya ana sayfasına dönebilirsiniz.";
    const canonicalUrl = `${PUBLIC_SITE_ORIGIN}${pathname === "/" ? "/" : pathname}`;

    upsertMeta("name", "description", description);
    upsertMeta("name", "robots", indexable ? "index, follow, max-image-preview:large" : "noindex, follow");
    upsertMeta("property", "og:title", title);
    upsertMeta("property", "og:description", description);
    upsertMeta("property", "og:type", metadata?.ogType ?? "website");
    upsertMeta("property", "og:site_name", siteName);
    upsertMeta("property", "og:locale", "tr_TR");
    upsertMeta("property", "og:url", canonicalUrl);
    upsertMeta("name", "twitter:card", "summary");
    upsertMeta("name", "twitter:title", title);
    upsertMeta("name", "twitter:description", description);
    updateCanonical(pathname, indexable);
    updateStructuredData(pathname);

    return () => {
      document.head.querySelectorAll<HTMLElement>('[data-public-managed="true"]').forEach((element) => element.remove());
      document.head.querySelector("#public-structured-data")?.remove();
    };
  }, [pathname]);
}

export function useContentMetadata(entry: PublicContentEntry | undefined, pathname: string, missing = false) {
  useEffect(() => {
    if (!entry) {
      if (missing) {
        upsertMeta("name", "robots", "noindex, follow");
        updateCanonical(pathname, false);
        document.head.querySelector("#public-structured-data")?.remove();
      }
      return;
    }
    const title = `${entry.title} · ${siteName}`;
    const canonicalUrl = `${PUBLIC_SITE_ORIGIN}${pathname}`;
    upsertMeta("name", "description", entry.summary);
    upsertMeta("property", "og:title", title);
    upsertMeta("property", "og:description", entry.summary);
    upsertMeta("property", "og:type", "article");
    upsertMeta("property", "og:url", canonicalUrl);
    upsertMeta("name", "twitter:title", title);
    upsertMeta("name", "twitter:description", entry.summary);
    updateCanonical(pathname, true);

    const script = document.head.querySelector<HTMLScriptElement>("#public-structured-data");
    if (script) {
      script.textContent = JSON.stringify({
        "@context": "https://schema.org",
        "@graph": [
          { "@type": "Person", "@id": `${PUBLIC_SITE_ORIGIN}/#person`, name: publicProfile.name, url: `${PUBLIC_SITE_ORIGIN}/` },
          {
            "@type": entry.kind === "writing" ? "Article" : "LearningResource",
            "@id": `${canonicalUrl}#content`,
            headline: entry.title,
            name: entry.title,
            description: entry.summary,
            url: canonicalUrl,
            inLanguage: "tr-TR",
            author: { "@id": `${PUBLIC_SITE_ORIGIN}/#person` },
            ...(entry.date ? entry.kind === "writing" ? { datePublished: entry.date } : { dateModified: entry.date } : {}),
          },
          {
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: entry.kind === "writing" ? "Yazılar" : "Ders notları", item: `${PUBLIC_SITE_ORIGIN}${entry.kind === "writing" ? "/yazilar" : "/ders-notlari"}` },
              { "@type": "ListItem", position: 2, name: entry.title, item: canonicalUrl },
            ],
          },
        ],
      });
    }
  }, [entry, missing, pathname]);
}
