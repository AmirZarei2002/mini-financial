-- Generated from database/schema.sql (tables, indexes and report views; sample data is in src/prisma/seed.ts)

CREATE TABLE users (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    full_name     TEXT    NOT NULL,
    email         TEXT    NOT NULL UNIQUE,
    password_hash TEXT    NOT NULL,
    currency      TEXT    NOT NULL DEFAULT 'IRT',
    created_at    TEXT    NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE accounts (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id         INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name            TEXT    NOT NULL,
    type            TEXT    NOT NULL CHECK (type IN ('cash', 'bank', 'card', 'wallet')),
    initial_balance BIGINT NOT NULL DEFAULT 0,
    is_active       BOOLEAN NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
    created_at      TEXT    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (user_id, name)
);

CREATE TABLE categories (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id    INTEGER REFERENCES users(id) ON DELETE CASCADE,
    name       TEXT    NOT NULL,
    type       TEXT    NOT NULL CHECK (type IN ('income', 'expense')),
    color      TEXT,
    created_at TEXT    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (user_id, name, type)
);

CREATE TABLE transactions (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    account_id  INTEGER NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
    category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
    type        TEXT    NOT NULL CHECK (type IN ('income', 'expense')),
    amount      BIGINT  NOT NULL CHECK (amount > 0),
    occurred_on TEXT    NOT NULL,
    description TEXT,
    created_at  TEXT    NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE transfers (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id         INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    from_account_id INTEGER NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
    to_account_id   INTEGER NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
    amount          BIGINT  NOT NULL CHECK (amount > 0),
    occurred_on     TEXT    NOT NULL,
    description     TEXT,
    created_at      TEXT    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CHECK (from_account_id <> to_account_id)
);

CREATE TABLE tags (
    id      INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name    TEXT    NOT NULL,
    UNIQUE (user_id, name)
);

CREATE TABLE transaction_tags (
    transaction_id INTEGER NOT NULL REFERENCES transactions(id) ON DELETE CASCADE,
    tag_id         INTEGER NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
    PRIMARY KEY (transaction_id, tag_id)
);

CREATE TABLE budgets (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id      INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    category_id  INTEGER NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
    amount       BIGINT  NOT NULL CHECK (amount > 0),
    period_start TEXT    NOT NULL,
    period_end   TEXT    NOT NULL,
    created_at   TEXT    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CHECK (period_end >= period_start),
    UNIQUE (user_id, category_id, period_start)
);

CREATE TABLE recurring_transactions (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    account_id  INTEGER NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
    category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
    type        TEXT    NOT NULL CHECK (type IN ('income', 'expense')),
    amount      BIGINT  NOT NULL CHECK (amount > 0),
    frequency   TEXT    NOT NULL CHECK (frequency IN ('daily', 'weekly', 'monthly', 'yearly')),
    start_on    TEXT    NOT NULL,
    end_on      TEXT,
    next_run_on TEXT    NOT NULL,
    description TEXT,
    is_active   BOOLEAN NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
    created_at  TEXT    NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE savings_goals (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id       INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name          TEXT    NOT NULL,
    target_amount BIGINT  NOT NULL CHECK (target_amount > 0),
    saved_amount  BIGINT  NOT NULL DEFAULT 0 CHECK (saved_amount >= 0),
    deadline      TEXT,
    is_achieved   BOOLEAN NOT NULL DEFAULT 0 CHECK (is_achieved IN (0, 1)),
    created_at    TEXT    NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE api_tokens (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token_hash TEXT    NOT NULL UNIQUE,
    expires_at TEXT    NOT NULL,
    created_at TEXT    NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_accounts_user              ON accounts (user_id);
CREATE INDEX idx_transactions_user_date     ON transactions (user_id, occurred_on);
CREATE INDEX idx_transactions_account       ON transactions (account_id);
CREATE INDEX idx_transactions_category      ON transactions (category_id);
CREATE INDEX idx_transfers_user_date        ON transfers (user_id, occurred_on);
CREATE INDEX idx_budgets_user_period        ON budgets (user_id, period_start);
CREATE INDEX idx_recurring_next_run         ON recurring_transactions (is_active, next_run_on);

CREATE VIEW v_account_balances AS
SELECT
    a.id AS account_id,
    a.user_id,
    a.name,
    a.type,
    a.initial_balance
      + COALESCE((SELECT SUM(amount) FROM transactions t WHERE t.account_id = a.id AND t.type = 'income'), 0)
      - COALESCE((SELECT SUM(amount) FROM transactions t WHERE t.account_id = a.id AND t.type = 'expense'), 0)
      + COALESCE((SELECT SUM(amount) FROM transfers f WHERE f.to_account_id = a.id), 0)
      - COALESCE((SELECT SUM(amount) FROM transfers f WHERE f.from_account_id = a.id), 0)
      AS balance
FROM accounts a;

CREATE VIEW v_monthly_summary AS
SELECT
    user_id,
    strftime('%Y-%m', occurred_on) AS month,
    SUM(CASE WHEN type = 'income'  THEN amount ELSE 0 END) AS total_income,
    SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) AS total_expense,
    SUM(CASE WHEN type = 'income'  THEN amount ELSE -amount END) AS net
FROM transactions
GROUP BY user_id, month;

CREATE VIEW v_category_expenses AS
SELECT
    t.user_id,
    strftime('%Y-%m', t.occurred_on) AS month,
    c.id   AS category_id,
    c.name AS category_name,
    SUM(t.amount) AS total
FROM transactions t
LEFT JOIN categories c ON c.id = t.category_id
WHERE t.type = 'expense'
GROUP BY t.user_id, month, c.id, c.name;

CREATE VIEW v_budget_status AS
SELECT
    b.id AS budget_id,
    b.user_id,
    c.name AS category_name,
    b.period_start,
    b.period_end,
    b.amount AS budget_amount,
    COALESCE(SUM(t.amount), 0) AS spent,
    b.amount - COALESCE(SUM(t.amount), 0) AS remaining,
    CASE WHEN COALESCE(SUM(t.amount), 0) > b.amount THEN 1 ELSE 0 END AS is_over
FROM budgets b
JOIN categories c ON c.id = b.category_id
LEFT JOIN transactions t
       ON t.user_id = b.user_id
      AND t.category_id = b.category_id
      AND t.type = 'expense'
      AND t.occurred_on BETWEEN b.period_start AND b.period_end
GROUP BY b.id;
