# الگوهای GRASP در سیستم مدیریت مالی شخصی

این سند نشان می‌دهد هر الگوی GRASP کجای بک‌اند ([backend/](../backend/)، با **NestJS**) پیاده شده است. کلاس‌های دامنه همان کلاس‌های [Class Diagram](class-diagram.md) هستند و هر قانون (R1 تا R6) و نیازمندی (FR1 تا FR11) از [SRS](srs.md) به یک کلاس مشخص سپرده شده است.

## نمای کلی لایه‌ها

```mermaid
flowchart LR
    HTTP[درخواست HTTP] --> G[AuthGuard + ValidationPipe]
    G -->|Indirection| C[Controllers<br/>AccountsController, TransactionsController, ...]
    C --> S[Services<br/>AuthService, BudgetMonitor,<br/>RecurringScheduler, DashboardService]
    C --> D[Domain<br/>Account, Transaction, Budget, ...]
    S --> D
    C --> R[Repositories<br/>Pure Fabrication]
    S --> R
    R --> DB[(SQLite<br/>database/schema.sql)]
    C -. خطا .-> F[ApiExceptionFilter]
```

پروژه به روش معمول NestJS به **ماژول‌های ویژگی** تقسیم شده است (`accounts`، `categories`، `transactions`، ...). داخل هر ماژول، فایل‌ها بر اساس نقش GRASP جدا شده‌اند:

| نوع فایل | مثال | مسئولیت |
|---|---|---|
| کلاس دامنه | [account.ts](../backend/src/accounts/account.ts) | کلاس Class Diagram و قوانین R1 تا R6؛ هیچ وابستگی به Nest یا دیتابیس ندارد |
| Controller | [accounts.controller.ts](../backend/src/accounts/accounts.controller.ts) | گرفتن ورودی یک Use Case و هماهنگ کردن بقیه کلاس‌ها |
| DTO | [accounts.dto.ts](../backend/src/accounts/accounts.dto.ts) | شکل و نوع ورودی (با class-validator) |
| Repository | [accounts.repository.ts](../backend/src/accounts/accounts.repository.ts) | تمام SQL و CRUD یک جدول |
| Service | [budget-monitor.service.ts](../backend/src/budgets/budget-monitor.service.ts) | کاری که به یک کلاس دامنه تعلق ندارد |
| Module | [accounts.module.ts](../backend/src/accounts/accounts.module.ts) | تعیین اینکه این ماژول چه چیزی می‌سازد و چه چیزی به بقیه می‌دهد |

---

## ۱. Information Expert (کارشناس اطلاعات)

**مفهوم:** مسئولیت را به کلاسی بدهید که بیشترین اطلاعات را درباره آن موضوع دارد.

**مثال در این سیستم:** محاسبه موجودی حساب (قانون R4) در کلاس `Account` است، چون موجودی اولیه و جمع ورودی و خروجی‌ها را خود حساب نگه می‌دارد.

```ts
export class Account {
  getCurrentBalance(): number {
    return this.initialBalance + this.totalIncome - this.totalExpense + this.transfersIn - this.transfersOut;
  }
}
```

| کلاس (Expert) | اطلاعاتی که دارد | مسئولیتی که گرفته |
|---|---|---|
| [Account](../backend/src/accounts/account.ts) | موجودی اولیه، جمع تراکنش‌ها و انتقال‌ها | `getCurrentBalance()` (قانون R4) |
| [Budget](../backend/src/budgets/budget.ts) | سقف بودجه و هزینه دوره | `getSpent()`، `getRemaining()`، `isOverBudget()` (قانون R6)، `alertMessage()` |
| [SavingsGoal](../backend/src/goals/savings-goal.ts) | مبلغ هدف و مبلغ جمع شده | `addSaving()`، `getProgress()`، `getRemainingAmount()` |
| [Report](../backend/src/reports/report.ts) | تراکنش‌های یک بازه | `getTotalIncome()`، `getTotalExpense()`، `getByCategory()` |
| [Category](../backend/src/categories/category.ts) | نوع دسته (درآمد یا هزینه) | `canClassify(type)`: آیا این دسته برای این تراکنش مناسب است |
| [User](../backend/src/auth/user.ts) | hash رمز عبور | `verifyPassword()` |
| [RecurringTransaction](../backend/src/recurring/recurring-transaction.ts) | دوره تکرار و تاریخ اجرای بعدی | `isDue(today)` |

---

## ۲. Creator (سازنده)

**مفهوم:** ساختن یک شیء را به کلاسی بسپارید که آن را در بر می‌گیرد، یا بیشترین اطلاعات لازم برای ساختنش را دارد.

**مثال در این سیستم:** در Class Diagram رابطه «Account contains Transaction» وجود دارد، پس شیء `Transaction` توسط `Account` ساخته می‌شود. حساب، صاحب آن و شناسه خودش را دارد و قبل از ساخت بررسی می‌کند که حساب فعال باشد و دسته با نوع تراکنش بخواند (قانون R3).

```ts
export class Account {
  recordTransaction(category: Category, type: string, amount: number, date: string, description: string | null): Transaction {
    this.assertActive('account_id');
    category.assertCanClassify(type); // R3
    return new Transaction(null, this.userId, this.id!, category.id!, type as TransactionType, amount, date, description);
  }
}
```

| سازنده | شیء ساخته شده | دلیل (طبق Class Diagram) |
|---|---|---|
| `Account.recordTransaction()` | `Transaction` | Account "1" --> "*" Transaction : contains |
| `Account.transferTo()` | `Transfer` | حساب مبدأ اطلاعات انتقال را دارد و قانون R5 را بررسی می‌کند |
| `Category.createBudget()` | `Budget` | Category "1" --> "*" Budget : limits |
| `RecurringTransaction.run()` | `Transaction` | RecurringTransaction ..> Transaction : creates |
| `User.register()` | `User` | ساخت کاربر جدید با hash کردن رمز (NFR1) |

---

## ۳. Controller (کنترل‌کننده)

**مفهوم:** یک کلاس را برای هماهنگی و مدیریت جریان یک Use Case انتخاب کنید. کنترلر خودش کار اصلی را انجام نمی‌دهد، فقط آن را به کلاس‌های درست می‌سپارد.

**مثال در این سیستم:** `TransactionsController` مسئول Use Case «ثبت خرج و درآمد» (UC5) است: ورودی را می‌گیرد، حساب و دسته کاربر را پیدا می‌کند، ساخت تراکنش را به `Account` می‌سپارد، ذخیره را به Repository و هشدار بودجه را به `BudgetMonitor`.

```ts
@Controller('api/transactions')
export class TransactionsController {
  @Post()
  store(@UserId() userId: number, @Body() dto: CreateTransactionDto) {
    const account = this.ownedAccount(dto.account_id, userId);
    const category = this.visibleCategory(dto.category_id, userId);

    const transaction = account.recordTransaction(category, dto.type, dto.amount, dto.date, dto.description ?? null);
    const saved = this.transactions.save(transaction);

    return { ...saved.getDetails(), budget_alerts: this.budgetMonitor.alertsFor(saved) };
  }
}
```

| کنترلر | Use Case / نیازمندی |
|---|---|
| [AuthController](../backend/src/auth/auth.controller.ts) | UC1 ثبت‌نام، UC2 ورود و خروج، ویرایش پروفایل (FR1) |
| [AccountsController](../backend/src/accounts/accounts.controller.ts) | UC3 مدیریت حساب‌ها، UC6 دیدن موجودی (FR2) |
| [CategoriesController](../backend/src/categories/categories.controller.ts) | UC4 مدیریت دسته‌ها (FR4) |
| [TransactionsController](../backend/src/transactions/transactions.controller.ts) | UC5 ثبت خرج و درآمد، UC11 جست‌وجو و فیلتر (FR3، FR5، FR11) |
| [TransfersController](../backend/src/transfers/transfers.controller.ts) | UC7 انتقال بین حساب‌ها (FR6) |
| [TagsController](../backend/src/tags/tags.controller.ts) | برچسب‌ها (FR11) |
| [BudgetsController](../backend/src/budgets/budgets.controller.ts) | UC8 تعیین بودجه (FR7) |
| [RecurringController](../backend/src/recurring/recurring.controller.ts) | UC12 اجرای تراکنش‌های تکراری (FR10) |
| [GoalsController](../backend/src/goals/goals.controller.ts) | UC9 تعریف هدف پس‌انداز (FR8) |
| [ReportsController](../backend/src/reports/reports.controller.ts) | UC10 گزارش ماهانه و داشبورد (FR9) |

هیچ کنترلری SQL ننوشته و هیچ قانون دامنه‌ای (مثل R2 یا R5) را خودش حساب نمی‌کند.

---

## ۴. Low Coupling (وابستگی کم)

**مفهوم:** ارتباط بین کلاس‌ها را تا حد امکان کم کنید.

**مثال در این سیستم:**

- کلاس‌های دامنه (`Account`، `Budget`، ...) کلاس ساده TypeScript هستند و هیچ وابستگی‌ای به NestJS، دیتابیس یا HTTP ندارند. به همین دلیل تست واحد آن‌ها بدون دیتابیس و بدون Nest اجرا می‌شود ([domain.spec.ts](../backend/test/unit/domain.spec.ts)).
- هیچ کلاسی وابستگی‌هایش را خودش با `new` نمی‌سازد. **Dependency Injection** در NestJS هر وابستگی را از constructor تحویل می‌دهد، پس می‌شود در تست دیتابیس و ساعت را عوض کرد بدون اینکه کد تغییر کند.
- هر ماژول فقط چیزی را `export` می‌کند که بقیه لازم دارند. مثلا `BudgetsModule` فقط `BudgetsRepository` و `BudgetMonitor` را بیرون می‌دهد و `TransactionsModule` فقط همین‌ها را `import` می‌کند.

```ts
@Module({
  imports: [AccountsModule, CategoriesModule, TagsModule, BudgetsModule],
  controllers: [TransactionsController],
  providers: [TransactionsRepository],
  exports: [TransactionsRepository],
})
export class TransactionsModule {}
```

---

## ۵. High Cohesion (انسجام بالا)

**مفهوم:** هر کلاس فقط یک مسئولیت مشخص داشته باشد.

**مثال در این سیستم:** `BudgetMonitor` فقط یک کار دارد: بعد از ثبت هزینه، بودجه‌های همان دسته را بررسی کند و پیام هشدار برگرداند (FR7). خودش چیزی حساب نمی‌کند؛ از هر `Budget` می‌پرسد.

```ts
@Injectable()
export class BudgetMonitor {
  alertsFor(transaction: Transaction): string[] {
    if (!transaction.isExpense()) return [];
    return this.budgets
      .forCategoryOn(transaction.userId, transaction.categoryId, transaction.date)
      .filter((budget) => budget.isOverBudget())
      .map((budget) => budget.alertMessage()!);
  }
}
```

| کلاس | تنها مسئولیت |
|---|---|
| [AuthService](../backend/src/auth/auth.service.ts) | ثبت‌نام، ورود، خروج و بررسی توکن |
| [BudgetMonitor](../backend/src/budgets/budget-monitor.service.ts) | هشدار عبور از سقف بودجه |
| [RecurringScheduler](../backend/src/recurring/recurring-scheduler.service.ts) | تبدیل تراکنش‌های تکراری سررسید شده به تراکنش واقعی |
| [DashboardService](../backend/src/reports/dashboard.service.ts) | جمع کردن داده‌های داشبورد |
| هر Repository | CRUD فقط یک جدول |
| هر DTO | فقط شکل ورودی یک درخواست |

---

## الگوهای دیگر GRASP که در پروژه استفاده شده‌اند

| الگو | کجا | توضیح |
|---|---|---|
| **Pure Fabrication** | Repositoryها (مثل [accounts.repository.ts](../backend/src/accounts/accounts.repository.ts)) | کلاس «AccountsRepository» در دامنه وجود ندارد، ولی ساخته شد تا SQL از کلاس‌های دامنه بیرون بماند (کمک به Low Coupling و High Cohesion). |
| **Indirection** | [AuthGuard](../backend/src/auth/auth.guard.ts)، [ApiExceptionFilter](../backend/src/common/api-exception.filter.ts)، [DataInterceptor](../backend/src/common/data.interceptor.ts) | بین HTTP و کنترلرها قرار می‌گیرند: Guard توکن را بررسی می‌کند و `@UserId()` را می‌دهد، Filter خطاهای دامنه را به کد HTTP تبدیل می‌کند (۴۲۲، ۴۰۴، ۴۰۹) و Interceptor پاسخ را در `{ data }` می‌پیچد. |
| **Protected Variations** | [Clock](../backend/src/common/clock.ts) و [Database](../backend/src/database/database.ts) | زمان «امروز» از یک کلاس می‌آید، پس تست می‌تواند تاریخ را ثابت کند. اتصال دیتابیس هم در یک کلاس است و عوض کردن SQLite به PostgreSQL فقط همین کلاس و Repositoryها را تغییر می‌دهد. |
| **Polymorphism** | `RecurringTransaction.advance()` | محاسبه تاریخ بعدی بر اساس نوع تکرار (`daily`، `weekly`، `monthly`، `yearly`) از یک جدول تابع انتخاب می‌شود. اگر انواع بیشتری اضافه شود، می‌شود هر کدام را یک کلاس `Frequency` جدا کرد. |

---

## نگاشت قوانین دامنه به کد

| قانون | کجا بررسی می‌شود |
|---|---|
| R1 مالکیت | همه Repositoryها با `user_id` جست‌وجو می‌کنند (`findForUser`)؛ داده کاربر دیگر ۴۰۴ برمی‌گرداند |
| R2 مبلغ مثبت و نوع درست | `Rules.positiveAmount` و `Rules.oneOf` در سازنده `Transaction` |
| R3 دسته الزامی و نام تکراری نباشد | `Category.assertCanClassify`، `CategoriesRepository.nameTaken`، جلوگیری از حذف دسته در حال استفاده |
| R4 فرمول موجودی | `Account.getCurrentBalance()` |
| R5 مبدأ و مقصد یکی نباشند | `Account.transferTo()` و سازنده `Transfer` |
| R6 هشدار بودجه | `Budget.isOverBudget()` و `BudgetMonitor` |
