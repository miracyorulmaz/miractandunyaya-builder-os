# Miraç'tan Dünyaya — Builder OS

Miraç Burak Yorulmaz'ın public portfolyosu, yazı/not yayın sistemi ve özel yönetim paneli.

## İçerik

- React + TypeScript + Vite public site
- Builder OS graphite/cyan/lime tasarım sistemi
- Proje, araştırma yazısı ve ders notu yönetim paneli
- Node.js API, admin session ve rate limiting
- Neon PostgreSQL üzerinde public içerik saklama
- Vercel production yapılandırması

Bu repository yalnızca aktif Builder OS ürününü içerir. Önceki uygulamalara ait kaynak kod, veri, medya, yedek veya Git geçmişi burada bulunmaz.

## Yerel geliştirme

```powershell
npm install
Copy-Item .env.example .env.local
npm run db:migrate
npm run dev
```

Web uygulaması `http://127.0.0.1:5173`, API `http://127.0.0.1:8787` adresinde çalışır.

## Ortam değişkenleri

- `ADMIN_PASSWORD`: yönetim paneli parolası
- `DATABASE_URL`: Neon PostgreSQL bağlantısı
- `RATE_LIMIT_SECRET`: giriş rate-limit anahtarı
- `USE_LOCAL_DATA_STORE=1`: yalnız yerel geliştirmede dosya tabanlı içerik deposu

Secret değerleri Git'e eklenmez. `.env.local` yalnızca yerel makinede tutulur.

## Kalite kontrolü

```bash
npm run check
```

Bu komut typecheck, lint, web testleri, production build ve API testlerini çalıştırır.
