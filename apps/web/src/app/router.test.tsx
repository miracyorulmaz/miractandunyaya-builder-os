import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { publicProjects } from "../data/publicSite";
import { clearPublicProjectsCache } from "../data/publicProjectsRepository";
import { clearPublicContentCache } from "../data/publicContentRepository";
import { NavigationProvider } from "./navigation";
import { AppRouter } from "./router";

const adminSession = { role: "admin" };

function response(body: unknown, status = 200) {
  return Promise.resolve(new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } }));
}

function renderRoute(path = "/") {
  window.history.replaceState({}, "", path);
  render(<NavigationProvider><AppRouter /></NavigationProvider>);
}

describe("public site ve Builder OS yönetim akışı", () => {
  beforeEach(() => {
    window.sessionStorage.clear();
    window.localStorage.clear();
    vi.stubGlobal("fetch", vi.fn());
  });

  afterEach(() => {
    clearPublicProjectsCache();
    clearPublicContentCache();
    cleanup();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("ana sayfada Builder OS kimliğini ve ana içerik rotalarını gösterir", () => {
    renderRoute();
    expect(screen.getByRole("heading", { name: "Fikirden çalışan ürüne. Uçtan uca." })).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: "Çalışmalarım" })[0]).toHaveAttribute("href", "/calismalar");
    expect(screen.getAllByRole("link", { name: "Ders notlarım" })[0]).toHaveAttribute("href", "/ders-notlari");
    expect(screen.queryByLabelText("Parola")).not.toBeInTheDocument();
  });

  it("ana sayfa açılış yürüyüşünü yalnız ilk girişte gösterir ve klavyeyle atlatır", async () => {
    const user = userEvent.setup();
    renderRoute();

    expect(document.querySelector(".opening-walk-intro")).toBeInTheDocument();
    const skipButton = screen.getByRole("button", { name: "Tanıtımı geç" });
    skipButton.focus();
    expect(skipButton).toHaveFocus();
    await user.keyboard("{Enter}");

    expect(document.querySelector(".opening-walk-intro")).not.toBeInTheDocument();
    expect(document.body.style.overflow).toBe("");
  });

  it("public navigation aktif rotayı görsel ve semantik olarak işaretler", () => {
    renderRoute("/iletisim");
    const currentLinks = screen.getAllByRole("link", { name: /^Bağlantı kur$/ })
      .filter((link) => link.getAttribute("aria-current") === "page");
    expect(currentLinks).toHaveLength(2);
    currentLinks.forEach((link) => expect(link).toHaveAttribute("aria-current", "page"));
  });

  it("ilk yüklemede odağı taşımaz, client route değişiminde yeni H1'e taşır", async () => {
    const user = userEvent.setup();
    renderRoute();
    const initialHeading = screen.getByRole("heading", { name: "Fikirden çalışan ürüne. Uçtan uca." });
    expect(initialHeading).not.toHaveFocus();

    await user.click(screen.getAllByRole("link", { name: /^Çalışmalarım$/ })[0]);
    const nextHeading = await screen.findByRole("heading", { name: "İddia değil, doğrulanabilir çalışma." });
    await waitFor(() => expect(nextHeading).toHaveFocus());
  });

  it("mobil menü ve route bağlantısı klavyeyle çalışır", async () => {
    const user = userEvent.setup();
    renderRoute();

    const menuButton = screen.getByRole("button", { name: "Menüyü aç" });
    menuButton.focus();
    await user.keyboard("{Enter}");
    expect(menuButton).toHaveAttribute("aria-expanded", "true");

    const mobileProjectsLink = screen.getAllByRole("link", { name: /^Çalışmalarım$/ })[1];
    mobileProjectsLink.focus();
    await user.keyboard("{Enter}");

    const nextHeading = await screen.findByRole("heading", { name: "İddia değil, doğrulanabilir çalışma." });
    await waitFor(() => expect(nextHeading).toHaveFocus());
  });

  it("public route için description, canonical, sosyal metadata ve structured data üretir", async () => {
    renderRoute("/calismalar");

    await waitFor(() => {
      expect(document.title).toBe("Çalışmalarım · Miraç'tan Dünyaya");
      expect(document.head.querySelector('meta[name="description"]')).toHaveAttribute(
        "content",
        expect.stringContaining("Adaptive Professional Digital Worker"),
      );
      expect(document.head.querySelector('link[rel="canonical"]')).toHaveAttribute(
        "href",
        "https://miractandunyaya.com/calismalar",
      );
      expect(document.head.querySelector('meta[property="og:title"]')).toHaveAttribute(
        "content",
        "Çalışmalarım · Miraç'tan Dünyaya",
      );
      expect(document.head.querySelector('meta[name="twitter:card"]')).toHaveAttribute("content", "summary");
    });

    const structuredData = JSON.parse(document.head.querySelector("#public-structured-data")?.textContent ?? "{}");
    expect(structuredData["@graph"].map((entry: { "@type": string }) => entry["@type"]))
      .toEqual(["Person", "WebSite"]);
  });

  it("yayında olmayan dinamik içerik rotasını noindex yapar", async () => {
    vi.mocked(fetch).mockImplementation((input) => String(input) === "/api/public/writing" ? response({ entries: [] }) : response({ error: "unexpected" }, 500));
    renderRoute("/yazilar/yayinda-olmayan");

    expect(await screen.findByRole("heading", { name: "Bu içerik yayında değil." })).toBeInTheDocument();
    await waitFor(() => {
      expect(document.head.querySelector('meta[name="robots"]')).toHaveAttribute("content", "noindex, follow");
      expect(document.head.querySelector('link[rel="canonical"]')).not.toBeInTheDocument();
    });
  });

  it("ayrı Public Site Studio içinde proje görünürlüğünü ve sırasını kaydeder", async () => {
    const fetchMock = vi.mocked(fetch);
    let savedProjects: typeof publicProjects | undefined;
    fetchMock.mockImplementation((input, init) => {
      const url = String(input);
      if (url === "/api/auth/session") return response(adminSession);
      if (url === "/api/admin/public-projects" && init?.method === "PUT") {
        savedProjects = (JSON.parse(String(init.body)) as { projects: typeof publicProjects }).projects;
        return response({ projects: savedProjects });
      }
      if (url === "/api/admin/public-projects") return response({ projects: structuredClone(publicProjects) });
      return response({ error: "unexpected" }, 500);
    });
    const user = userEvent.setup();
    renderRoute("/yonetim/site");

    expect(await screen.findByRole("heading", { name: "Çalışmalarını seç, sırala ve yayına al." })).toBeInTheDocument();
    const projectButton = await screen.findByRole("button", { name: "Juventus Academy Ankara projesini düzenle" });
    projectButton.focus();
    await user.keyboard("{Enter}");
    const publishCheckbox = screen.getByRole("checkbox", { name: "Yayında" });
    await user.click(publishCheckbox);
    const moveButton = screen.getByRole("button", { name: "Juventus Academy Ankara projesini yukarı taşı" });
    moveButton.focus();
    await user.keyboard("{Enter}");
    const saveButton = screen.getByRole("button", { name: "Değişiklikleri kaydet" });
    saveButton.focus();
    await user.keyboard("{Enter}");

    await waitFor(() => expect(savedProjects).toBeDefined());
    expect(savedProjects?.[0].id).toBe("juventus-academy-ankara");
    expect(savedProjects?.[0].published).toBe(false);
    expect(await screen.findByText("Değişiklikler kaydedildi.")).toBeInTheDocument();
  });

  it("araştırma yazısı panelinde yeni kaydı oluşturup public detay rotasına yayınlar", async () => {
    const fetchMock = vi.mocked(fetch);
    let savedEntries: Array<Record<string, unknown>> = [];
    fetchMock.mockImplementation((input, init) => {
      const url = String(input);
      if (url === "/api/auth/session") return response(adminSession);
      if (url === "/api/admin/public-writing" && init?.method === "PUT") {
        savedEntries = (JSON.parse(String(init.body)) as { entries: Array<Record<string, unknown>> }).entries;
        return response({ entries: savedEntries });
      }
      if (url === "/api/admin/public-writing") return response({ entries: [] });
      return response({ error: "unexpected" }, 500);
    });
    const user = userEvent.setup();
    renderRoute("/yonetim/site/yazilar");

    await user.click(await screen.findByRole("button", { name: "İlk yazı kaydını ekle" }));
    await user.type(screen.getByLabelText("Başlık"), "Sistem düşüncesi");
    await user.type(screen.getByLabelText("Araştırma alanı"), "Ürün");
    await user.type(screen.getByLabelText("Özet"), "Kısa bir araştırma özeti.");
    await user.type(screen.getByLabelText("Yazı metni"), "İlk paragraf.\n\nİkinci paragraf.");
    await user.click(screen.getByRole("checkbox", { name: "Taslak" }));
    await user.click(screen.getByRole("button", { name: "Değişiklikleri kaydet" }));

    await waitFor(() => expect(savedEntries).toHaveLength(1));
    expect(savedEntries[0]).toMatchObject({ title: "Sistem düşüncesi", slug: "sistem-dusuncesi", published: true, kind: "writing" });
  });

  it("kanıtı olan projeleri doğru affordance ile, bekleyenleri bağlantısız gösterir", () => {
    renderRoute("/calismalar");

    expect(screen.getAllByRole("heading", { level: 2 })[0]).toHaveTextContent("Adaptive Professional Digital Worker");
    expect(screen.getByRole("link", { name: "GitHub reposu" }))
      .toHaveAttribute("href", "https://github.com/miracyorulmaz/digital-worker-poc");
    expect(screen.getByText("110/110 test · PASS WITH LIMITATIONS")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Juventus Academy Ankara.*Vaka anlatısını incele/ }))
      .toHaveAttribute("href", "/calismalar/juventus-academy-ankara");
    expect(screen.getByRole("link", { name: "Canlı prototip" }))
      .toHaveAttribute("href", "https://ybs-vault-beta.vercel.app/");
    expect(screen.getByRole("link", { name: "Kaynak kodu" }))
      .toHaveAttribute("href", "https://github.com/miracyorulmaz/ybs-vault");
    expect(screen.getAllByText("Vaka anlatısı bekliyor")).toHaveLength(4);
    expect(screen.queryByRole("link", { name: /EduChain/i })).not.toBeInTheDocument();
  });

  it("case study rotasında aktif proje navigasyonu, metadata ve kanıt sınırı bulunur", async () => {
    renderRoute("/calismalar/juventus-academy-ankara");

    expect(screen.getByRole("heading", { name: "Juventus Academy Ankara", level: 1 })).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: "Çalışmalarım" })[0]).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("heading", { name: "Canlı ürün, sonuç metriği değildir." })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Canlı siteyi aç/i }))
      .toHaveAttribute("href", "https://www.juventusacademyankara.com/");
    expect(screen.getByRole("link", { name: /Kaynak kodunu incele/i }))
      .toHaveAttribute("href", "https://github.com/miracyorulmaz/Juventus");

    await waitFor(() => {
      expect(document.title).toBe("Juventus Academy Ankara vaka anlatısı · Miraç'tan Dünyaya");
      expect(document.head.querySelector('link[rel="canonical"]')).toHaveAttribute(
        "href",
        "https://miractandunyaya.com/calismalar/juventus-academy-ankara",
      );
      expect(document.head.querySelector('meta[property="og:type"]')).toHaveAttribute("content", "article");
    });

    const structuredData = JSON.parse(document.head.querySelector("#public-structured-data")?.textContent ?? "{}");
    expect(structuredData["@graph"].map((entry: { "@type": string }) => entry["@type"]))
      .toEqual(["Person", "WebSite", "CreativeWork", "BreadcrumbList"]);
  });

  it("iletişim sayfasında yalnızca doğrulanmış public kanalları listeler", () => {
    renderRoute("/iletisim");
    const channels = screen.getByRole("region", { name: "İletişim kanalları" });

    expect(channels.querySelectorAll("a")).toHaveLength(3);
    expect(screen.getByRole("link", { name: /Miraç Burak Yorulmaz/ })).toHaveAttribute("href", expect.stringContaining("linkedin.com"));
    expect(screen.getByRole("link", { name: /@miracyorulmaz$/ })).toHaveAttribute("href", "https://github.com/miracyorulmaz");
    expect(screen.getByRole("link", { name: /@miracyorulmazzz$/ })).toHaveAttribute("href", "https://www.instagram.com/miracyorulmazzz/");
  });

  it("yönetim girişini yalnız Builder OS kimliğiyle gösterir", () => {
    renderRoute("/giris");

    expect(screen.getByRole("heading", { name: /İçeriği yönet\.\s*Kimliği koru\./ })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Yönetim girişi" })).toBeInTheDocument();
    expect(screen.getByLabelText("Yönetim parolası")).toBeInTheDocument();
    expect(document.querySelector(".login-paper")).not.toBeInTheDocument();
  });

  it("admin parolasıyla doğrudan yeni yönetim panelini açar", async () => {
    const fetchMock = vi.mocked(fetch);
    fetchMock.mockImplementation((input, init) => {
      const url = String(input);
      if (url === "/api/auth/login" && init?.method === "POST") return response(adminSession);
      if (url === "/api/auth/session") return response(adminSession);
      if (url === "/api/admin/public-projects") return response({ projects: structuredClone(publicProjects) });
      return response({ error: "unexpected" }, 500);
    });
    const user = userEvent.setup();
    renderRoute("/giris");

    await user.type(screen.getByLabelText("Yönetim parolası"), "örnek-parola");
    await user.click(screen.getByRole("button", { name: /Kontrol panelini aç/ }));

    expect(await screen.findByRole("heading", { name: "Çalışmalarını seç, sırala ve yayına al." })).toBeInTheDocument();
    expect(window.location.pathname).toBe("/yonetim");
  });

});
