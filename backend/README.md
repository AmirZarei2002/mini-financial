# بک‌اند Mini Financial

API فارسی سیستم مدیریت مالی شخصی با **NestJS**، **Prisma** و **SQLite**. ساختار پروژه نسخه سبک‌شده [nestjs-starter-kit](https://github.com/AmirZarei2002/nestjs-starter-kit) است. توضیح الگوهای GRASP: [docs/grasp.md](../docs/grasp.md). راهنمای کامل برای اعضای تیم (معماری، مسیر یک درخواست، اضافه کردن ویژگی، تست، رفع مشکلات): [docs/backend-guide.md](../docs/backend-guide.md).

## پکیج‌ها

| کار | پکیج |
|---|---|
| فریم‌ورک | `@nestjs/core`، `@nestjs/common`، `@nestjs/platform-express` |
| دیتابیس | `prisma`، `@prisma/client` (SQLite) |
| تنظیمات | `@nestjs/config` (فایل `.env`) |
| اعتبارسنجی ورودی | `class-validator`، `class-transformer` |
| محدودیت تعداد درخواست | `@nestjs/throttler` |
| لاگ | `winston` (پوشه `logs/`) |
| رمز عبور | `bcryptjs` |
| تست | `jest`، `ts-jest`، `supertest`، `@nestjs/testing` |
| کیفیت کد | `eslint`، `prettier` |

از starter kit این‌ها حذف شده‌اند چون این پروژه کوچک است: کش Redis، یک Repository جدا برای هر عملیات (این‌جا یک Repository برای هر ماژول)، فایل‌های mapper جدا، صفحه‌بندی، Docker و تولیدکننده ماژول.

## اجرا

پیش‌نیاز: Node.js 20 یا بالاتر.

```bash
cd backend
cp .env.example .env
npm install
npm run db:setup       # ساخت جدول‌ها با Prisma migration و وارد کردن داده نمونه
npm run start:dev      # http://localhost:3000/api/v1
```

| دستور | کار |
|---|---|
| `npm run db:setup` | `prisma migrate deploy` و بعد `npm run seed` |
| `npm run db:reset` | پاک کردن و ساخت دوباره دیتابیس با داده نمونه |
| `npm run build` و `npm run start:prod` | نسخه production |
| `npm run lint` | ESLint (با قوانین import starter kit) |
| `npm run format` | Prettier |

دیتابیس در `backend/prisma/dev.db` ساخته می‌شود (`DATABASE_URL` در `.env`).

**کاربران نمونه:** `ali@example.com` و `sara@example.com` با رمز `password123`.

### دیتابیس و Prisma

- جدول‌ها، قیدهای CHECK و viewهای گزارش در [prisma/migrations](prisma/migrations) هستند و از [database/schema.sql](../database/schema.sql) گرفته شده‌اند.
- [prisma/schema.prisma](prisma/schema.prisma) همان جدول‌ها را با نام‌های camelCase توصیف می‌کند.
- داده نمونه فقط یک جا نوشته شده: دستورهای `INSERT` انتهای `database/schema.sql`، که [src/prisma/seed.ts](src/prisma/seed.ts) آن‌ها را اجرا می‌کند.
- برای تغییر جدول‌ها در آینده از `npx prisma migrate dev --create-only` استفاده کنید و SQL ساخته شده را قبل از اجرا بخوانید. Prisma مقدار پیش‌فرض `CURRENT_TIMESTAMP` ستون‌های `created_at` را درست تشخیص نمی‌دهد و ممکن است بخواهد این جدول‌ها را دوباره بسازد.

## تست

```bash
npm test               # تست واحد کلاس‌های دامنه (کنار هر Entity، فایل *.spec.ts)
npm run test:e2e       # تست همه API ها از مسیر HTTP (پوشه test/)
npm run test:all       # هر دو
```

تست‌های e2e یک بار دیتابیس SQLite را با migration و داده نمونه می‌سازند و هر تست روی یک کپی جدا از آن اجرا می‌شود. تاریخ «امروز» در تست‌ها `2026-11-10` است.

## نمونه درخواست

```bash
# ورود
curl -s -X POST localhost:3000/api/v1/auth/login -H 'Content-Type: application/json' \
  -d '{"email":"ali@example.com","password":"password123"}'

# ثبت هزینه (توکن را از پاسخ ورود بردارید)
curl -s -X POST localhost:3000/api/v1/transactions -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
  -d '{"account_id":1,"category_id":7,"type":"expense","amount":600000,"date":"2026-11-10","description":"شام"}'
```

پاسخ موفق خود داده است. خطا به این شکل است:

```json
{ "statusCode": 422, "message": "حساب مبدأ و مقصد نباید یکی باشند",
  "errors": [{ "property": "to_account_id", "errors": ["حساب مبدأ و مقصد نباید یکی باشند"] }] }
```

| کد | معنی |
|---|---|
| 200 / 201 / 204 | موفق / ساخته شد / حذف شد |
| 400 | شکل ورودی نامعتبر (`message: "validation error"` و لیست `errors`) |
| 401 | توکن ندارد یا نامعتبر است |
| 403 | دسته پیش‌فرض قابل ویرایش نیست |
| 404 | پیدا نشد (یا متعلق به کاربر دیگری است، R1) |
| 409 | تکراری یا در حال استفاده |
| 422 | نقض قانون دامنه (R2، R3، R5، ...) |
| 429 | تعداد درخواست بیش از حد (`THROTTLE_LIMIT` در دقیقه) |

## مسیرهای API

همه مسیرها با پیشوند `/api/v1` هستند و به جز ثبت‌نام و ورود به هدر `Authorization: Bearer <token>` نیاز دارند. مبالغ عدد صحیح به تومان و تاریخ‌ها `YYYY-MM-DD` (میلادی) هستند؛ تبدیل به شمسی کار فرانت‌اند است.

| متد | مسیر | کار | FR |
|---|---|---|---|
| POST | `/auth/register` | ثبت‌نام (`full_name`, `email`, `password`) | FR1 |
| POST | `/auth/login` | ورود، برگرداندن توکن | FR1 |
| POST | `/auth/logout` | خروج و باطل کردن توکن | FR1 |
| GET / PUT | `/me` | دیدن و ویرایش پروفایل | FR1 |
| GET / POST | `/accounts` | لیست (با موجودی فعلی) / ساخت حساب | FR2 |
| GET / PUT / DELETE | `/accounts/:id` | دیدن / ویرایش / حذف حساب | FR2 |
| GET / POST | `/categories` | لیست (`?type=expense`) / ساخت دسته | FR4 |
| GET / PUT / DELETE | `/categories/:id` | دیدن / ویرایش / حذف دسته | FR4 |
| GET / POST | `/transactions` | جست‌وجو و فیلتر / ثبت خرج یا درآمد | FR3، FR5 |
| GET / PUT / DELETE | `/transactions/:id` | دیدن / ویرایش / حذف تراکنش | FR3 |
| GET / POST | `/transfers` | لیست / انتقال بین حساب‌ها | FR6 |
| GET / DELETE | `/transfers/:id` | دیدن / حذف انتقال | FR6 |
| GET / POST | `/tags` | لیست / ساخت برچسب | FR11 |
| GET / PUT / DELETE | `/tags/:id` | دیدن / تغییر نام / حذف برچسب | FR11 |
| GET / POST | `/budgets` | لیست با وضعیت (`?active_on=`) / ساخت بودجه | FR7 |
| GET / PUT / DELETE | `/budgets/:id` | دیدن / ویرایش / حذف بودجه | FR7 |
| GET / POST | `/recurring` | لیست / تعریف تراکنش تکراری | FR10 |
| GET / PUT / DELETE | `/recurring/:id` | دیدن / ویرایش / حذف | FR10 |
| POST | `/recurring/:id/pause`، `/resume`، `/run` | توقف / ادامه / اجرای فوری | FR10 |
| POST | `/recurring/run-due` | اجرای همه موارد سررسید شده تا امروز | FR10 |
| GET / POST | `/goals` | لیست / تعریف هدف پس‌انداز | FR8 |
| GET / PUT / DELETE | `/goals/:id` | دیدن / ویرایش / حذف هدف | FR8 |
| POST | `/goals/:id/deposit` | افزودن پس‌انداز (`amount`) | FR8 |
| GET | `/reports/monthly?month=2026-10` | گزارش ماهانه | FR9 |
| GET | `/reports?from=...&to=...` | گزارش یک بازه دلخواه | FR9 |
| GET | `/dashboard` | داشبورد: موجودی‌ها، ماه جاری، بودجه‌ها، هشدارها، اهداف | FR9 |

فیلترهای `GET /transactions`: `type`، `account_id`، `category_id`، `tag_id`، `from`، `to`، `min_amount`، `max_amount`، `q` (جست‌وجو در توضیحات).

ثبت یا ویرایش هزینه، اگر از سقف بودجه بگذرد، در پاسخ `budget_alerts` را برمی‌گرداند (R6).

## ساختار

```
backend/
├── prisma/
│   ├── schema.prisma
│   └── migrations/              جدول‌ها، قیدها و viewها (از database/schema.sql)
├── src/
│   ├── main.ts / app.module.ts / app.setup.ts
│   ├── common/                  decoratorها، DomainException، filter خطا، Rules، ابزار تاریخ، validator
│   ├── config/                  تنظیمات CORS
│   ├── shared/                  CustomLoggerService (winston)، ClockService، LoggingInterceptor
│   ├── prisma/                  PrismaService، seed
│   ├── utils/                   validation-options
│   └── modules/
│       ├── auth/  accounts/  categories/  transactions/  transfers/
│       ├── tags/  budgets/  recurring/  goals/  reports/
│       └── <module>/
│           ├── domain/          entities (+ spec)، interfaces، tokens
│           ├── application/     dtos، use-cases، services
│           ├── infrastructure/  controllers، persistence (Prisma)
│           ├── <module>.module.ts
│           └── index.ts
└── test/                        تست‌های e2e
```

مسیرهای کوتاه import: `@common/*`، `@shared/*`، `@config/*`، `@prisma/*`، `@modules/*`.
