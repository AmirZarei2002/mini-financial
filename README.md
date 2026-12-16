# Mini Financial | مدیریت مالی شخصی

یک وب اپ کوچک و فارسی (راست به چپ) برای ثبت درآمد و هزینه شخصی، دسته‌بندی آن‌ها و دیدن گزارش ماهانه. پروژه دانشگاهی.

## وضعیت

بک‌اند (NestJS + Prisma + SQLite) و فرانت‌اند (Next.js) کامل شده‌اند و همه نیازمندی‌های SRS را پوشش می‌دهند. برنامه کامل ویژگی‌ها در [docs/scope/scope.md](docs/scope/scope.md) است.

## بک‌اند

راهنمای کامل برای اعضای تیم: [docs/backend-guide.md](docs/backend-guide.md). خلاصه راه‌اندازی و مسیرهای API در [backend/README.md](backend/README.md) است.

```bash
cd backend
cp .env.example .env
npm install
npm run db:setup
npm run start:dev   # http://localhost:3000/api/v1
npm run test:all
```

## فرانت‌اند

Next.js 16 در پوشه [frontend](frontend)، فارسی و راست به چپ، با تاریخ شمسی. صفحه‌ها: ورود و ثبت‌نام، داشبورد (گزارش ماهانه شمسی و نمودار دسته‌ها)، تراکنش‌ها (ثبت، ویرایش، حذف، فیلتر و جست‌وجو)، حساب‌ها، دسته‌ها، انتقال، بودجه (با هشدار عبور از سقف)، اهداف پس‌انداز و تراکنش‌های تکراری.

توکن ورود در کوکی httpOnly سمت سرور Next نگه داشته می‌شود و همه درخواست‌ها از سرور Next به API می‌روند، پس به تنظیم CORS نیازی نیست.

```bash
# اول بک‌اند را روی پورت 3000 اجرا کنید (بالا)
cd frontend
npm install
npm run dev          # http://localhost:3001  (آدرس API: متغیر API_URL، پیش‌فرض http://localhost:3000/api/v1)
```

تاریخ‌ها در فرم‌ها به شکل شمسی وارد می‌شوند (مثلا ۱۴۰۵/۰۹/۲۵) و مبالغ با ارقام فارسی یا انگلیسی و با یا بدون جداکننده پذیرفته می‌شوند.

## دیتابیس

فایل [database/schema.sql](database/schema.sql) شامل ۱۰ جدول (کاربران، حساب‌ها، دسته‌ها، تراکنش‌ها، انتقال بین حساب‌ها، برچسب‌ها، بودجه، تراکنش‌های تکراری، اهداف پس‌انداز و توکن‌های ورود)، ۴ view گزارش (موجودی حساب‌ها، خلاصه ماهانه، هزینه به تفکیک دسته، وضعیت بودجه) و داده نمونه برای دو کاربر است (ali@example.com و sara@example.com با رمز password123).

ساخت دیتابیس با SQLite:

```bash
sqlite3 mini_financial.db < database/schema.sql
```

## مستندات

- [SRS](docs/srs.md)
- [Use Cases](docs/use-cases.md)
- [Activity Diagrams](docs/activity-diagrams.md)
- [Class Diagram](docs/class-diagram.md)
- [GRASP](docs/grasp.md)
- [راهنمای کامل بک‌اند](docs/backend-guide.md) (برای اعضای تیم)
- [DB Tables](docs/database.md)
