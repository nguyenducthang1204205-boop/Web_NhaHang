# Nhà Hàng 668 — Lẩu Gạch Tôm Sông

Monorepo gồm **frontend** (Next.js), **backend** (Hono + Prisma) và **package dùng chung**,
chạy trên **Cloudflare Workers** với database **D1** và kho ảnh **R2**.

```
LauGachTomSong/
├── apps/
│   ├── web/              # FRONTEND — Next.js 16 (OpenNext → Cloudflare Worker "nha-hang-668-web")
│   └── api/              # BACKEND  — Hono + Prisma 7 + D1 + R2 (Cloudflare Worker "nha-hang-668-api")
└── packages/
    └── shared/           # HỢP ĐỒNG CHUNG — schema Zod, kiểu dữ liệu, quy tắc đặt bàn
```

```
 Trình duyệt ──(đặt bàn, liên hệ: POST + CORS; ảnh /uploads/*)──────┐
     │                                                               ▼
     └──► Worker web (Next.js) ──(GET)──► Worker api (Hono) ──► Prisma ──► Cloudflare D1
                  │                              │                └────────► Cloudflare R2 (ảnh)
                  └─────── @nha-hang-668/shared ─┘
                     (cùng một schema validate ở cả 2 phía)
```

## Bắt đầu nhanh (máy dev)

Yêu cầu: **Node.js ≥ 22.12**. Không cần tài khoản Cloudflare để chạy ở máy — Wrangler giả lập D1 & R2 cục bộ
(dữ liệu nằm trong `apps/api/.wrangler/`).

```bash
npm install                                           # cài cho toàn bộ workspace
cp apps/api/.dev.vars.example apps/api/.dev.vars      # biến môi trường API (ADMIN_API_KEY…)
cp apps/web/.env.example apps/web/.env.local          # biến môi trường web
npm run setup                                         # build shared + tạo D1 cục bộ + seed dữ liệu mẫu
npm run dev                                           # chạy shared + api + web cùng lúc
```

| Địa chỉ                      | Nội dung                          |
| ---------------------------- | --------------------------------- |
| http://localhost:3000        | Website                           |
| http://localhost:3000/admin  | Trang quản trị (xem mục bên dưới) |
| http://localhost:4000/api/v1 | REST API                          |

## Lệnh thường dùng (chạy ở thư mục gốc)

| Lệnh                          | Tác dụng                                                                     |
| ----------------------------- | ---------------------------------------------------------------------------- |
| `npm run dev`                 | Chạy toàn bộ ở chế độ phát triển (tự reload)                                 |
| `npm run dev:api` / `dev:web` | Chỉ chạy backend / frontend                                                  |
| `npm run build`               | Build cả 3 package (api: kiểm tra đóng gói Worker; web: `next build`)        |
| `npm run preview:web`         | Build web thành Worker và chạy thử trên runtime Cloudflare (cổng 8787)       |
| `npm run db:migrate`          | Tạo migration sau khi sửa `prisma/schema.prisma` (tự chép sang định dạng D1) |
| `npm run db:seed`             | Nạp lại dữ liệu mẫu vào D1 cục bộ — chạy lại an toàn                         |
| `npm test`                    | Unit test (shared + api)                                                     |
| `npm run test:e2e`            | Test e2e API trên SQLite riêng, chạy đúng các file migration D1 & seed       |
| `npm run check`               | Typecheck + lint + test + format — GitHub Actions chạy lệnh này mỗi lần push |
| `npm run deploy:api` / `web`  | Deploy thủ công từ máy (cần `npx wrangler login`) — bình thường dùng GitHub  |

## 🚀 Triển khai lên Cloudflare qua GitHub

**Đang chạy:**

| Thành phần | Địa chỉ / tên                                                     |
| ---------- | ----------------------------------------------------------------- |
| Website    | https://nha-hang-668-web.nguyenducthang1204205.workers.dev        |
| API        | https://nha-hang-668-api.nguyenducthang1204205.workers.dev/api/v1 |
| D1         | `nha-hang-668` (id trong `apps/api/wrangler.jsonc`)               |
| R2         | `nha-hang-668-uploads`                                            |

Secrets đã đặt: `ADMIN_API_KEY` (cả 2 Worker, giống nhau), `ADMIN_PASSWORD` (Worker web).
URL công khai của web/api nằm trong `apps/web/.env.production` và `WEB_ORIGIN` của `apps/api/wrangler.jsonc`.

### Bật tự động deploy khi push (Workers Builds)

Làm **một lần** cho mỗi Worker: Dashboard Cloudflare → **Workers & Pages** → chọn Worker →
**Settings → Build → Connect** → chọn GitHub repo, nhánh `main`, rồi điền:

| Mục            | `nha-hang-668-api`                            | `nha-hang-668-web`                                                  |
| -------------- | --------------------------------------------- | ------------------------------------------------------------------- |
| Root directory | _để trống_ (gốc repo)                         | _để trống_ (gốc repo)                                               |
| Build command  | `npm run build:shared && npm run db:generate` | `npm run build:shared && npm run build:worker -w @nha-hang-668/web` |
| Deploy command | `npm run deploy -w @nha-hang-668/api`         | `npm run deploy:worker -w @nha-hang-668/web`                        |

- Deploy của API tự chạy **migration D1** (`wrangler d1 migrations apply --remote`) trước, nên database luôn khớp code.
- Phiên bản Node lấy từ file `.node-version` (22). Không cần thêm Build variables.
- Secret không bị ghi đè khi deploy (`keep_vars: true`). Đổi mật khẩu admin:
  `npx wrangler secret put ADMIN_PASSWORD` trong `apps/web` (hoặc trên dashboard → Variables and Secrets).
- Đổi `ADMIN_API_KEY`: đặt **cùng một giá trị** cho cả 2 Worker.

### Dựng lại từ đầu trên tài khoản khác

1. `npx wrangler d1 create nha-hang-668` → dán `database_id` vào `apps/api/wrangler.jsonc`;
   `npx wrangler r2 bucket create nha-hang-668-uploads`.
2. Sửa subdomain trong `WEB_ORIGIN` (`apps/api/wrangler.jsonc`) và `apps/web/.env.production`.
3. `npm run deploy:api`, `npm run deploy:web`, đặt các secret ở trên.
4. Nạp dữ liệu mẫu **một lần**: `npm run db:seed:remote -w @nha-hang-668/api`.

### Tránh build thừa (khuyên dùng)

Mỗi Worker → **Settings → Build → Build watch paths**:

- API: `apps/api/*`, `packages/shared/*`, `package-lock.json`
- Web: `apps/web/*`, `packages/shared/*`, `package-lock.json`

### Gắn tên miền riêng (tuỳ chọn)

Worker → **Settings → Domains & Routes → Add custom domain** (ví dụ `668.vn` cho web, `api.668.vn` cho API),
rồi cập nhật `WEB_ORIGIN` (apps/api/wrangler.jsonc) và `apps/web/.env.production` cho khớp. Khi dùng tên miền riêng,
ảnh trong R2 được cache tại CDN của Cloudflare (trên `*.workers.dev` thì không).

### Giới hạn gói miễn phí cần biết

- Worker: 100.000 request/ngày (cả 2 Worker cộng lại); dung lượng hiện tại ~0,9 MB (api) và ~1,5 MB (web), dưới mức 3 MB.
- D1: 5 GB, 5 triệu lượt đọc/ngày · R2: 10 GB · Tối ưu ảnh (`IMAGES`): 5.000 ảnh khác nhau/tháng.

## Backend — `apps/api`

```
src/
├── index.ts               # Entry của Worker: tạo Prisma client (D1) cho mỗi request
├── app.ts                 # Ghép module: prefix /api/v1, CORS, secure headers, xử lý lỗi
├── env.ts                 # Kiểu binding (DB, UPLOADS, rate limit) + validate biến môi trường
├── lib/                   # Lỗi chuẩn hoá, validate Zod, khoá quản trị, rate limit, webhook
└── modules/               # Mỗi nghiệp vụ một file: route → Prisma → mapper
    ├── menu  branches  promotions  content   # Nội dung (GET) + quản trị
    ├── reservations/      # Đặt bàn: tạo đơn, quy tắc thời gian, quản trị trạng thái
    ├── contacts           # Liên hệ / góp ý
    ├── uploads            # Tải ảnh lên R2 + phục vụ /uploads/<tên-file>
    └── health             # Healthcheck
prisma/
├── schema.prisma          # Mô hình dữ liệu (nguồn sự thật)
├── migrations/            # Migration Prisma (tạo bằng `npm run db:migrate`)
└── seed-data/             # Dữ liệu mẫu
migrations/                # Migration cho D1 (sinh tự động từ prisma/migrations — commit vào git)
scripts/                   # Đồng bộ migration D1, sinh seed.sql
wrangler.jsonc             # Cấu hình Worker: D1, R2, rate limit, biến môi trường
test/                      # Test e2e (SQLite + R2 giả lập)
```

### API v1

| Method | Endpoint                                        | Mô tả                                       |
| ------ | ----------------------------------------------- | ------------------------------------------- |
| GET    | `/api/v1/menu`                                  | Thực đơn (danh mục + món)                   |
| GET    | `/api/v1/menu/items?category=&featured=`        | Lọc món                                     |
| GET    | `/api/v1/branches` · `/branches/:id`            | Cơ sở                                       |
| GET    | `/api/v1/promotions?limit=` · `/:slug`          | Ưu đãi                                      |
| GET    | `/api/v1/testimonials` · `/api/v1/story`        | Đánh giá · Câu chuyện + FAQ                 |
| GET    | `/api/v1/settings` · `/api/v1/site-images`      | Liên hệ & MXH · Ảnh giao diện đã thay       |
| POST   | `/api/v1/reservations`                          | Đặt bàn (giới hạn 5 lần/phút/IP)            |
| POST   | `/api/v1/contacts`                              | Gửi liên hệ (3 lần/phút/IP)                 |
| GET    | `/api/v1/reservations` 🔒                       | [Quản trị] Danh sách đơn, lọc + phân trang  |
| PATCH  | `/api/v1/reservations/:code/status` 🔒          | [Quản trị] Xác nhận / huỷ / hoàn tất        |
| GET    | `/api/v1/contacts` 🔒 · PATCH `/:id/handled` 🔒 | [Quản trị] Liên hệ                          |
| \*     | `/api/v1/admin/...` 🔒                          | [Quản trị] Món, cơ sở, ưu đãi, cài đặt, ảnh |
| GET    | `/uploads/<tên-file>`                           | Ảnh đã tải lên (từ R2, cache 30 ngày)       |
| GET    | `/api/v1/health`                                | Healthcheck                                 |

🔒 cần header `x-api-key: <ADMIN_API_KEY>` (tối thiểu 24 ký tự).

**Lỗi luôn cùng một định dạng** (`ApiErrorBody`):

```json
{
  "statusCode": 422,
  "message": "Vui lòng kiểm tra lại thông tin",
  "errors": { "phone": "Số điện thoại chưa đúng định dạng" }
}
```

### Thay đổi cấu trúc database

1. Sửa `apps/api/prisma/schema.prisma`.
2. `npm run db:migrate` → Prisma tạo migration trên SQLite cục bộ (`prisma/dev.db`), script tự chép sang
   `apps/api/migrations/000X_<tên>.sql` cho D1.
3. `npm run db:migrate:local -w @nha-hang-668/api` để áp dụng vào D1 cục bộ, rồi commit & push —
   Cloudflare tự áp dụng lên D1 thật khi deploy.

> Không sửa/đổi tên file đã có trong `apps/api/migrations/` — Wrangler ghi nhớ migration đã chạy theo tên file.

## Frontend — `apps/web`

Giữ nguyên kiến trúc giao diện (xem `src/features`, `src/components`).

- `src/lib/api/server.ts` — gọi API từ Server Components.
- `src/lib/api/client.ts` — gọi API từ trình duyệt (form đặt bàn, liên hệ).
- `src/lib/data/index.ts` — repository: page chỉ gọi hàm ở đây, không biết chi tiết API.
- `wrangler.jsonc` + `open-next.config.ts` — đóng gói Next.js thành Cloudflare Worker (OpenNext).
- Build web **không cần API đang chạy** (trang render theo request).
- API lỗi → trang `error.tsx` thân thiện, có nút thử lại và hotline.

## Package dùng chung — `packages/shared`

Một nguồn sự thật cho cả hai phía: `reservationSchema`, `contactSchema` (Zod, thông báo tiếng Việt),
kiểu domain (`MenuItem`, `Branch`…), hợp đồng API (`ApiErrorBody`, `MenuResponse`…) và
`reservationRules` (giờ mở nhận khách, số khách tối đa, số ngày đặt trước).
→ Sửa quy tắc một chỗ, web và api cùng cập nhật — không bao giờ lệch nhau.

## Trang quản trị — `/admin`

Chủ nhà hàng tự cập nhật website, không cần sửa code:

| Mục                | Làm được gì                                                                                                          |
| ------------------ | -------------------------------------------------------------------------------------------------------------------- |
| **Tổng quan**      | Lượt xem trang, số khách, số đơn, **tỉ lệ chuyển đổi** (7/30 ngày); phễu đặt bàn; khách đến từ Google/Facebook/Zalo… |
| **Đơn đặt bàn**    | Xem, tìm, lọc đơn; Xác nhận / Khách đã đến / Huỷ; gọi khách 1 chạm; tải file Excel                                   |
| **Thực đơn**       | Thêm / sửa / xoá món, tải ảnh, giá, nhãn (Signature, Bán chạy…), ẩn khi hết món, chọn món nổi bật                    |
| **Ưu đãi**         | Thêm / sửa / xoá chương trình sale, ngày bắt đầu – kết thúc, điều kiện, ẩn/hiện                                      |
| **Cơ sở & bản đồ** | Địa chỉ, SĐT, giờ mở cửa, tiện ích, ảnh; **ghim Google Maps** (dán link / toạ độ / vị trí hiện tại)                  |
| **Liên hệ & MXH**  | Hotline, email, Zalo, Facebook, Instagram, TikTok, YouTube, giờ mở cửa — đổi một lần, cả web cập nhật                |
| **Hình ảnh**       | Thay ảnh hero, ảnh đầu trang, ảnh câu chuyện… (để trống = dùng ảnh mẫu)                                              |

Lưu xong là website cập nhật ngay.

- Máy dev: đặt `ADMIN_PASSWORD` và `ADMIN_API_KEY` trong `apps/web/.env.local` (key trùng `apps/api/.dev.vars`).
- Đăng nhập bằng mật khẩu → cookie httpOnly 8 giờ. Chống dò mật khẩu: tối đa 5 lần/phút/IP (Rate Limiting
  của Cloudflare). Đổi mật khẩu = đăng xuất mọi phiên.
- API key chỉ nằm ở server Next.js, không bao giờ gửi xuống trình duyệt.
- Thống kê truy cập: website tự đếm (không cookie, không lưu IP — chỉ mã băm đổi theo ngày), lưu bảng `AnalyticsEvent` trong D1. Gắn `?utm_source=facebook` / `zalo` vào link khi đăng bài để đo nguồn chính xác.
- Ảnh tải lên lưu trong R2 bucket `nha-hang-668-uploads`. Xoá món/ưu đãi không xoá file ảnh cũ.
- Cơ sở đã có đơn đặt bàn không xoá được (để giữ lịch sử) — hãy tắt “Hiển thị trên website”.
- `db:seed` chỉ nạp món/cơ sở/ưu đãi mẫu khi bảng còn trống → không ghi đè dữ liệu đã sửa ở trang quản trị.

## Hướng dẫn bảo trì

| Muốn…                                 | Làm ở đâu                                                                                          |
| ------------------------------------- | -------------------------------------------------------------------------------------------------- |
| Sửa món, giá, cơ sở, ưu đãi, liên hệ  | **Trang quản trị `/admin`**                                                                        |
| Xem / sửa dữ liệu trực tiếp           | Dashboard Cloudflare → D1 → `nha-hang-668` → Console                                               |
| Sao lưu database                      | `npx wrangler d1 export nha-hang-668 --remote --output backup.sql` (D1 còn có Time Travel 30 ngày) |
| Đổi dữ liệu mẫu ban đầu               | `apps/api/prisma/seed-data/*.ts` rồi `npm run db:seed`                                             |
| Đổi giờ nhận đặt bàn, số khách tối đa | `packages/shared/src/reservation.ts` (`reservationRules`)                                          |
| Thêm cột / bảng                       | Xem mục _Thay đổi cấu trúc database_                                                               |
| Thêm endpoint                         | Tạo file trong `apps/api/src/modules/`, gắn vào `src/app.ts`                                       |
| Nhận thông báo đơn mới                | Secret `NOTIFY_WEBHOOK_URL` của Worker API                                                         |
| Xem log lỗi                           | Dashboard → Worker → **Logs** (đã bật `observability`)                                             |
| Đổi màu sắc, tên thương hiệu          | `apps/web/src/app/globals.css`, `apps/web/src/config/site.ts`                                      |

## Bảo mật & chất lượng đã tích hợp

- Validate 2 lớp (trình duyệt + server) bằng cùng một schema; server không tin dữ liệu client.
- Rate limit chống spam (Cloudflare Rate Limiting), secure headers, CORS chỉ cho domain web, so sánh API key thời gian hằng.
- Ảnh tải lên được kiểm tra "magic bytes" (chặn file giả dạng ảnh), tối đa 5 MB.
- Lỗi không bao giờ lộ stack trace ra ngoài; cấu hình môi trường được validate.
- Giờ đặt bàn luôn tính theo **giờ Việt Nam**, bất kể server đặt ở đâu.
- Test: unit (quy tắc nghiệp vụ, schema) + e2e (gọi API thật trên database chạy đúng migration D1).

## ⚠️ Trước khi go-live

- Dữ liệu trong `apps/api/prisma/seed-data/` và `apps/web/src/config/site.ts` là **dữ liệu mẫu**
  (hotline, địa chỉ, giá, đánh giá, câu chuyện) — thay bằng thông tin thật.
- Ảnh đang dùng tạm từ Unsplash — nên thay bằng ảnh chụp thật của nhà hàng (tải lên ở `/admin`).
- Đặt `ADMIN_API_KEY` mạnh (giống nhau ở 2 Worker), `ADMIN_PASSWORD` mạnh, `WEB_ORIGIN` = domain thật của web.
