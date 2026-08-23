export type PublicProjectStatus = "live" | "shipped" | "prototype" | "research" | "in-progress" | "case-study-pending";

export interface PublicProjectLink {
  label: string;
  href: string;
  kind: "live" | "repository";
}

export interface PublicProject {
  id: string;
  published: boolean;
  name: string;
  label: string;
  description: string;
  outcome: string;
  tags: string[];
  status: PublicProjectStatus;
  statusLabel: string;
  detailPath?: string;
  links?: PublicProjectLink[];
}

export interface PublicSocial {
  name: "GitHub" | "LinkedIn" | "Instagram";
  handle: string;
  href?: string;
}

export const publicProfile = {
  name: "Miraç Burak Yorulmaz",
  shortName: "Miraç",
  education: "Sakarya Üniversitesi · Yönetim Bilişim Sistemleri",
  location: "Sakarya, Türkiye",
  statement: "Fikirden çalışan ürüne. Uçtan uca.",
  introduction:
    "Yazılımı, ürünü ve iş tarafını aynı masada düşünen bir YBS öğrencisiyim. Hackathon temposunda prototip çıkarıyor; web, yapay zekâ ve otomasyon fikirlerini çalışan sistemlere dönüştürüyorum.",
  focus: ["Ürün geliştirme", "Web", "LLM entegrasyonları", "Otomasyon", "Blockchain"],
} as const;

export const publicSocials: PublicSocial[] = [
  {
    name: "GitHub",
    handle: "@miracyorulmaz",
    href: "https://github.com/miracyorulmaz",
  },
  {
    name: "LinkedIn",
    handle: "Miraç Burak Yorulmaz",
    href: "https://tr.linkedin.com/in/miracburakyorulmaz",
  },
  {
    name: "Instagram",
    handle: "@miracyorulmazzz",
    href: "https://www.instagram.com/miracyorulmazzz/",
  },
];

export const publicProjects: PublicProject[] = [
  {
    id: "digital-worker-poc",
    published: true,
    name: "Adaptive Professional Digital Worker",
    label: "Finance Specialist PoC",
    description:
      "Sentetik finans verisini izinli deterministik araçlarla analiz eden; kanıta dayalı rapor, değerlendirme, yetkinlik evrimi ve sürümlü profesyonel hafıza üreten rol tabanlı dijital çalışan PoC’u.",
    outcome: "110/110 test · PASS WITH LIMITATIONS",
    tags: ["Python", "FastAPI", "LangGraph", "PostgreSQL"],
    status: "prototype",
    statusLabel: "Doğrulanmış PoC",
    links: [
      { label: "GitHub reposu", href: "https://github.com/miracyorulmaz/digital-worker-poc", kind: "repository" },
    ],
  },
  {
    id: "juventus-academy-ankara",
    published: true,
    name: "Juventus Academy Ankara",
    label: "Futbol akademisi platformu",
    description:
      "Public siteyi, kayıt başvuru akışını ve Supabase tabanlı içerik yönetimini aynı üründe birleştiren futbol akademisi platformu.",
    outcome: "Canlı ürün · içerik yönetimi ve başvuru akışı",
    tags: ["Next.js", "TypeScript", "Supabase"],
    status: "live",
    statusLabel: "Canlı",
    detailPath: "/calismalar/juventus-academy-ankara",
    links: [
      { label: "Canlı site", href: "https://www.juventusacademyankara.com/", kind: "live" },
      { label: "Kaynak kodu", href: "https://github.com/miracyorulmaz/Juventus", kind: "repository" },
    ],
  },
  {
    id: "ybs-vault",
    published: true,
    name: "YBS Vault",
    label: "Ders notu arşivi prototipi",
    description:
      "Sınıf, dönem, ders ve seçmeli ders katmanlarında gezinmeyi araştıran; mock veriyle çalışan frontend prototipi.",
    outcome: "Frontend prototipi · backend bağlı değil",
    tags: ["React", "Vite", "Tailwind CSS"],
    status: "prototype",
    statusLabel: "Prototip",
    links: [
      { label: "Canlı prototip", href: "https://ybs-vault-beta.vercel.app/", kind: "live" },
      { label: "Kaynak kodu", href: "https://github.com/miracyorulmaz/ybs-vault", kind: "repository" },
    ],
  },
  {
    id: "educhain",
    published: true,
    name: "EduChain",
    label: "Akademik güven altyapısı",
    description:
      "Not ve sertifika kayıtlarını doğrulanabilir hâle getirmeyi hedefleyen blockchain temelli ürün çalışması.",
    outcome: "Hackathon · ürün ve sistem tasarımı",
    tags: ["Blockchain", "Product", "Web"],
    status: "case-study-pending",
    statusLabel: "Vaka anlatısı bekliyor",
  },
  {
    id: "kastonom",
    published: true,
    name: "Kastonom",
    label: "Takım üretimi",
    description:
      "Belirsiz bir problem alanını ekipçe parçalayıp sunulabilir bir ürüne dönüştürdüğümüz hackathon çalışması.",
    outcome: "Hackathon · uçtan uca prototipleme",
    tags: ["MVP", "Takım", "Prototip"],
    status: "case-study-pending",
    statusLabel: "Vaka anlatısı bekliyor",
  },
];

export const juventusAcademyCaseStudy = {
  name: "Juventus Academy Ankara",
  label: "Futbol akademisi platformu",
  summary:
    "Akademinin public tanıtımını, yaş grubu programlarını, deneme antrenmanı başvurusunu ve içerik operasyonunu aynı ürün akışında birleştiren canlı web platformu.",
  status: "Canlı ürün",
  role: "Ürün tasarımı · full-stack geliştirme · deployment",
  source: "Canlı domain + açık GitHub reposu",
  stack: ["Next.js 16", "TypeScript", "Tailwind CSS 3", "Supabase", "Zod", "Resend"],
  links: [
    { label: "Canlı siteyi aç", href: "https://www.juventusacademyankara.com/", kind: "live" },
    { label: "Kaynak kodunu incele", href: "https://github.com/miracyorulmaz/Juventus", kind: "repository" },
  ] as const,
  context:
    "Ziyaretçinin akademiyi tanıması, yaşına uygun programı bulması ve ücretsiz deneme antrenmanına başvurması tek public deneyimde kurgulandı. Aynı içeriğin operasyon tarafında da güncel tutulabilmesi için genel ayarlar, programlar, antrenörler, galeri ve başvurular yönetim ekranlarına bağlandı.",
  constraints: [
    "Canlı domain ve açık kaynak kodu doğrulandı; başvuru sayısı, dönüşüm oranı veya ticari sonuç metriği paylaşılmıyor.",
    "Repodaki proses içi rate limit temel spam koruması sağlıyor; yoğun veya dağıtık trafik için harici bir rate limit katmanı gerektirir.",
    "Credential bulunmadığında public içerik kontrollü fallback veriye döner; admin ve gerçek başvuru akışı Supabase bağlantısına ihtiyaç duyar.",
  ],
  decisions: [
    {
      title: "Tanıtım ve başvuruyu tek akışta birleştirme",
      description: "Program, antrenör, galeri, sosyal medya ve konum içeriği aynı public sayfada kayıt başvurusuna bağlandı.",
    },
    {
      title: "Başvuruyu sunucu sınırında doğrulama",
      description: "Form; Server Action, Zod doğrulaması, honeypot, normalize edilmiş telefon ve public okumaya kapalı RLS politikalarıyla kuruldu.",
    },
    {
      title: "İçerik servisi için kontrollü fallback",
      description: "Supabase geçici olarak erişilemezse public yüzeyin çökmesini önleyen merkezi fallback içerik katmanı korundu.",
    },
  ],
  systemFlow: ["Supabase içerik katmanı", "Next.js public deneyim", "Zod doğrulamalı başvuru", "Admin paneli + bildirim"],
} as const;

export const researchTracks = [
  {
    index: "01",
    title: "Yapay zekâ destekli reklam sistemleri",
    description: "İçerik üretiminden dağıtıma uzanan, ölçülebilir ve otomasyona açık reklam pipeline'ları.",
    status: "Araştırma notları hazırlanıyor",
  },
  {
    index: "02",
    title: "Doğrulanabilir akademik kayıtlar",
    description: "Not ve sertifikalarda güven, sahiplik ve doğrulama problemlerine blockchain yaklaşımı.",
    status: "Ürün araştırması",
  },
  {
    index: "03",
    title: "Üç günde çalışan MVP",
    description: "Kapsamı doğru küçültüp fikirden yayına kadar ilerleyen hızlı ürün geliştirme yöntemi.",
    status: "Saha notları",
  },
] as const;

export const noteCollections = [
  {
    code: "YBS / 01",
    title: "Yazılım ve sistemler",
    description: "Programlama, sistem analizi ve web geliştirme notları.",
  },
  {
    code: "YBS / 02",
    title: "Veri ve karar",
    description: "Veri analizi, karar destek ve iş zekâsı üzerine çalışma notları.",
  },
  {
    code: "YBS / 03",
    title: "İşletme ve yönetim",
    description: "Yönetim, süreç, organizasyon ve ürünün iş tarafına dair ders notları.",
  },
] as const;

export const sprintDays = [
  {
    day: "01",
    title: "Kapsamı kilitleriz",
    description: "Hedefi, ziyaretçiyi, içeriği ve tek başarı ölçütünü netleştirir; görsel yönü birlikte seçeriz.",
  },
  {
    day: "02",
    title: "Ürünü kurarım",
    description: "Responsive arayüzü geliştirir, gerçek içerikle bütünler ve temel performans kontrollerini yaparım.",
  },
  {
    day: "03",
    title: "Yayına alırız",
    description: "Son düzeltmeleri, erişilebilirlik kontrolünü, domain ve deployment işlemlerini tamamlarız.",
  },
] as const;
