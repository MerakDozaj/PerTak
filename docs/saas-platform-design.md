# Multi-Tenant SaaS Platform Architecture (Sektör Bazlı)

Bu doküman; Otopark, Market, Kuyumcu, Bakkal gibi sektörlere göre özelleşen bir SaaS ürününün çekirdek mimarisini ve uygulama akışını tarif eder.

## 1) Genel Mimari

### Mimari Yaklaşım
- **Frontend:** React (Vite) + Tailwind CSS
- **Backend:** Node.js (NestJS/Express) + PostgreSQL
- **Kimlik Doğrulama:** Google OAuth 2.0
- **Tenant İzolasyonu:** Hybrid model
  - Ortak tablolar: `public` şeması (tenant, user, abonelik vb.)
  - Sektör spesifik iş verisi: `tenant_<slug>` şemaları

### Tenant Stratejisi
- Tek kod tabanı, çok tenant.
- Kullanıcı login sonrası aktif tenant ve sektör seçimi yapar.
- UI bileşenleri sektör manifest'inden (feature config) yüklenir.
- Backend her istek için `tenant_id` ve `sector_code` doğrular.

### Önerilen Klasör Yapısı
```txt
saas-platform/
├─ apps/
│  ├─ web/                               # React + Vite
│  │  ├─ src/
│  │  │  ├─ app/
│  │  │  │  ├─ router.tsx
│  │  │  │  └─ providers.tsx
│  │  │  ├─ contexts/
│  │  │  │  └─ SectorContext.tsx
│  │  │  ├─ modules/
│  │  │  │  ├─ shared/
│  │  │  │  │  ├─ accounting/
│  │  │  │  │  ├─ personnel/
│  │  │  │  │  └─ inventory/
│  │  │  │  ├─ otopark/
│  │  │  │  │  ├─ pages/ParkingDashboard.tsx
│  │  │  │  │  ├─ components/VehicleEntryExit.tsx
│  │  │  │  │  └─ services/pricing.ts
│  │  │  │  ├─ market/
│  │  │  │  └─ kuyumcu/
│  │  │  ├─ services/
│  │  │  │  ├─ api.ts
│  │  │  │  ├─ auth.ts
│  │  │  │  └─ tenant.ts
│  │  │  └─ main.tsx
│  │  └─ tailwind.config.ts
│  └─ api/                               # Node.js backend
│     ├─ src/
│     │  ├─ modules/
│     │  │  ├─ auth/
│     │  │  ├─ tenants/
│     │  │  ├─ sectors/
│     │  │  ├─ accounting/
│     │  │  ├─ personnel/
│     │  │  ├─ inventory/
│     │  │  └─ parking/
│     │  ├─ middleware/
│     │  │  └─ tenant-context.ts
│     │  └─ main.ts
├─ packages/
│  ├─ ui/                                # ortak UI kit
│  ├─ config/                            # eslint/tsconfig/paylaşılan config
│  └─ types/                             # domain tipleri
├─ database/
│  ├─ migrations/
│  ├─ seeds/
│  └─ schema.sql
└─ docs/
   └─ architecture.md
```

## 2) Kullanıcı Akışı
1. Kullanıcı landing page'e gelir.
2. **Google ile Kayıt Ol** aksiyonu -> OAuth callback.
3. Yeni kullanıcıysa onboarding ekranında sektör seçer.
4. Sistem `tenant` + `tenant_members` kaydı açar.
5. Seçilen sektöre göre dashboard route'u çözülür (`/app/otopark`, `/app/market`).
6. Tüm API çağrılarında tenant context header/JWT claim ile taşınır.

## 3) Otopark Modülü (Örnek)

### Temel Domain
- Araç giriş/çıkış (plaka, araç tipi, giriş-çıkış zamanı)
- Aktif araçlar
- Kapasite yönetimi
- Dinamik tarife hesaplama

### Ücret Formülü
`Toplam = Baz + (Saat × Birim)`

Örnek:
- Baz: 60 TL
- Birim saat: 35 TL
- Süre: 3.5 saat (yukarı yuvarlanarak 4 saat)
- Toplam: `60 + (4 × 35) = 200 TL`

## 4) Ortak Modüller
- **Muhasebe:** günlük gelir/gider, kasa raporu
- **Personel:** maaş, avans, çalışma saati
- **Stok/Envanter:** sektör tipine göre alanlar
  - Market: barkod, SKT, adet
  - Kuyumcu: gram, ayar, işçilik

## 5) API Tasarım Önerisi
- `POST /auth/google/callback`
- `GET /sectors`
- `POST /tenants/select-sector`
- `POST /parking/entries`
- `PATCH /parking/entries/:id/exit`
- `GET /parking/dashboard/summary`
- `GET /accounting/daily-cash-report`

## 6) Güvenlik ve Yetkilendirme
- Google OAuth + refresh token rotation
- Row Level Security (Supabase tercihinde)
- Her tabloda `tenant_id` zorunlu
- Admin paneli için RBAC: `SUPER_ADMIN`, `TENANT_ADMIN`, `STAFF`
