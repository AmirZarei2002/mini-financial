# الگوهای GRASP در سیستم مدیریت مالی شخصی

این سند نشان می‌دهد هر الگوی GRASP کجای بک‌اند ([backend/](../backend/)) پیاده شده است. کلاس‌های دامنه همان کلاس‌های [Class Diagram](class-diagram.md) هستند و هر قانون (R1 تا R6) و نیازمندی (FR1 تا FR11) از [SRS](srs.md) به یک کلاس مشخص سپرده شده است.

## نمای کلی لایه‌ها

```mermaid
flowchart LR
    HTTP[درخواست HTTP] --> Router
    Router -->|Indirection| C[Controllers<br/>AccountController, TransactionController, ...]
    C --> S[Services<br/>AuthService, BudgetMonitor,<br/>RecurringScheduler, DashboardService]
    C --> D[Domain<br/>Account, Transaction, Budget, ...]
    S --> D
    C --> R[Repositories<br/>Pure Fabrication]
    S --> R
    R --> DB[(SQLite<br/>database/schema.sql)]
```

| لایه | پوشه | مسئولیت |
|---|---|---|
| Http | [src/Http](../backend/src/Http) | خواندن درخواست، مسیریابی، احراز هویت با توکن، تبدیل خطا به JSON |
| Controller | [src/Controller](../backend/src/Controller) | گرفتن ورودی هر Use Case و هماهنگ کردن بقیه کلاس‌ها |
| Domain | [src/Domain](../backend/src/Domain) | کلاس‌های Class Diagram و قوانین دامنه R1 تا R6 |
| Service | [src/Service](../backend/src/Service) | کارهایی که به یک کلاس دامنه تعلق ندارند (ورود، هشدار بودجه، اجرای تراکنش تکراری، داشبورد) |
| Repository | [src/Repository](../backend/src/Repository) | تمام SQL و CRUD روی دیتابیس |

---

## ۱. Information Expert (کارشناس اطلاعات)

**مفهوم:** مسئولیت را به کلاسی بدهید که بیشترین اطلاعات را درباره آن موضوع دارد.

**مثال در این سیستم:** محاسبه موجودی حساب (قانون R4) در کلاس `Account` است، چون موجودی اولیه و جمع ورودی و خروجی‌ها را خود حساب نگه می‌دارد.

```php
class Account {
    public function getCurrentBalance(): int {
        return $this->initialBalance
            + $this->totalIncome
            - $this->totalExpense
            + $this->transfersIn
            - $this->transfersOut;
    }
}
```

| کلاس (Expert) | اطلاعاتی که دارد | مسئولیتی که گرفته |
|---|---|---|
| [Account](../backend/src/Domain/Account.php) | موجودی اولیه، جمع تراکنش‌ها و انتقال‌ها | `getCurrentBalance()` (قانون R4) |
| [Budget](../backend/src/Domain/Budget.php) | سقف بودجه و هزینه دوره | `getSpent()`، `getRemaining()`، `isOverBudget()` (قانون R6)، `alertMessage()` |
| [SavingsGoal](../backend/src/Domain/SavingsGoal.php) | مبلغ هدف و مبلغ جمع شده | `addSaving()`، `getProgress()`، `getRemainingAmount()` |
| [Report](../backend/src/Domain/Report.php) | تراکنش‌های یک بازه | `getTotalIncome()`، `getTotalExpense()`، `getByCategory()` |
| [Category](../backend/src/Domain/Category.php) | نوع دسته (درآمد یا هزینه) | `canClassify($type)`: آیا این دسته برای این تراکنش مناسب است |
| [User](../backend/src/Domain/User.php) | hash رمز عبور | `verifyPassword()` |
| [RecurringTransaction](../backend/src/Domain/RecurringTransaction.php) | دوره تکرار و تاریخ اجرای بعدی | `isDue($today)` |

---

## ۲. Creator (سازنده)

**مفهوم:** ساختن یک شیء را به کلاسی بسپارید که آن را در بر می‌گیرد، یا بیشترین اطلاعات لازم برای ساختنش را دارد.

**مثال در این سیستم:** در Class Diagram رابطه «Account contains Transaction» وجود دارد، پس شیء `Transaction` توسط `Account` ساخته می‌شود. حساب، صاحب آن و شناسه خودش را دارد و قبل از ساخت بررسی می‌کند که حساب فعال باشد و دسته با نوع تراکنش بخواند (قانون R3).

```php
class Account {
    public function recordTransaction(Category $category, string $type, int $amount, string $date, ?string $description): Transaction {
        $this->assertActive('account_id');
        $category->assertCanClassify($type);   // R3
        return new Transaction(null, $this->userId, $this->id, $category->id, $type, $amount, $date, $description);
    }
}
```

| سازنده | شیء ساخته شده | دلیل (طبق Class Diagram) |
|---|---|---|
| `Account::recordTransaction()` | `Transaction` | Account "1" --> "*" Transaction : contains |
| `Account::transferTo()` | `Transfer` | حساب مبدأ اطلاعات انتقال را دارد و قانون R5 را بررسی می‌کند |
| `Category::createBudget()` | `Budget` | Category "1" --> "*" Budget : limits |
| `RecurringTransaction::run()` | `Transaction` | RecurringTransaction ..> Transaction : creates |
| `User::register()` | `User` | ساخت کاربر جدید با hash کردن رمز (NFR1) |

---

## ۳. Controller (کنترل‌کننده)

**مفهوم:** یک کلاس را برای هماهنگی و مدیریت جریان یک Use Case انتخاب کنید. کنترلر خودش کار اصلی را انجام نمی‌دهد، فقط آن را به کلاس‌های درست می‌سپارد.

**مثال در این سیستم:** `TransactionController` مسئول Use Case «ثبت خرج و درآمد» (UC5) است: ورودی را می‌گیرد، حساب و دسته کاربر را پیدا می‌کند، ساخت تراکنش را به `Account` می‌سپارد، ذخیره را به Repository و هشدار بودجه را به `BudgetMonitor`.

```php
class TransactionController {
    public function store(Request $r): Response {
        $account  = $this->ownedAccount($r, $r->int('account_id'));
        $category = $this->visibleCategory($r, $r->int('category_id'));

        $transaction = $account->recordTransaction($category, $r->string('type'), $r->int('amount'), $r->date('date'), $r->string('description', false));
        $saved = $this->transactions->save($transaction);

        return Response::created($saved->getDetails() + ['budget_alerts' => $this->budgetMonitor->alertsFor($saved)]);
    }
}
```

| کنترلر | Use Case / نیازمندی |
|---|---|
| [AuthController](../backend/src/Controller/AuthController.php) | UC1 ثبت‌نام، UC2 ورود و خروج، ویرایش پروفایل (FR1) |
| [AccountController](../backend/src/Controller/AccountController.php) | UC3 مدیریت حساب‌ها، UC6 دیدن موجودی (FR2) |
| [CategoryController](../backend/src/Controller/CategoryController.php) | UC4 مدیریت دسته‌ها (FR4) |
| [TransactionController](../backend/src/Controller/TransactionController.php) | UC5 ثبت خرج و درآمد، UC11 جست‌وجو و فیلتر (FR3، FR5، FR11) |
| [TransferController](../backend/src/Controller/TransferController.php) | UC7 انتقال بین حساب‌ها (FR6) |
| [TagController](../backend/src/Controller/TagController.php) | برچسب‌ها (FR11) |
| [BudgetController](../backend/src/Controller/BudgetController.php) | UC8 تعیین بودجه (FR7) |
| [RecurringTransactionController](../backend/src/Controller/RecurringTransactionController.php) | UC12 اجرای تراکنش‌های تکراری (FR10) |
| [SavingsGoalController](../backend/src/Controller/SavingsGoalController.php) | UC9 تعریف هدف پس‌انداز (FR8) |
| [ReportController](../backend/src/Controller/ReportController.php) | UC10 گزارش ماهانه و داشبورد (FR9) |

هیچ کنترلری SQL ننوشته و هیچ قانون دامنه‌ای (مثل R2 یا R5) را خودش حساب نمی‌کند.

---

## ۴. Low Coupling (وابستگی کم)

**مفهوم:** ارتباط بین کلاس‌ها را تا حد امکان کم کنید.

**مثال در این سیستم:**

- کلاس‌های دامنه (`Account`، `Budget`، ...) هیچ وابستگی‌ای به دیتابیس، PDO یا HTTP ندارند. به همین دلیل تست واحد آن‌ها بدون دیتابیس اجرا می‌شود ([DomainTest](../backend/tests/Unit/DomainTest.php)).
- کنترلرها فقط با متدهای عمومی Repository و کلاس‌های دامنه کار می‌کنند و از جزئیات جدول‌ها خبر ندارند.
- همه اشیا فقط در یک جا ساخته و به هم وصل می‌شوند: [App.php](../backend/src/App.php) (Composition Root). هر کلاس وابستگی‌هایش را از constructor می‌گیرد.

```php
class TransactionController {
    public function __construct(
        private TransactionRepository $transactions,
        private AccountRepository $accounts,
        private CategoryRepository $categories,
        private TagRepository $tags,
        private BudgetMonitor $budgetMonitor,
    ) {}
}
```

---

## ۵. High Cohesion (انسجام بالا)

**مفهوم:** هر کلاس فقط یک مسئولیت مشخص داشته باشد.

**مثال در این سیستم:** `BudgetMonitor` فقط یک کار دارد: بعد از ثبت هزینه، بودجه‌های همان دسته را بررسی کند و پیام هشدار برگرداند (FR7). خودش چیزی حساب نمی‌کند؛ از هر `Budget` می‌پرسد.

```php
class BudgetMonitor {
    public function alertsFor(Transaction $transaction): array {
        $alerts = [];
        foreach ($this->budgets->forCategoryOn($transaction->userId, $transaction->categoryId, $transaction->date) as $budget) {
            if ($budget->isOverBudget()) {
                $alerts[] = $budget->alertMessage();
            }
        }
        return $alerts;
    }
}
```

| کلاس | تنها مسئولیت |
|---|---|
| [AuthService](../backend/src/Service/AuthService.php) | ثبت‌نام، ورود، خروج و بررسی توکن |
| [BudgetMonitor](../backend/src/Service/BudgetMonitor.php) | هشدار عبور از سقف بودجه |
| [RecurringScheduler](../backend/src/Service/RecurringScheduler.php) | تبدیل تراکنش‌های تکراری سررسید شده به تراکنش واقعی |
| [DashboardService](../backend/src/Service/DashboardService.php) | جمع کردن داده‌های داشبورد |
| هر Repository | CRUD فقط یک جدول |

---

## الگوهای دیگر GRASP که در پروژه استفاده شده‌اند

| الگو | کجا | توضیح |
|---|---|---|
| **Pure Fabrication** | [Repositoryها](../backend/src/Repository) | کلاس «AccountRepository» در دامنه وجود ندارد، ولی ساخته شد تا SQL از کلاس‌های دامنه بیرون بماند (کمک به Low Coupling و High Cohesion). |
| **Indirection** | [Router](../backend/src/Http/Router.php) | بین HTTP و کنترلرها قرار می‌گیرد: آدرس را به متد کنترلر می‌رساند، توکن را بررسی می‌کند و خطاهای دامنه را به کد HTTP تبدیل می‌کند (۴۲۲، ۴۰۴، ۴۰۹). |
| **Protected Variations** | [Clock](../backend/src/Service/Clock.php) و [Database](../backend/src/Database/Database.php) | زمان «امروز» از یک کلاس می‌آید، پس تست می‌تواند تاریخ را ثابت کند. اتصال دیتابیس هم در یک جاست و عوض کردن SQLite به MySQL فقط همین کلاس و Repositoryها را تغییر می‌دهد. |
| **Polymorphism** | `RecurringTransaction::advance()` | محاسبه تاریخ بعدی بر اساس نوع تکرار (`daily`، `weekly`، `monthly`، `yearly`) با یک `match` انجام می‌شود. اگر انواع بیشتری اضافه شود، می‌شود هر کدام را یک کلاس `Frequency` جدا کرد. |

---

## نگاشت قوانین دامنه به کد

| قانون | کجا بررسی می‌شود |
|---|---|
| R1 مالکیت | همه Repositoryها با `user_id` جست‌وجو می‌کنند (`findForUser`)؛ داده کاربر دیگر ۴۰۴ برمی‌گرداند |
| R2 مبلغ مثبت و نوع درست | `Guard::positiveAmount` و `Guard::oneOf` در سازنده `Transaction` |
| R3 دسته الزامی و نام تکراری نباشد | `Category::assertCanClassify`، `CategoryRepository::nameTaken`، جلوگیری از حذف دسته در حال استفاده |
| R4 فرمول موجودی | `Account::getCurrentBalance()` |
| R5 مبدأ و مقصد یکی نباشند | `Account::transferTo()` و سازنده `Transfer` |
| R6 هشدار بودجه | `Budget::isOverBudget()` و `BudgetMonitor` |
