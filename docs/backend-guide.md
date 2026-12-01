# راهنمای کامل بک‌اند Mini Financial

این سند برای اعضای تیم است تا بدون خواندن همه کدها بفهمند بک‌اند چطور کار می‌کند، چطور اجرایش کنند و چطور یک ویژگی جدید به آن اضافه کنند.

| می‌خواهید... | بخش |
|---|---|
| پروژه را روی سیستم خودتان اجرا کنید | [۲. راه‌اندازی سریع](#۲-راهاندازی-سریع) |
| بفهمید یک درخواست از کجا تا کجا می‌رود | [۵. مسیر یک درخواست](#۵-مسیر-یک-درخواست-از-ابتدا-تا-انتها) |
| بدانید هر چیزی کجای کد است | [۴. ساختار پوشه‌ها](#۴-ساختار-پوشهها) |
| با API کار کنید (مثلا برای فرانت‌اند) | [۸. قراردادهای API](#۸-قراردادهای-api) |
| یک ویژگی جدید اضافه کنید | [۱۱. اضافه کردن ویژگی جدید](#۱۱-اضافه-کردن-ویژگی-جدید) |
| تست بنویسید | [۱۲. تست‌ها](#۱۲-تستها) |
| مشکلی را حل کنید | [۱۴. رفع مشکلات رایج](#۱۴-رفع-مشکلات-رایج) |

اسناد مرتبط: [SRS](srs.md) · [Use Cases](use-cases.md) · [Class Diagram](class-diagram.md) · [جدول‌های دیتابیس](database.md) · [الگوهای GRASP](grasp.md) · [README بک‌اند](../backend/README.md)

---

## ۱. بک‌اند چه کاری می‌کند؟

یک API (REST، با خروجی JSON) برای مدیریت مالی شخصی. هر کاربر بعد از ورود می‌تواند:

- حساب‌هایش (نقدی، بانکی، کارت، کیف پول) را بسازد و موجودی هر کدام را ببیند (FR2)
- درآمد و هزینه ثبت کند و برایشان دسته و برچسب بگذارد (FR3، FR4، FR11)
- تراکنش‌ها را جست‌وجو و فیلتر کند (FR5)
- بین حساب‌هایش پول جابه‌جا کند (FR6)
- برای هر دسته بودجه بگذارد و هنگام عبور از سقف هشدار بگیرد (FR7)
- هدف پس‌انداز تعریف کند و پیشرفتش را ببیند (FR8)
- گزارش ماهانه و داشبورد بگیرد (FR9)
- تراکنش تکراری (اجاره، حقوق، اشتراک) تعریف کند (FR10)

فرانت‌اند هنوز ساخته نشده؛ فعلا با curl، Postman یا تست‌ها با API کار می‌کنیم.

---

## ۲. راه‌اندازی سریع

پیش‌نیاز: **Node.js 20 یا بالاتر**. (نیازی به نصب دیتابیس نیست؛ SQLite یک فایل است.)

```bash
cd backend
cp .env.example .env      # تنظیمات پیش‌فرض
npm install               # نصب پکیج‌ها (Prisma Client هم خودکار ساخته می‌شود)
npm run db:setup          # ساخت جدول‌ها + داده نمونه در prisma/dev.db
npm run start:dev         # اجرای سرور با reload خودکار
```

سرور روی `http://localhost:3000/api/v1` بالا می‌آید.

**کاربران نمونه** (هر دو با رمز `password123`):

| کاربر | ایمیل | داده نمونه |
|---|---|---|
| علی رضایی (id = 1) | `ali@example.com` | ۳ حساب، ۲۵ تراکنش، ۴ بودجه، ۲ هدف، ۳ تراکنش تکراری |
| سارا احمدی (id = 2) | `sara@example.com` | ۲ حساب، ۱۲ تراکنش، ۲ بودجه، ۱ هدف، ۲ تراکنش تکراری |

اولین درخواست:

```bash
# ۱. ورود و گرفتن توکن
curl -s -X POST localhost:3000/api/v1/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"ali@example.com","password":"password123"}'
# → {"token":"a945b7...","user":{...}}

# ۲. دیدن حساب‌ها با توکن
curl -s localhost:3000/api/v1/accounts -H "Authorization: Bearer <token>"
```

### دستورهای مهم

| دستور | کار |
|---|---|
| `npm run start:dev` | اجرای سرور در حالت توسعه |
| `npm run build` و `npm run start:prod` | ساخت و اجرای نسخه نهایی |
| `npm test` | تست‌های واحد |
| `npm run test:e2e` | تست‌های API |
| `npm run test:all` | هر دو |
| `npm run lint` | بررسی و اصلاح سبک کد با ESLint |
| `npm run format` | مرتب کردن کد با Prettier |
| `npm run db:setup` | اجرای migrationها + داده نمونه |
| `npm run db:reset` | پاک کردن کامل دیتابیس و ساخت دوباره با داده نمونه |
| `npm run seed` | فقط وارد کردن داده نمونه (اگر دیتابیس خالی باشد) |
| `npx prisma studio` | دیدن و ویرایش داده‌ها در مرورگر |

### متغیرهای `.env`

| متغیر | پیش‌فرض | توضیح |
|---|---|---|
| `DATABASE_URL` | `file:./dev.db` | مسیر فایل SQLite (نسبت به پوشه `prisma/`) |
| `PORT` | `3000` | پورت سرور |
| `CORS_ORIGIN` | `http://localhost:3000,http://localhost:5173` | آدرس‌هایی که فرانت‌اند از آن‌ها اجازه درخواست دارد |
| `CORS_CREDENTIALS` | `false` | ارسال cookie بین دامنه‌ها |
| `CORS_HEADERS` | `Content-Type,Authorization` | هدرهای مجاز |
| `THROTTLE_LIMIT` | `100` | حداکثر درخواست در دقیقه از هر کاربر |

---

## ۳. فناوری‌ها

| فناوری | کاربرد در پروژه |
|---|---|
| **NestJS 11** (TypeScript) | فریم‌ورک اصلی: ماژول‌ها، کنترلرها، تزریق وابستگی |
| **Prisma 6** | ORM؛ ارتباط با دیتابیس، migration و seed |
| **SQLite** | دیتابیس (یک فایل؛ برای پروژه دانشگاهی کافی است) |
| **class-validator** و **class-transformer** | بررسی ورودی درخواست‌ها (DTO) |
| **@nestjs/config** | خواندن تنظیمات از `.env` |
| **@nestjs/throttler** | محدود کردن تعداد درخواست |
| **winston** | لاگ (کنسول و پوشه `logs/`) |
| **bcryptjs** | hash رمز عبور |
| **Jest** و **supertest** | تست واحد و تست API |
| **ESLint** و **Prettier** | یکسان نگه داشتن سبک کد |

ساختار پروژه نسخه سبک‌شده [nestjs-starter-kit](https://github.com/AmirZarei2002/nestjs-starter-kit) است. چیزهایی مثل کش Redis، Docker و صفحه‌بندی حذف شده‌اند چون این پروژه کوچک است.

---

## ۴. ساختار پوشه‌ها

```
backend/
├── prisma/
│   ├── schema.prisma               مدل‌های دیتابیس برای Prisma
│   ├── migrations/                 SQL ساخت جدول‌ها (از database/schema.sql)
│   └── dev.db                      فایل دیتابیس (در git نیست)
├── src/
│   ├── main.ts                     نقطه شروع برنامه
│   ├── app.module.ts               ماژول اصلی: همه ماژول‌ها اینجا وصل می‌شوند
│   ├── app.setup.ts                تنظیمات سراسری (پیشوند /api، نسخه v1، CORS، ValidationPipe)
│   ├── common/                     چیزهای مشترک و کوچک
│   │   ├── constants/              ثابت‌ها (مثل TRANSACTION_TYPES)
│   │   ├── decorators/             @Public()، @UserId()، @BearerToken()
│   │   ├── exceptions/             DomainException (خطای قانون دامنه)
│   │   ├── filters/                AllExceptionsFilter (تبدیل خطا به JSON)
│   │   ├── utils/                  Rules (بررسی‌های دامنه)، ابزار تاریخ
│   │   └── validators/             @IsDateOnly()
│   ├── config/                     تنظیمات CORS
│   ├── shared/                     سرویس‌های سراسری: لاگ (winston)، ClockService
│   ├── prisma/                     PrismaService و اسکریپت seed
│   ├── utils/                      تنظیمات ValidationPipe (پیام‌های فارسی)
│   └── modules/                    ویژگی‌ها، هر کدام یک ماژول
│       ├── auth/                   ثبت‌نام، ورود، خروج، پروفایل، AuthGuard
│       ├── accounts/               حساب‌ها و موجودی
│       ├── categories/             دسته‌ها
│       ├── transactions/           درآمد و هزینه، جست‌وجو
│       ├── transfers/              انتقال بین حساب‌ها
│       ├── tags/                   برچسب‌ها
│       ├── budgets/                بودجه و هشدار
│       ├── recurring/              تراکنش‌های تکراری
│       ├── goals/                  اهداف پس‌انداز
│       └── reports/                گزارش ماهانه و داشبورد
└── test/                           تست‌های e2e (API)
```

### داخل هر ماژول

همه ماژول‌ها شکل یکسانی دارند. مثلا `accounts`:

```
modules/accounts/
├── domain/                                   ← قلب ماژول؛ هیچ وابستگی به Nest یا Prisma ندارد
│   ├── entities/
│   │   ├── account.entity.ts                 کلاس AccountEntity (از Class Diagram) + قوانین
│   │   └── account.entity.spec.ts            تست واحد همین کلاس
│   ├── interfaces/
│   │   └── account.repository.interface.ts   قرارداد: «مخزن حساب چه متدهایی دارد»
│   ├── tokens/
│   │   └── account.tokens.ts                 ACCOUNT_REPOSITORY (برای تزریق)
│   └── index.ts
├── application/                              ← منطق هر Use Case
│   ├── dtos/                                 شکل ورودی درخواست‌ها
│   │   ├── create-account.dto.ts
│   │   └── update-account.dto.ts
│   ├── use-cases/                            یک کلاس برای هر Use Case
│   │   ├── get-accounts.usecase.ts
│   │   ├── get-account-by-id.usecase.ts
│   │   ├── create-account.usecase.ts
│   │   ├── update-account.usecase.ts
│   │   └── delete-account.usecase.ts
│   └── index.ts
├── infrastructure/                           ← ارتباط با دنیای بیرون
│   ├── controllers/
│   │   └── account.controller.ts             مسیرهای HTTP
│   ├── persistence/
│   │   └── account.repository.ts             پیاده‌سازی مخزن با Prisma
│   └── index.ts
├── accounts.module.ts                        اتصال همه این‌ها به هم
└── index.ts
```

**قانون طلایی وابستگی‌ها:** `infrastructure` → `application` → `domain`. هیچ‌وقت برعکس. یعنی:

- Entity هیچ‌وقت Prisma یا Nest را import نمی‌کند.
- Use Case فقط interface مخزن را می‌شناسد، نه کلاس Prisma را.
- فقط Repository با Prisma حرف می‌زند.

---

## ۵. مسیر یک درخواست از ابتدا تا انتها

مثال: علی یک هزینه ۶۰۰,۰۰۰ تومانی رستوران ثبت می‌کند.

```http
POST /api/v1/transactions
Authorization: Bearer a945b7...
Content-Type: application/json

{ "account_id": 1, "category_id": 7, "type": "expense", "amount": 600000, "date": "2026-11-10" }
```

```mermaid
sequenceDiagram
    participant C as Client
    participant T as ThrottlerGuard
    participant G as AuthGuard
    participant V as ValidationPipe
    participant Ctl as TransactionController
    participant UC as CreateTransactionUseCase
    participant Ref as TransactionReferencesService
    participant A as AccountEntity
    participant R as TransactionRepository
    participant BM as BudgetMonitor
    C->>T: POST /api/v1/transactions
    T->>G: تعداد درخواست مجاز است
    G->>G: بررسی توکن → userId = 1
    G->>V: request.userId = 1
    V->>V: بررسی body با CreateTransactionDto
    V->>Ctl: dto
    Ctl->>UC: execute(userId, dto)
    UC->>Ref: account(1, userId) و category(7, userId)
    Ref-->>UC: AccountEntity، CategoryEntity (مال همین کاربر؟ R1)
    UC->>A: recordTransaction(category, ...)
    A-->>UC: TransactionEntity (بررسی R2 و R3)
    UC->>R: save(transaction)
    R-->>UC: تراکنش ذخیره شده
    UC->>BM: alertsFor(transaction)
    BM-->>UC: ["هزینه دسته «رستوران» از سقف بودجه ... عبور کرد"]
    UC-->>C: 201 + تراکنش + budget_alerts
```

قدم به قدم:

1. **ThrottlerGuard** (سراسری): اگر بیش از `THROTTLE_LIMIT` درخواست در دقیقه آمده باشد، پاسخ `429` می‌دهد.
2. **AuthGuard** ([auth.guard.ts](../backend/src/modules/auth/infrastructure/guards/auth.guard.ts)): توکن را از هدر می‌خواند و با `AuthTokenService` شناسه کاربر را پیدا می‌کند. اگر نبود، `401`. اگر مسیر `@Public()` باشد (ثبت‌نام و ورود)، این مرحله رد می‌شود.
3. **ValidationPipe**: body را با `CreateTransactionDto` مقایسه می‌کند. اگر مثلا `amount` عدد نباشد، `400` با لیست خطاها برمی‌گرداند. فیلدهای اضافه حذف می‌شوند.
4. **Controller** ([transaction.controller.ts](../backend/src/modules/transactions/infrastructure/controllers/transaction.controller.ts)): فقط `userId` و `dto` را به Use Case می‌دهد. هیچ منطقی ندارد.
5. **Use Case** ([create-transaction.usecase.ts](../backend/src/modules/transactions/application/use-cases/create-transaction.usecase.ts)): کار را هماهنگ می‌کند (الگوی GRASP Controller).
6. **Entity**: `AccountEntity.recordTransaction()` تراکنش را می‌سازد (الگوی Creator) و قوانین را بررسی می‌کند. اگر قانونی شکسته شود، `DomainException` پرتاب می‌شود.
7. **Repository** ([transaction.repository.ts](../backend/src/modules/transactions/infrastructure/persistence/transaction.repository.ts)): با Prisma در دیتابیس ذخیره می‌کند.
8. **BudgetMonitor**: اگر هزینه از سقف بودجه آن دسته گذشته باشد، پیام هشدار می‌سازد (قانون R6).
9. **پاسخ**: Nest شیء را با متد `toJSON()` آن به JSON تبدیل می‌کند (نام فیلدها snake_case).
10. اگر در هر مرحله خطایی پرتاب شود، **AllExceptionsFilter** ([all-exceptions.filter.ts](../backend/src/common/filters/all-exceptions.filter.ts)) آن را به JSON با کد درست تبدیل می‌کند.

---

## ۶. ماژول‌ها در یک نگاه

| ماژول | Entity | Use Caseها | سرویس‌ها | مسیر پایه |
|---|---|---|---|---|
| `auth` | `UserEntity` | Register، Login، Logout، GetProfile، UpdateProfile | `AuthTokenService` (ساخت و بررسی توکن)، `AuthGuard` | `/auth`، `/me` |
| `accounts` | `AccountEntity` | GetAccounts، GetAccountById، CreateAccount، UpdateAccount، DeleteAccount | | `/accounts` |
| `categories` | `CategoryEntity` | GetCategories، GetCategoryById، CreateCategory، UpdateCategory، DeleteCategory | | `/categories` |
| `transactions` | `TransactionEntity` | SearchTransactions، GetTransactionById، CreateTransaction، UpdateTransaction، DeleteTransaction | `TransactionReferencesService` (پیدا کردن حساب و دسته و برچسب کاربر) | `/transactions` |
| `transfers` | `TransferEntity` | GetTransfers، GetTransferById، CreateTransfer، DeleteTransfer | | `/transfers` |
| `tags` | `TagEntity` | GetTags، GetTagById، CreateTag، UpdateTag، DeleteTag | | `/tags` |
| `budgets` | `BudgetEntity` | GetBudgets، GetBudgetById، CreateBudget، UpdateBudget، DeleteBudget | `BudgetMonitor` (هشدار بودجه) | `/budgets` |
| `recurring` | `RecurringTransactionEntity` | GetRecurring، GetRecurringById، CreateRecurring، UpdateRecurring، DeleteRecurring، SetRecurringActive، RunRecurring، RunDueRecurring | `RecurringScheduler` (اجرای موارد سررسید) | `/recurring` |
| `goals` | `SavingsGoalEntity` | GetGoals، GetGoalById، CreateGoal، UpdateGoal، DepositToGoal، DeleteGoal | | `/goals` |
| `reports` | `ReportEntity` | GetPeriodReport، GetMonthlyReport، GetDashboard | | `/reports`، `/dashboard` |

### وابستگی بین ماژول‌ها

ماژول‌ها فقط از طریق **token** مخزن یا سرویسی که export شده به هم دسترسی دارند:

```mermaid
flowchart LR
    transactions --> accounts
    transactions --> categories
    transactions --> tags
    transactions --> budgets
    budgets --> categories
    transfers --> accounts
    recurring --> transactions
    reports --> accounts
    reports --> transactions
    reports --> budgets
    reports --> goals
    reports --> recurring
```

مثلا `TransfersModule` در `imports` خود `AccountsModule` را دارد و از `ACCOUNT_REPOSITORY` که آن ماژول export کرده استفاده می‌کند.

---

## ۷. لایه دامنه و قوانین

### Entityها

هر Entity یک کلاس ساده TypeScript است که:

- در **constructor** داده‌هایش را بررسی می‌کند (شیء نامعتبر ساخته نمی‌شود).
- **رفتار** دارد، نه فقط داده (مثلا `getCurrentBalance()`، `isOverBudget()`، `addSaving()`).
- با **`toJSON()`** شکل پاسخ API را تعیین می‌کند (نام‌ها snake_case).

```ts
const budget = new BudgetEntity(null, 1, 6, 3_000_000, '2026-11-01', '2026-11-30');
budget.spent = 3_200_000;
budget.isOverBudget();   // true
budget.alertMessage();   // "هزینه دسته «...» از سقف بودجه 3,000,000 تومان عبور کرد (200,000 تومان بیشتر)."
```

### قوانین دامنه (از SRS)

| قانون | معنی | کجا در کد |
|---|---|---|
| R1 | هر داده فقط مال یک کاربر است | همه Repositoryها با `userId` جست‌وجو می‌کنند (`findForUser`). داده کاربر دیگر `404` می‌دهد |
| R2 | مبلغ > ۰ و نوع `income` یا `expense` | سازنده `TransactionEntity` با `Rules.positiveAmount` و `Rules.oneOf` |
| R3 | هر تراکنش دسته دارد؛ نام دسته تکراری نیست | `CategoryEntity.assertCanClassify()`، `nameTaken()`، دسته در حال استفاده حذف نمی‌شود |
| R4 | موجودی = اولیه + درآمد − هزینه ± انتقال | `AccountEntity.getCurrentBalance()` |
| R5 | مبدأ و مقصد انتقال یکی نباشند | `AccountEntity.transferTo()` و سازنده `TransferEntity` |
| R6 | عبور از سقف بودجه هشدار دارد | `BudgetEntity.isOverBudget()` و `BudgetMonitor` |

### `Rules` و `DomainException`

بررسی‌های تکراری در [rules.util.ts](../backend/src/common/utils/rules.util.ts) هستند: `notBlank`، `positiveAmount`، `oneOf`، `date`. اگر بررسی شکست بخورد، `DomainException(پیام، نام فیلد)` پرتاب می‌شود و کاربر `422` می‌گیرد.

```ts
throw new DomainException('حساب مبدأ و مقصد نباید یکی باشند', 'to_account_id');
```

### الگوهای GRASP

خلاصه (جزئیات کامل در [grasp.md](grasp.md)):

| الگو | در این پروژه |
|---|---|
| Information Expert | هر Entity کاری را انجام می‌دهد که داده‌اش را دارد (موجودی، وضعیت بودجه، پیشرفت هدف، جمع گزارش) |
| Creator | `Account` تراکنش و انتقال را می‌سازد، `Category` بودجه را، `RecurringTransaction` تراکنش را |
| Controller | هر Use Case یک کلاس است که فقط هماهنگ می‌کند |
| Low Coupling | Use Caseها فقط interface مخزن را می‌شناسند؛ پیاده‌سازی با token تزریق می‌شود |
| High Cohesion | هر کلاس یک کار (هر Use Case، `BudgetMonitor`، `AuthTokenService`، ...) |
| Pure Fabrication | Repositoryها |
| Indirection | `AuthGuard`، `AllExceptionsFilter`، tokenها |
| Protected Variations | interface مخزن‌ها، `ClockService` |

---

## ۸. قراردادهای API

### قواعد کلی

| موضوع | قاعده |
|---|---|
| پیشوند | همه مسیرها با `/api/v1` شروع می‌شوند |
| احراز هویت | هدر `Authorization: Bearer <token>` (به جز ثبت‌نام و ورود) |
| مدت اعتبار توکن | ۳۰ روز؛ با خروج باطل می‌شود |
| نام فیلدها | snake_case (`account_id`، `current_balance`) |
| مبالغ | عدد صحیح به **تومان** (مثلا `600000`) |
| تاریخ‌ها | میلادی، به شکل `YYYY-MM-DD`. تبدیل به شمسی کار فرانت‌اند است |
| زمان ایجاد | `created_at` به شکل `2026-11-10 12:00:00` (UTC) |
| پاسخ موفق | خود داده (شیء یا آرایه)، بدون wrapper |

### کدهای وضعیت

| کد | کی |
|---|---|
| `200` | موفق |
| `201` | ساخته شد (POST) |
| `204` | حذف شد (بدون body) |
| `400` | شکل ورودی غلط (فیلد نیست، نوعش غلط است) |
| `401` | توکن ندارد یا نامعتبر است |
| `403` | اجازه ندارد (مثلا ویرایش دسته پیش‌فرض) |
| `404` | پیدا نشد، یا متعلق به کاربر دیگری است |
| `409` | تکراری است یا جای دیگری استفاده شده |
| `422` | ورودی درست است ولی قانون دامنه را می‌شکند (R2، R3، R5، ...) |
| `429` | تعداد درخواست بیش از حد |

### شکل خطاها

خطای ورودی (`400`):

```json
{
  "message": "validation error",
  "errors": [
    { "property": "amount", "errors": ["amount باید عدد صحیح باشد"] },
    { "property": "period_start", "errors": ["period_start الزامی است"] }
  ],
  "statusCode": 400
}
```

خطای قانون دامنه (`422`):

```json
{
  "statusCode": 422,
  "message": "حساب مبدأ و مقصد نباید یکی باشند",
  "errors": [{ "property": "to_account_id", "errors": ["حساب مبدأ و مقصد نباید یکی باشند"] }]
}
```

بقیه خطاها (`401`، `403`، `404`، `409`):

```json
{ "message": "حساب پیدا نشد", "error": "Not Found", "statusCode": 404 }
```

فرانت‌اند می‌تواند `errors[].property` را به فیلد فرم وصل کند و پیام را زیر همان فیلد نشان دهد.

### همه مسیرها

| متد | مسیر | کار | ورودی اصلی |
|---|---|---|---|
| POST | `/auth/register` | ثبت‌نام | `full_name`, `email`, `password` (حداقل ۸ کاراکتر) |
| POST | `/auth/login` | ورود | `email`, `password` |
| POST | `/auth/logout` | خروج | |
| GET | `/me` | پروفایل | |
| PUT | `/me` | ویرایش پروفایل | `full_name?`, `currency?` (`IRT`، `IRR`، `USD`، `EUR`) |
| GET | `/accounts` | لیست حساب‌ها با موجودی | |
| POST | `/accounts` | ساخت حساب | `name`, `type` (`cash`، `bank`، `card`، `wallet`), `initial_balance?` |
| GET / PUT / DELETE | `/accounts/:id` | دیدن / ویرایش / حذف | PUT: `name?`, `type?`, `initial_balance?`, `is_active?` |
| GET | `/categories?type=` | دسته‌های پیش‌فرض + دسته‌های کاربر | `type?` (`income` یا `expense`) |
| POST | `/categories` | ساخت دسته | `name`, `type`, `color?` (`#RRGGBB`) |
| GET / PUT / DELETE | `/categories/:id` | دیدن / ویرایش / حذف | دسته‌های پیش‌فرض فقط خواندنی‌اند |
| GET | `/transactions` | جست‌وجو و فیلتر | پایین را ببینید |
| POST | `/transactions` | ثبت درآمد یا هزینه | `account_id`, `category_id`, `type`, `amount`, `date`, `description?`, `tag_ids?` |
| GET / PUT / DELETE | `/transactions/:id` | دیدن / ویرایش / حذف | PUT: هر کدام از فیلدهای بالا |
| GET | `/transfers` | لیست انتقال‌ها | |
| POST | `/transfers` | انتقال بین حساب‌ها | `from_account_id`, `to_account_id`, `amount`, `date`, `description?` |
| GET / DELETE | `/transfers/:id` | دیدن / حذف | |
| GET / POST | `/tags` | لیست / ساخت برچسب | `name` |
| GET / PUT / DELETE | `/tags/:id` | دیدن / تغییر نام / حذف | |
| GET | `/budgets?active_on=` | لیست بودجه‌ها با مبلغ خرج شده | `active_on?` (تاریخ) |
| POST | `/budgets` | ساخت بودجه | `category_id` (دسته هزینه), `amount`, `period_start`, `period_end` |
| GET / PUT / DELETE | `/budgets/:id` | دیدن / ویرایش / حذف | PUT: `amount?`, `period_start?`, `period_end?` |
| GET | `/recurring` | لیست تراکنش‌های تکراری | |
| POST | `/recurring` | تعریف تراکنش تکراری | `account_id`, `category_id`, `type`, `amount`, `frequency` (`daily`، `weekly`، `monthly`، `yearly`), `start_on`, `end_on?`, `description?` |
| GET / PUT / DELETE | `/recurring/:id` | دیدن / ویرایش / حذف | |
| POST | `/recurring/:id/pause` | توقف | |
| POST | `/recurring/:id/resume` | ادامه | |
| POST | `/recurring/:id/run` | اجرای فوری نوبت بعدی | |
| POST | `/recurring/run-due` | ساخت همه تراکنش‌های سررسید شده تا امروز | |
| GET | `/goals` | لیست اهداف پس‌انداز | |
| POST | `/goals` | تعریف هدف | `name`, `target_amount`, `saved_amount?`, `deadline?` |
| GET / PUT / DELETE | `/goals/:id` | دیدن / ویرایش / حذف | PUT: `deadline: null` مهلت را حذف می‌کند |
| POST | `/goals/:id/deposit` | افزودن پس‌انداز | `amount` |
| GET | `/reports/monthly?month=YYYY-MM` | گزارش ماهانه (پیش‌فرض: ماه جاری) | |
| GET | `/reports?from=&to=` | گزارش بازه دلخواه | `from`, `to` |
| GET | `/dashboard` | داشبورد | |

**فیلترهای `GET /transactions`** (همه اختیاری، قابل ترکیب):

| پارامتر | مثال | معنی |
|---|---|---|
| `type` | `expense` | فقط درآمد یا فقط هزینه |
| `account_id` | `2` | یک حساب |
| `category_id` | `9` | یک دسته |
| `tag_id` | `1` | تراکنش‌هایی که این برچسب را دارند |
| `from` / `to` | `2026-10-01` | بازه تاریخ |
| `min_amount` / `max_amount` | `100000` | بازه مبلغ |
| `q` | `اجاره` | جست‌وجو در توضیحات |

```
GET /api/v1/transactions?type=expense&from=2026-10-01&to=2026-10-31&min_amount=500000
```

### نمونه پاسخ‌ها

حساب (`GET /accounts/1`):

```json
{
  "id": 1, "name": "کیف پول نقدی", "type": "cash",
  "initial_balance": 2000000, "current_balance": 550000,
  "is_active": true, "created_at": "2026-12-01 07:06:12"
}
```

ثبت هزینه (`POST /transactions`):

```json
{
  "id": 38, "account_id": 1, "account_name": "کیف پول نقدی",
  "category_id": 7, "category_name": "رستوران",
  "type": "expense", "amount": 600000, "date": "2026-11-10",
  "description": "شام با دوستان", "tag_ids": [], "created_at": "2026-12-01 07:06:29",
  "budget_alerts": ["هزینه دسته «رستوران» از سقف بودجه 1,500,000 تومان عبور کرد (50,000 تومان بیشتر)."]
}
```

بودجه (`GET /budgets`):

```json
{
  "id": 1, "category_id": 6, "category_name": "خوراک", "amount": 3000000,
  "period_start": "2026-10-23", "period_end": "2026-11-21",
  "spent": 480000, "remaining": 2520000, "usage_percent": 16,
  "is_over_budget": false, "alert": null
}
```

گزارش ماهانه (`GET /reports/monthly?month=2026-10`):

```json
{
  "month": "2026-10", "from": "2026-10-01", "to": "2026-10-31",
  "total_income": 25350000, "total_expense": 15480000, "balance": 9870000,
  "transaction_count": 9,
  "expense_by_category": [{ "category_id": 9, "category_name": "اجاره", "total": 8000000, "percent": 51.7 }],
  "income_by_category": [{ "category_id": 1, "category_name": "حقوق", "total": 25000000, "percent": 98.6 }]
}
```

داشبورد (`GET /dashboard`) شامل: `month`، `total_balance`، `accounts`، `this_month` (گزارش ماه جاری)، `budgets`، `budget_alerts`، `savings_goals` و `upcoming_recurring` (تراکنش‌های تکراری ۷ روز آینده).

---

## ۹. دیتابیس

### منبع حقیقت

| فایل | نقش |
|---|---|
| [database/schema.sql](../database/schema.sql) | طراحی اصلی دیتابیس (جدول‌ها، قیدها، viewها) + **داده نمونه**. سند پروژه است |
| [prisma/migrations/.../migration.sql](../backend/prisma/migrations) | همان جدول‌ها و قیدها و viewها، بدون داده نمونه. Prisma با این‌ها دیتابیس را می‌سازد |
| [prisma/schema.prisma](../backend/prisma/schema.prisma) | توصیف همان جدول‌ها برای Prisma Client (نام‌های camelCase با `@map` به ستون‌های snake_case) |
| [src/prisma/seed.ts](../backend/src/prisma/seed.ts) | دستورهای `INSERT` انتهای `schema.sql` را اجرا می‌کند |

جدول‌ها: `users`، `api_tokens`، `accounts`، `categories`، `transactions`، `transaction_tags`، `transfers`، `tags`، `budgets`، `recurring_transactions`، `savings_goals`. توضیح هر ستون در [database.md](database.md) است.

چند نکته:

- **دسته‌های پیش‌فرض** (خوراک، حقوق، ...) `user_id = NULL` دارند و همه کاربران آن‌ها را می‌بینند.
- **مبالغ** `BIGINT` هستند (تومان، بدون اعشار). در کد به `number` تبدیل می‌شوند.
- **تاریخ‌ها** متن `YYYY-MM-DD` هستند، پس مقایسه و مرتب‌سازی‌شان ساده است.
- **موجودی حساب** در دیتابیس ذخیره نمی‌شود؛ هر بار از روی تراکنش‌ها و انتقال‌ها حساب می‌شود (R4).
- **توکن ورود** خودش ذخیره نمی‌شود، فقط hash آن (SHA-256).

### Repository چطور کار می‌کند

هر Repository داده Prisma را به Entity تبدیل می‌کند (و برعکس). Use Caseها هیچ‌وقت شیء Prisma نمی‌بینند.

```ts
@Injectable()
export class TagRepository implements ITagRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findForUser(id: number, userId: number): Promise<TagEntity | null> {
    const row = await this.prisma.tag.findFirst({ where: { id, userId } }); // R1
    return row ? TagRepository.toEntity(row) : null;
  }

  private static toEntity(row: Tag): TagEntity {
    return new TagEntity(row.id, row.userId, row.name);
  }
}
```

### تغییر دادن دیتابیس

1. `prisma/schema.prisma` را تغییر دهید.
2. یک migration بسازید **بدون اجرا**:
   ```bash
   npx prisma migrate dev --create-only --name add_something
   ```
3. فایل SQL ساخته شده در `prisma/migrations/` را بخوانید. اگر Prisma خواسته جدول‌هایی را که تغییر نداده‌اید دوباره بسازد (به خاطر پیش‌فرض `CURRENT_TIMESTAMP` ستون‌های `created_at`)، آن بخش‌ها را پاک کنید.
4. اجرا: `npx prisma migrate dev`
5. `database/schema.sql` و `docs/database.md` را هم به‌روز کنید تا سند پروژه با کد یکی بماند.

---

## ۱۰. احراز هویت

```mermaid
sequenceDiagram
    participant C as Client
    participant L as LoginUseCase
    participant U as UserEntity
    participant T as AuthTokenService
    C->>L: POST /auth/login {email, password}
    L->>U: verifyPassword(password)  (bcrypt)
    U-->>L: true
    L->>T: issue(userId)
    T->>T: توکن تصادفی ۶۴ کاراکتری؛ ذخیره hash آن تا ۳۰ روز
    T-->>C: { token, user }
    Note over C: در درخواست‌های بعدی:<br/>Authorization: Bearer <token>
```

- **رمز عبور** فقط به صورت hash (bcrypt) ذخیره می‌شود و هیچ‌وقت در پاسخ برنمی‌گردد (NFR1).
- **AuthGuard** به صورت سراسری روی همه مسیرها فعال است. برای عمومی کردن یک مسیر از `@Public()` استفاده کنید.
- در کنترلر، شناسه کاربر را با `@UserId()` بگیرید:
  ```ts
  @Get()
  findAll(@UserId() userId: number) { ... }
  ```
- **خروج** (`/auth/logout`) توکن را از دیتابیس پاک می‌کند.

---

## ۱۱. اضافه کردن ویژگی جدید

### الف) یک endpoint جدید در ماژول موجود

مثال: «بایگانی کردن حساب» (`POST /accounts/:id/archive`).

**۱. رفتار را به Entity بدهید** (Information Expert):

```ts
// modules/accounts/domain/entities/account.entity.ts
archive(): void {
  if (!this.isActive) throw new DomainException('این حساب قبلا بایگانی شده است', 'id');
  this.isActive = false;
}
```

**۲. یک Use Case بسازید:**

```ts
// modules/accounts/application/use-cases/archive-account.usecase.ts
@Injectable()
export class ArchiveAccountUseCase {
  constructor(
    @Inject(ACCOUNT_REPOSITORY) private readonly accounts: IAccountRepository,
    private readonly getAccountById: GetAccountByIdUseCase,
  ) {}

  async execute(id: number, userId: number): Promise<AccountEntity> {
    const account = await this.getAccountById.execute(id, userId); // 404 اگر نباشد
    account.archive();
    return this.accounts.update(account);
  }
}
```

**۳. آن را در `application/index.ts` export کنید:**

```ts
export * from './use-cases/archive-account.usecase';
```

**۴. در ماژول ثبت کنید** (`accounts.module.ts` → `providers`):

```ts
ArchiveAccountUseCase,
```

**۵. مسیر را به کنترلر اضافه کنید:**

```ts
@Post(':id/archive')
@HttpCode(200)
archive(@UserId() userId: number, @Param('id', ParseIntPipe) id: number) {
  return this.archiveAccountUseCase.execute(id, userId);
}
```

**۶. تست بنویسید:** یک تست واحد برای `archive()` در `account.entity.spec.ts` و یک تست e2e در `test/accounts.e2e-spec.ts`.

### ب) یک ماژول کامل جدید

مثلا `notes`. از روی یک ماژول ساده مثل `tags` کپی کنید و این‌ها را بسازید:

| فایل | محتوا |
|---|---|
| `domain/entities/note.entity.ts` | کلاس با بررسی‌ها و `toJSON()` |
| `domain/interfaces/note.repository.interface.ts` | `INoteRepository` |
| `domain/tokens/note.tokens.ts` | `export const NOTE_REPOSITORY = Symbol('INoteRepository');` |
| `application/dtos/*.dto.ts` | ورودی‌ها با class-validator |
| `application/use-cases/*.usecase.ts` | یک کلاس برای هر کار |
| `infrastructure/persistence/note.repository.ts` | پیاده‌سازی با Prisma |
| `infrastructure/controllers/note.controller.ts` | مسیرها |
| `notes.module.ts` | `{ provide: NOTE_REPOSITORY, useClass: NoteRepository }` + Use Caseها |
| فایل‌های `index.ts` | export ها |

بعد:

1. مدل را به `prisma/schema.prisma` اضافه کنید و migration بسازید (بخش ۹).
2. `NotesModule` را در `imports` فایل `app.module.ts` بگذارید.
3. تست بنویسید.

### ج) قواعد نوشتن DTO

```ts
export class CreateNoteDto {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsDateOnly()          // تاریخ YYYY-MM-DD واقعی
  @IsOptional()
  due_on?: string;
}
```

- نام فیلدها snake_case (همان چیزی که در JSON می‌آید).
- برای پارامترهای query که عدد هستند `@Type(() => Number)` بگذارید.
- پیام خطای فارسی خودکار ساخته می‌شود ([validation-options.ts](../backend/src/utils/validation-options.ts)). برای پیام خاص: `@Matches(..., { message: 'پیام فارسی' })`.
- DTO فقط **شکل** ورودی را بررسی می‌کند. **قوانین** (مثل «مبلغ مثبت»، «حساب مبدأ و مقصد فرق کنند») جایشان در Entity است.

### کجا چه چیزی بنویسم؟

| سوال | جواب |
|---|---|
| یک محاسبه یا قانون درباره یک موجودیت | متد Entity |
| بررسی شکل ورودی (نوع، الزامی بودن) | DTO |
| «پیدا کن، تغییر بده، ذخیره کن» | Use Case |
| منطقی که چند Use Case لازم دارند | Service در `application/services` |
| کوئری دیتابیس | Repository |
| مسیر HTTP و کد وضعیت | Controller |
| چیزی که همه ماژول‌ها لازم دارند | `common/` یا `shared/` |

---

## ۱۲. تست‌ها

| نوع | کجا | چه چیزی | اجرا |
|---|---|---|---|
| واحد | کنار هر Entity (`*.entity.spec.ts`) | منطق دامنه، بدون دیتابیس و بدون Nest | `npm test` |
| e2e | `test/*.e2e-spec.ts` | همه API ها از مسیر HTTP واقعی با دیتابیس واقعی | `npm run test:e2e` |

### تست واحد

```ts
describe('AccountEntity', () => {
  it('Expert: computes its balance with rule R4', () => {
    const account = new AccountEntity(1, 7, 'بانک', 'bank', 1_000_000);
    Object.assign(account, { totalIncome: 500_000, totalExpense: 200_000, transfersIn: 50_000, transfersOut: 150_000 });
    expect(account.getCurrentBalance()).toBe(1_200_000);
  });
});
```

### تست e2e

[test/global-setup.ts](../backend/test/global-setup.ts) قبل از همه تست‌ها یک بار دیتابیس را با migration و داده نمونه می‌سازد. هر تست روی **یک کپی جدا** از آن اجرا می‌شود، پس تست‌ها روی هم اثر نمی‌گذارند.

ابزارهای [test/helpers.ts](../backend/test/helpers.ts):

| ابزار | کار |
|---|---|
| `createTestApi()` | برنامه کامل را روی یک دیتابیس تازه بالا می‌آورد |
| `api.call(method, url, body?, token?)` | درخواست HTTP (پیشوند `/api/v1` خودکار) → `{ status, body }` |
| `api.ali()` / `api.sara()` | توکن ورود کاربران نمونه |
| `api.balanceOf(accountId, token)` | موجودی فعلی یک حساب |
| `api.setToday('2027-01-05T08:00:00Z')` | تغییر «امروز» |
| `api.close()` | بستن برنامه و پاک کردن دیتابیس تست |
| `failedFields(body)` | لیست فیلدهایی که خطا دارند |

«امروز» در تست‌ها به صورت پیش‌فرض `2026-11-10` است.

```ts
describe('Transfers (FR6, R5)', () => {
  let api: TestApi;
  beforeEach(async () => (api = await createTestApi()));
  afterEach(() => api.close());

  it('R5: the same account on both sides is rejected', async () => {
    const res = await api.call('post', '/transfers',
      { from_account_id: 2, to_account_id: 2, amount: 1000, date: '2026-11-10' },
      await api.ali());
    expect([res.status, failedFields(res.body)]).toEqual([422, ['to_account_id']]);
  });
});
```

### چند عدد مفید از داده نمونه (برای نوشتن تست)

| چیز | مقدار |
|---|---|
| موجودی حساب ۱ علی (نقدی) | `550,000` |
| گزارش مهر (`2026-10`) علی | درآمد `25,350,000`، هزینه `15,480,000`، مانده `9,870,000`، ۹ تراکنش |
| بودجه رستوران علی | سقف `1,500,000`، خرج شده `950,000` (تا `2026-11-10`) |
| دسته‌های هزینه‌ای که علی می‌بیند | ۱۲ (۱۱ پیش‌فرض + «باشگاه») |
| برچسب‌های علی | ۳ (`ضروری`، `دانشگاه`، `دوستان`) |

---

## ۱۳. قواعد کدنویسی

- **import با alias:** `@common/...`، `@shared/...`، `@config/...`، `@prisma/...`، `@modules/...` به جای `../../../`.
- **از `infrastructure` ماژول دیگر import نکنید.** ESLint جلویش را می‌گیرد (فقط فایل `*.module.ts` اجازه دارد). از tokenها و `domain` / `application` استفاده کنید.
- **نام‌گذاری فایل‌ها:** `kebab-case` با پسوند نقش: `*.entity.ts`، `*.usecase.ts`، `*.dto.ts`، `*.repository.ts`، `*.controller.ts`، `*.service.ts`، `*.module.ts`.
- **نام کلاس‌ها:** `AccountEntity`، `CreateAccountUseCase`، `CreateAccountDto`، `IAccountRepository`، `ACCOUNT_REPOSITORY`.
- **پیام‌های خطا فارسی**، نام فیلدها و کد انگلیسی.
- **کامنت‌ها:** وقتی یک کلاس الگوی GRASP یا قانون SRS را پیاده می‌کند، در کامنت بنویسید (مثلا `/** GRASP Creator: ... */` یا `// R5`).
- قبل از push: `npm run lint` و `npm run test:all`.

---

## ۱۴. رفع مشکلات رایج

| مشکل | راه حل |
|---|---|
| `Cannot find module '.prisma/client'` یا خطای Prisma Client | `npx prisma generate` |
| `The table ... does not exist` | `npm run db:setup` |
| داده‌ها خراب شده‌اند و می‌خواهم از اول شروع کنم | `npm run db:reset` |
| هر درخواست `401` می‌دهد | هدر `Authorization: Bearer <token>` را بفرستید. بعد از `db:reset` باید دوباره وارد شوید |
| `404` برای چیزی که مطمئنم وجود دارد | احتمالا مال کاربر دیگری است (R1)، یا پیشوند `/api/v1` را جا انداخته‌اید |
| `429 Too Many Requests` | `THROTTLE_LIMIT` در `.env` را بیشتر کنید |
| `400 validation error` | لیست `errors` را ببینید؛ نام فیلد و مشکلش را می‌گوید |
| `EADDRINUSE` (پورت اشغال است) | `PORT` را در `.env` عوض کنید یا برنامه قبلی را ببندید |
| فرانت‌اند خطای CORS می‌گیرد | آدرس فرانت‌اند را به `CORS_ORIGIN` در `.env` اضافه کنید |
| `npm install` درباره install script هشدار می‌دهد | `npm install-scripts approve prisma @prisma/client @prisma/engines` |
| لاگ‌ها کجا هستند؟ | کنسول و پوشه `backend/logs/` (`combined.log` و `error.log`) |

---

## ۱۵. واژه‌نامه

| اصطلاح | معنی در این پروژه |
|---|---|
| **Entity** | کلاس دامنه (از Class Diagram) که داده و قوانین خودش را دارد |
| **Use Case** | یک کلاس که یک کار کاربر را از ابتدا تا انتها هماهنگ می‌کند (متد `execute`) |
| **DTO** | کلاسی که شکل ورودی یک درخواست را تعریف و بررسی می‌کند |
| **Repository** | کلاسی که Entity را از دیتابیس می‌خواند یا در آن ذخیره می‌کند |
| **Token (تزریق)** | یک `Symbol` که Nest با آن پیاده‌سازی یک interface را پیدا می‌کند (مثل `ACCOUNT_REPOSITORY`) |
| **Token (ورود)** | رشته‌ای که بعد از ورود به کاربر داده می‌شود و در هدر `Authorization` می‌آید |
| **Module** | یک ویژگی در Nest که Controller، Use Case و Repositoryهایش را کنار هم نگه می‌دارد |
| **Guard** | کدی که قبل از کنترلر اجرا می‌شود و تصمیم می‌گیرد درخواست ادامه پیدا کند یا نه |
| **Filter** | کدی که خطاها را می‌گیرد و پاسخ JSON می‌سازد |
| **Migration** | فایل SQL که تغییرات ساختار دیتابیس را ثبت می‌کند |
| **Seed** | وارد کردن داده نمونه |
| **e2e** | تستی که برنامه را از بیرون (درخواست HTTP واقعی) امتحان می‌کند |
| **FR / NFR / R** | نیازمندی کاربردی / غیرکاربردی / قانون دامنه در [SRS](srs.md) |
| **UC** | Use Case در [نمودار Use Case](use-cases.md) |
