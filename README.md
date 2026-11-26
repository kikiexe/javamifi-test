# RoamFi

Toko online sewa Pocket WiFi dan eSIM untuk traveler, lengkap dengan CMS admin.

![RoamFi Preview](docs/preview.gif)

Pengunjung memilih paket, mengisi tanggal perjalanan, lalu membayar lewat Midtrans. Setelah pembayaran berhasil, n8n membuat kode aktivasi eSIM atau kode pengambilan WiFi secara otomatis. Admin mengelola paket, konten, pesanan, dan log otomasi dari CMS.

## Stack

| Bagian | Teknologi |
|---|---|
| Frontend + CMS | Next.js 15 (App Router), TypeScript, Tailwind CSS v4 |
| Backend | NestJS 11, Prisma, PostgreSQL 16, Swagger |
| Pembayaran | Midtrans Snap (sandbox), dengan simulator bawaan sebagai cadangan |
| Otomasi | n8n |
| API eksternal | Frankfurter (kurs mata uang), REST Countries (data negara) |

## Arsitektur

```mermaid
flowchart LR
  Web["Next.js :3000<br/>Storefront + CMS"] --> API["NestJS :4000"]
  API --> DB[("PostgreSQL")]
  API --> Ext["Frankfurter<br/>REST Countries"]
  API <--> MT["Midtrans Snap"]
  API -->|order.paid, cms.published| N8N["n8n :5678"]
  N8N -->|callback| API
```

Backend dibagi per domain. Tiap modul punya controller, service, dan DTO sendiri:

| Modul | Tugas |
|---|---|
| `auth` | Login admin, JWT, role guard |
| `catalog` | CRUD paket WiFi dan eSIM |
| `cms` | Artikel, banner, statistik dashboard |
| `external` | Proxy ke Frankfurter dan REST Countries, dengan cache, timeout, dan data cadangan |
| `orders` | Membuat pesanan. Harga dihitung di server, bukan dari input client |
| `payments` | Midtrans Snap, verifikasi signature webhook, simulator bawaan |
| `automation` | Mengirim event ke n8n, menerima callback, mencatat log, retry |

```text
apps/
  api/              NestJS + Prisma (schema, seed, modules/)
  web/              Next.js (storefront, checkout, /admin)
n8n/workflows/      workflow n8n siap import
postman/            Postman Collection v2.1 siap import
```

**Skema Database (PostgreSQL + Prisma)**
- `User`: Akun admin dan pelanggan dengan role (`ADMIN`, `CUSTOMER`)
- `Plan`: Katalog paket eSIM dan Pocket WiFi (tarif harian IDR, kuota, batas hari sewa)
- `Order` & `Payment`: Transaksi pemesanan (1:1), token sesi checkout, referensi Midtrans, dan kode aktivasi hasil fulfillment n8n
- `CmsArticle` & `CmsBanner`: Konten panduan perjalanan (`DRAFT` / `PUBLISHED`) dan konfigurasi hero storefront
- `AutomationLog`: Audit log setiap pengiriman webhook ke n8n beserta status HTTP, payload, dan data callback

**Keputusan Arsitektur**
- **Server-Side Pricing**: Total biaya dihitung murni di backend dari tarif database dan selisih tanggal sewa (`minDays`..`maxDays`), tidak mempercayai nominal dari client
- **Idempotent Payment Handling**: Pembayaran yang sudah berstatus final (`PAID`, `FAILED`, `EXPIRED`) diabaikan jika menerima duplikasi notifikasi webhook
- **Fault-Tolerant External API**: Integrasi Frankfurter dan REST Countries dilengkapi in-memory TTL cache, batas waktu request, dan data cadangan lokal jika API eksternal gangguan
- **Auditable Automation**: Setiap trigger ke n8n tercatat di `AutomationLog` dan bisa di-retry dari dashboard admin jika n8n sedang offline

## Alur Pembayaran

1. User memesan paket, backend membuat order berstatus `PENDING`.
2. Di halaman checkout, backend meminta Snap token ke Midtrans, lalu popup Midtrans terbuka.
3. Setelah popup selesai, backend mengecek status transaksi langsung ke Midtrans Core API. Kalau dikirim, webhook Midtrans diverifikasi dengan signature SHA-512.
4. Order menjadi `PAID`, lalu event `order.paid` dikirim ke n8n.
5. n8n membuat kode aktivasi dan memanggil balik `POST /api/automation/callback`. Order menjadi `FULFILLED`.

Pembayaran yang sama diproses sekali saja (idempotent), jadi webhook ganda tidak mengubah status dua kali.

Jika key Midtrans tidak diisi, checkout otomatis memakai simulator bawaan. Simulator ini mengirim webhook bertanda tangan HMAC-SHA256, sehingga aplikasi tetap bisa dicoba tanpa akun Midtrans.

## Instalasi

Kebutuhan: Node.js 20+, pnpm 9+, Docker (atau Podman).

```bash
cp .env.example .env
docker compose up -d          # PostgreSQL + n8n
pnpm install
pnpm db:generate
pnpm --filter @roamfi/api prisma:push
pnpm db:seed
```

Akun admin hasil seed: `admin@roamfi.id` / `admin123`

### Midtrans (opsional)

1. Daftar di [dashboard.sandbox.midtrans.com](https://dashboard.sandbox.midtrans.com).
2. Buka **Settings > Access Keys**, salin Server Key dan Client Key.
3. Isi di `.env`:

```env
MIDTRANS_SERVER_KEY=SB-Mid-server-xxxx
MIDTRANS_CLIENT_KEY=SB-Mid-client-xxxx
MIDTRANS_IS_PRODUCTION=false
```

Kartu tes: `4811 1111 1111 1114`, CVV `123`, tanggal kedaluwarsa bebas (masa depan), OTP `112233`.

Webhook Midtrans tidak bisa mencapai `localhost`. Karena itu status dicek langsung ke Midtrans setelah popup ditutup. Untuk mencoba webhook asli, expose port 4000 dengan ngrok, lalu isi Payment Notification URL di dashboard Midtrans dengan `https://<ngrok>/api/payments/midtrans/webhook`.

### n8n

1. Buka `http://localhost:5678`.
2. Import kedua file dari `n8n/workflows/`.
3. Klik **Publish** di tiap workflow.

Jika n8n mati saat ada pembayaran, kegagalannya tercatat dan bisa diulang dari `/admin/automations`.

## Menjalankan

```bash
pnpm dev:api    # http://localhost:4000/api, Swagger di /api/docs
pnpm dev:web    # http://localhost:3000, CMS di /admin
pnpm test       # unit test backend (Payments, Orders, Automation)
```

Dokumentasi & Pengujian API:
- **Swagger UI**: `http://localhost:4000/api/docs`
- **Postman Collection**: Import `postman/roamfi-api.postman_collection.json` (otomatis menyimpan JWT `{{token}}`, `{{sessionToken}}`, dan `{{orderCode}}`).

## Fitur

**Storefront**
- Daftar paket dari database, dengan filter tipe dan pencarian
- Harga dalam IDR, USD, EUR, JPY, atau SGD memakai kurs live
- Profil negara tujuan (bendera, ibu kota, kode telepon)
- Kalkulator perbandingan biaya roaming
- Panduan perjalanan dari CMS
- Halaman status pesanan dan kode aktivasi

**CMS Admin**
- Dashboard ringkasan pesanan dan pendapatan
- CRUD paket
- Artikel (draft atau publish) dan editor banner hero. Publish artikel memicu event `cms.published` ke n8n
- Daftar pesanan
- Log otomasi n8n dengan tombol retry
