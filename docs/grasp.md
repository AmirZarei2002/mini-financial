# الگوهای GRASP در سیستم مدیریت مالی شخصی

این سند نشان می‌دهد هر الگوی GRASP کجای بک‌اند ([backend/](../backend/)، با **NestJS + Prisma**) پیاده شده است. کلاس‌های دامنه همان کلاس‌های [Class Diagram](class-diagram.md) هستند و هر قانون (R1 تا R6) و نیازمندی (FR1 تا FR11) از [SRS](srs.md) به یک کلاس مشخص سپرده شده است.

![الگوهای مهم GRASP در سیستم مدیریت مالی شخصی](images/grasp-poster.png)

## ساختار لایه‌ها

هر ماژول (مثل `accounts`، `transactions`، `budgets`) سه لایه دارد:

```mermaid
flowchart LR
    HTTP[درخواست HTTP] --> G[AuthGuard + ValidationPipe]
    G --> C["infrastructure/controllers<br/>(فقط HTTP)"]
    C --> U["application/use-cases<br/>(یک کلاس برای هر Use Case)"]
    U --> E["domain/entities<br/>(کلاس‌های Class Diagram)"]
    U --> I["domain/interfaces<br/>(قرارداد Repository)"]
    R["infrastructure/persistence<br/>(Repository با Prisma)"] -. پیاده‌سازی .-> I
    R --> DB[(SQLite)]
```

| لایه | پوشه | محتوا | وابستگی |
|---|---|---|---|
| Domain | `modules/<name>/domain` | Entity (مثل `AccountEntity`)، interface مخزن، token تزریق | به هیچ لایه‌ای وابسته نیست (نه Nest، نه Prisma) |
| Application | `modules/<name>/application` | Use Caseها، DTOها، سرویس‌های کمکی | فقط به Domain |
| Infrastructure | `modules/<name>/infrastructure` | Controller (HTTP) و Repository (Prisma) | به Application و Domain |

---

## ۱. Information Expert (کارشناس اطلاعات)

**مفهوم:** مسئولیت را به کلاسی بدهید که بیشترین اطلاعات را درباره آن موضوع دارد.

**مثال در این سیستم:** محاسبه موجودی حساب (قانون R4) در کلاس `AccountEntity` است، چون موجودی اولیه و جمع ورودی و خروجی‌ها را خود حساب نگه می‌دارد.

```ts
export class AccountEntity {
  getCurrentBalance(): number {
    return this.initialBalance + this.totalIncome - this.totalExpense + this.transfersIn - this.transfersOut;
  }
}
```

| کلاس (Expert) | اطلاعاتی که دارد | مسئولیتی که گرفته |
|---|---|---|
| [AccountEntity](../backend/src/modules/accounts/domain/entities/account.entity.ts) | موجودی اولیه، جمع تراکنش‌ها و انتقال‌ها | `getCurrentBalance()` (قانون R4) |
| [BudgetEntity](../backend/src/modules/budgets/domain/entities/budget.entity.ts) | سقف بودجه و هزینه دوره | `getSpent()`، `getRemaining()`، `isOverBudget()` (قانون R6)، `alertMessage()` |
| [SavingsGoalEntity](../backend/src/modules/goals/domain/entities/savings-goal.entity.ts) | مبلغ هدف و مبلغ جمع شده | `addSaving()`، `getProgress()`، `getRemainingAmount()` |
| [ReportEntity](../backend/src/modules/reports/domain/entities/report.entity.ts) | تراکنش‌های یک بازه | `getTotalIncome()`، `getTotalExpense()`، `getByCategory()` |
| [CategoryEntity](../backend/src/modules/categories/domain/entities/category.entity.ts) | نوع دسته (درآمد یا هزینه) | `canClassify(type)`: آیا این دسته برای این تراکنش مناسب است |
| [UserEntity](../backend/src/modules/auth/domain/entities/user.entity.ts) | hash رمز عبور | `verifyPassword()` |
| [RecurringTransactionEntity](../backend/src/modules/recurring/domain/entities/recurring-transaction.entity.ts) | دوره تکرار و تاریخ اجرای بعدی | `isDue(today)` |

---

## ۲. Creator (سازنده)

**مفهوم:** ساختن یک شیء را به کلاسی بسپارید که آن را در بر می‌گیرد، یا بیشترین اطلاعات لازم برای ساختنش را دارد.

**مثال در این سیستم:** در Class Diagram رابطه «Account contains Transaction» وجود دارد، پس `TransactionEntity` توسط `AccountEntity` ساخته می‌شود. حساب، صاحب آن و شناسه خودش را دارد و قبل از ساخت بررسی می‌کند که حساب فعال باشد و دسته با نوع تراکنش بخواند (قانون R3).

```ts
export class AccountEntity {
  recordTransaction(category: CategoryEntity, type: string, amount: number, date: string, description: string | null): TransactionEntity {
    this.assertActive('account_id');
    category.assertCanClassify(type); // R3
    return new TransactionEntity(null, this.userId, this.id!, category.id!, type, amount, date, description);
  }
}
```

| سازنده | شیء ساخته شده | دلیل (طبق Class Diagram) |
|---|---|---|
| `AccountEntity.recordTransaction()` | `TransactionEntity` | Account "1" --> "*" Transaction : contains |
| `AccountEntity.transferTo()` | `TransferEntity` | حساب مبدأ اطلاعات انتقال را دارد و قانون R5 را بررسی می‌کند |
| `CategoryEntity.createBudget()` | `BudgetEntity` | Category "1" --> "*" Budget : limits |
| `RecurringTransactionEntity.run()` | `TransactionEntity` | RecurringTransaction ..> Transaction : creates |
| `UserEntity.register()` | `UserEntity` | ساخت کاربر جدید با hash کردن رمز (NFR1) |

---

## ۳. Controller (کنترل‌کننده)

**مفهوم:** یک کلاس را برای هماهنگی و مدیریت جریان یک Use Case انتخاب کنید. کنترلر خودش کار اصلی را انجام نمی‌دهد، فقط آن را به کلاس‌های درست می‌سپارد.

در این پروژه **کلاس‌های Use Case** همان GRASP Controller هستند: برای هر Use Case از [نمودار Use Case](use-cases.md) یک کلاس با متد `execute()` وجود دارد. کنترلرهای NestJS فقط درخواست HTTP را به Use Case می‌دهند.

**مثال در این سیستم:** `CreateTransactionUseCase` مسئول UC5 «ثبت خرج و درآمد» است: حساب و دسته کاربر را پیدا می‌کند، ساخت تراکنش را به `AccountEntity` می‌سپارد، ذخیره را به Repository و هشدار بودجه را به `BudgetMonitor`.

```ts
@Injectable()
export class CreateTransactionUseCase {
  async execute(userId: number, dto: CreateTransactionDto) {
    const account = await this.references.account(dto.account_id, userId);
    const category = await this.references.category(dto.category_id, userId);

    const transaction = account.recordTransaction(category, dto.type, dto.amount, dto.date, dto.description ?? null);
    const saved = await this.transactions.save(transaction);

    return { ...saved.getDetails(), budget_alerts: await this.budgetMonitor.alertsFor(saved) };
  }
}
```

و کنترلر NestJS فقط آن را صدا می‌زند:

```ts
@Controller('transactions')
export class TransactionController {
  @Post()
  create(@UserId() userId: number, @Body() dto: CreateTransactionDto) {
    return this.createTransactionUseCase.execute(userId, dto);
  }
}
```

| Use Case | کلاس‌ها |
|---|---|
| UC1 ثبت‌نام، UC2 ورود و خروج (FR1) | `RegisterUseCase`، `LoginUseCase`، `LogoutUseCase`، `GetProfileUseCase`، `UpdateProfileUseCase` |
| UC3 مدیریت حساب‌ها، UC6 دیدن موجودی (FR2) | `GetAccountsUseCase`، `CreateAccountUseCase`، `UpdateAccountUseCase`، `DeleteAccountUseCase` |
| UC4 مدیریت دسته‌ها (FR4) | `GetCategoriesUseCase`، `CreateCategoryUseCase`، `UpdateCategoryUseCase`، `DeleteCategoryUseCase` |
| UC5 ثبت خرج و درآمد (FR3) | `CreateTransactionUseCase`، `UpdateTransactionUseCase`، `DeleteTransactionUseCase` |
| UC11 جست‌وجو و فیلتر (FR5) | `SearchTransactionsUseCase` |
| UC7 انتقال بین حساب‌ها (FR6) | `CreateTransferUseCase`، `DeleteTransferUseCase` |
| UC8 تعیین بودجه (FR7) | `CreateBudgetUseCase`، `UpdateBudgetUseCase`، `DeleteBudgetUseCase` |
| UC9 هدف پس‌انداز (FR8) | `CreateGoalUseCase`، `DepositToGoalUseCase`، `UpdateGoalUseCase` |
| UC10 گزارش ماهانه (FR9) | `GetMonthlyReportUseCase`، `GetPeriodReportUseCase`، `GetDashboardUseCase` |
| UC12 اجرای تراکنش تکراری (FR10) | `RunDueRecurringUseCase`، `RunRecurringUseCase`، `CreateRecurringUseCase`، `SetRecurringActiveUseCase` |
| برچسب‌ها (FR11) | `CreateTagUseCase`، `UpdateTagUseCase`، `DeleteTagUseCase` |

هیچ Use Case یا Controllerی SQL ننوشته و هیچ قانون دامنه‌ای (مثل R2 یا R5) را خودش حساب نمی‌کند.

---

## ۴. Low Coupling (وابستگی کم)

**مفهوم:** ارتباط بین کلاس‌ها را تا حد امکان کم کنید.

**مثال در این سیستم:** Use Caseها به **interface** مخزن وابسته‌اند، نه به کلاس Prisma. NestJS پیاده‌سازی را با یک **token** تزریق می‌کند:

```ts
// domain: قرارداد
export interface IAccountRepository {
  findForUser(id: number, userId: number): Promise<AccountEntity | null>;
  ...
}
export const ACCOUNT_REPOSITORY = Symbol('IAccountRepository');

// application: فقط interface را می‌شناسد
constructor(@Inject(ACCOUNT_REPOSITORY) private readonly accounts: IAccountRepository) {}

// module: اتصال interface به پیاده‌سازی Prisma
providers: [{ provide: ACCOUNT_REPOSITORY, useClass: AccountRepository }]
```

- کلاس‌های Domain هیچ وابستگی‌ای به NestJS یا Prisma ندارند، پس تست واحدشان بدون دیتابیس اجرا می‌شود (مثلا [account.entity.spec.ts](../backend/src/modules/accounts/domain/entities/account.entity.spec.ts)).
- ماژول‌ها فقط token را به هم می‌دهند. مثلا `TransfersModule` حساب‌ها را از طریق `ACCOUNT_REPOSITORY` که `AccountsModule` export کرده می‌خواند و کلاس `AccountRepository` را نمی‌بیند.
- قانون ESLint پروژه import مستقیم از پوشه `infrastructure` را (به جز در فایل `*.module.ts`) ممنوع می‌کند.
- اگر روزی دیتابیس از SQLite به PostgreSQL برود، فقط `prisma/schema.prisma` و Repositoryها عوض می‌شوند.

---

## ۵. High Cohesion (انسجام بالا)

**مفهوم:** هر کلاس فقط یک مسئولیت مشخص داشته باشد.

**مثال در این سیستم:** `BudgetMonitor` فقط یک کار دارد: بعد از ثبت هزینه، بودجه‌های همان دسته را بررسی کند و پیام هشدار برگرداند (FR7). خودش چیزی حساب نمی‌کند؛ از هر `BudgetEntity` می‌پرسد.

```ts
@Injectable()
export class BudgetMonitor {
  async alertsFor(transaction: TransactionEntity): Promise<string[]> {
    if (!transaction.isExpense()) return [];
    const budgets = await this.budgets.findForCategoryOn(transaction.userId, transaction.categoryId, transaction.date);
    return budgets.filter((budget) => budget.isOverBudget()).map((budget) => budget.alertMessage()!);
  }
}
```

| کلاس | تنها مسئولیت |
|---|---|
| هر Use Case | یک Use Case (مثلا فقط «حذف حساب») |
| [AuthTokenService](../backend/src/modules/auth/application/services/auth-token.service.ts) | ساخت، بررسی و باطل کردن توکن ورود |
| [BudgetMonitor](../backend/src/modules/budgets/application/services/budget-monitor.service.ts) | هشدار عبور از سقف بودجه |
| [RecurringScheduler](../backend/src/modules/recurring/application/services/recurring-scheduler.service.ts) | تبدیل تراکنش‌های تکراری سررسید شده به تراکنش واقعی |
| [TransactionReferencesService](../backend/src/modules/transactions/application/services/transaction-references.service.ts) | پیدا کردن حساب، دسته و برچسب‌های کاربر برای یک تراکنش |
| هر Repository | دسترسی به داده فقط یک موجودیت |
| هر DTO | فقط شکل ورودی یک درخواست |

---

## الگوهای دیگر GRASP که در پروژه استفاده شده‌اند

| الگو | کجا | توضیح |
|---|---|---|
| **Pure Fabrication** | Repositoryها (مثل [account.repository.ts](../backend/src/modules/accounts/infrastructure/persistence/account.repository.ts)) | کلاس «AccountRepository» در دامنه وجود ندارد، ولی ساخته شد تا کد Prisma از Entityها بیرون بماند. |
| **Indirection** | [AuthGuard](../backend/src/modules/auth/infrastructure/guards/auth.guard.ts)، [AllExceptionsFilter](../backend/src/common/filters/all-exceptions.filter.ts)، tokenهای تزریق | Guard توکن را قبل از کنترلر بررسی می‌کند، Filter خطاهای دامنه را به کد HTTP تبدیل می‌کند (۴۲۲، ۴۰۴، ۴۰۹) و token بین Use Case و Repository فاصله می‌اندازد. |
| **Protected Variations** | interface مخزن‌ها، [ClockService](../backend/src/shared/services/clock.service.ts) | تغییر دیتابیس یا ORM به Use Caseها نمی‌رسد. زمان «امروز» از یک سرویس می‌آید، پس تست می‌تواند تاریخ را ثابت کند. |
| **Polymorphism** | `RecurringTransactionEntity.advance()` | محاسبه تاریخ بعدی بر اساس نوع تکرار (`daily`، `weekly`، `monthly`، `yearly`) از یک جدول تابع انتخاب می‌شود. |

---

## نگاشت قوانین دامنه به کد

| قانون | کجا بررسی می‌شود |
|---|---|
| R1 مالکیت | همه Repositoryها با `userId` جست‌وجو می‌کنند (`findForUser`)؛ داده کاربر دیگر ۴۰۴ برمی‌گرداند |
| R2 مبلغ مثبت و نوع درست | `Rules.positiveAmount` و `Rules.oneOf` در سازنده `TransactionEntity` |
| R3 دسته الزامی و نام تکراری نباشد | `CategoryEntity.assertCanClassify`، `ICategoryRepository.nameTaken`، جلوگیری از حذف دسته در حال استفاده |
| R4 فرمول موجودی | `AccountEntity.getCurrentBalance()` |
| R5 مبدأ و مقصد یکی نباشند | `AccountEntity.transferTo()` و سازنده `TransferEntity` |
| R6 هشدار بودجه | `BudgetEntity.isOverBudget()` و `BudgetMonitor` |
