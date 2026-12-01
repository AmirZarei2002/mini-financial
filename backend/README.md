# بک‌اند Mini Financial

API فارسی سیستم مدیریت مالی شخصی با **PHP 8.2+** و **SQLite** (از طریق PDO). بدون فریم‌ورک و بدون Composer، تا ساختار GRASP ساده و قابل دیدن باشد. توضیح الگوها: [docs/grasp.md](../docs/grasp.md).

## اجرا

پیش‌نیاز: PHP 8.2 یا بالاتر با افزونه `pdo_sqlite` (در XAMPP و نصب معمولی PHP فعال است).

```bash
cd backend
php bin/init-db.php            # ساخت دیتابیس از database/schema.sql (با داده نمونه)
php -S localhost:8000 -t public
```

با Docker و بدون نصب PHP:

```bash
docker run --rm -it -p 8000:8000 -v "$PWD/..":/app -w /app/backend php:8.4-cli php -S 0.0.0.0:8000 -t public
```

دیتابیس در `backend/storage/mini_financial.db` ساخته می‌شود (با متغیر `DB_PATH` قابل تغییر است). اگر وجود نداشته باشد، در اولین درخواست خودکار ساخته می‌شود. برای ساخت دوباره: `php bin/init-db.php --fresh`.

**کاربران نمونه:** `ali@example.com` و `sara@example.com` با رمز `password123`.

## تست

```bash
php tests/run.php              # همه تست‌ها
php tests/run.php Transfer     # فقط تست‌هایی که نامشان شامل Transfer است
```

- `tests/Unit`: تست کلاس‌های دامنه (Information Expert و Creator) بدون دیتابیس
- `tests/Api`: تست همه کنترلرها از مسیر Router با یک دیتابیس SQLite در حافظه که از `schema.sql` ساخته می‌شود

## نمونه درخواست

```bash
# ورود
curl -s -X POST localhost:8000/api/auth/login -H 'Content-Type: application/json' \
  -d '{"email":"ali@example.com","password":"password123"}'

# ثبت هزینه (توکن را از پاسخ ورود بردارید)
curl -s -X POST localhost:8000/api/transactions -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
  -d '{"account_id":1,"category_id":7,"type":"expense","amount":600000,"date":"2026-11-10","description":"شام"}'
```

پاسخ موفق به شکل `{"data": ...}` و خطا به شکل `{"error": {"message": "...", "fields": {...}}}` است.

| کد | معنی |
|---|---|
| 200 / 201 / 204 | موفق / ساخته شد / حذف شد |
| 401 | توکن ندارد یا نامعتبر است |
| 403 | دسته پیش‌فرض قابل ویرایش نیست |
| 404 | پیدا نشد (یا متعلق به کاربر دیگری است، R1) |
| 409 | تکراری یا در حال استفاده |
| 422 | ورودی نامعتبر یا نقض قانون دامنه (R2، R3، R5، ...) |

## مسیرهای API

همه مسیرها به جز ثبت‌نام و ورود به هدر `Authorization: Bearer <token>` نیاز دارند. مبالغ عدد صحیح به تومان و تاریخ‌ها `YYYY-MM-DD` (میلادی) هستند؛ تبدیل به شمسی کار فرانت‌اند است.

| متد | مسیر | کار | FR |
|---|---|---|---|
| POST | `/api/auth/register` | ثبت‌نام (`full_name`, `email`, `password`) | FR1 |
| POST | `/api/auth/login` | ورود، برگرداندن توکن | FR1 |
| POST | `/api/auth/logout` | خروج و باطل کردن توکن | FR1 |
| GET / PUT | `/api/me` | دیدن و ویرایش پروفایل | FR1 |
| GET / POST | `/api/accounts` | لیست (با موجودی فعلی) / ساخت حساب | FR2 |
| GET / PUT / DELETE | `/api/accounts/{id}` | دیدن / ویرایش / حذف حساب | FR2 |
| GET / POST | `/api/categories` | لیست (`?type=expense`) / ساخت دسته | FR4 |
| GET / PUT / DELETE | `/api/categories/{id}` | دیدن / ویرایش / حذف دسته | FR4 |
| GET / POST | `/api/transactions` | جست‌وجو و فیلتر / ثبت خرج یا درآمد | FR3، FR5 |
| GET / PUT / DELETE | `/api/transactions/{id}` | دیدن / ویرایش / حذف تراکنش | FR3 |
| GET / POST | `/api/transfers` | لیست / انتقال بین حساب‌ها | FR6 |
| GET / DELETE | `/api/transfers/{id}` | دیدن / حذف انتقال | FR6 |
| GET / POST | `/api/tags` | لیست / ساخت برچسب | FR11 |
| GET / PUT / DELETE | `/api/tags/{id}` | دیدن / تغییر نام / حذف برچسب | FR11 |
| GET / POST | `/api/budgets` | لیست با وضعیت (`?active_on=`) / ساخت بودجه | FR7 |
| GET / PUT / DELETE | `/api/budgets/{id}` | دیدن / ویرایش / حذف بودجه | FR7 |
| GET / POST | `/api/recurring` | لیست / تعریف تراکنش تکراری | FR10 |
| GET / PUT / DELETE | `/api/recurring/{id}` | دیدن / ویرایش / حذف | FR10 |
| POST | `/api/recurring/{id}/pause`، `/resume`، `/run` | توقف / ادامه / اجرای فوری | FR10 |
| POST | `/api/recurring/run-due` | اجرای همه موارد سررسید شده تا امروز | FR10 |
| GET / POST | `/api/goals` | لیست / تعریف هدف پس‌انداز | FR8 |
| GET / PUT / DELETE | `/api/goals/{id}` | دیدن / ویرایش / حذف هدف | FR8 |
| POST | `/api/goals/{id}/deposit` | افزودن پس‌انداز (`amount`) | FR8 |
| GET | `/api/reports/monthly?month=2026-10` | گزارش ماهانه | FR9 |
| GET | `/api/reports?from=...&to=...` | گزارش یک بازه دلخواه | FR9 |
| GET | `/api/dashboard` | داشبورد: موجودی‌ها، ماه جاری، بودجه‌ها، هشدارها، اهداف | FR9 |

فیلترهای `GET /api/transactions`: `type`، `account_id`، `category_id`، `tag_id`، `from`، `to`، `min_amount`، `max_amount`، `q` (جست‌وجو در توضیحات).

ثبت یا ویرایش هزینه، اگر از سقف بودجه بگذرد، در پاسخ `budget_alerts` را برمی‌گرداند (R6).

## ساختار

```
backend/
├── public/index.php        نقطه ورود HTTP
├── bootstrap.php           autoloader و تنظیمات
├── bin/init-db.php         ساخت دیتابیس
├── src/
│   ├── App.php             ساخت و اتصال همه اشیا + تعریف مسیرها
│   ├── Http/               Request, Response, Router, HttpException
│   ├── Controller/         یک کنترلر برای هر Use Case
│   ├── Domain/             کلاس‌های Class Diagram و قوانین R1..R6
│   ├── Service/            AuthService, BudgetMonitor, RecurringScheduler, DashboardService, Clock
│   ├── Repository/         CRUD با PDO
│   └── Database/           اتصال و migration
└── tests/                  Unit + Api
```
