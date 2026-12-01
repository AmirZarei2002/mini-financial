<?php

declare(strict_types=1);

namespace MiniFinancial;

use MiniFinancial\Controller\AccountController;
use MiniFinancial\Controller\AuthController;
use MiniFinancial\Controller\BudgetController;
use MiniFinancial\Controller\CategoryController;
use MiniFinancial\Controller\RecurringTransactionController;
use MiniFinancial\Controller\ReportController;
use MiniFinancial\Controller\SavingsGoalController;
use MiniFinancial\Controller\TagController;
use MiniFinancial\Controller\TransactionController;
use MiniFinancial\Controller\TransferController;
use MiniFinancial\Database\TransactionRunner;
use MiniFinancial\Http\Router;
use MiniFinancial\Repository\AccountRepository;
use MiniFinancial\Repository\BudgetRepository;
use MiniFinancial\Repository\CategoryRepository;
use MiniFinancial\Repository\RecurringTransactionRepository;
use MiniFinancial\Repository\SavingsGoalRepository;
use MiniFinancial\Repository\TagRepository;
use MiniFinancial\Repository\TokenRepository;
use MiniFinancial\Repository\TransactionRepository;
use MiniFinancial\Repository\TransferRepository;
use MiniFinancial\Repository\UserRepository;
use MiniFinancial\Service\AuthService;
use MiniFinancial\Service\BudgetMonitor;
use MiniFinancial\Service\Clock;
use MiniFinancial\Service\DashboardService;
use MiniFinancial\Service\RecurringScheduler;
use PDO;

/**
 * Composition root: the one place that creates objects and connects them.
 * Everything else receives what it needs through its constructor (Low Coupling).
 */
final class App
{
    public static function create(PDO $pdo, ?Clock $clock = null): Router
    {
        $clock ??= new Clock();

        $users = new UserRepository($pdo);
        $accounts = new AccountRepository($pdo);
        $categories = new CategoryRepository($pdo);
        $transactions = new TransactionRepository($pdo);
        $transfers = new TransferRepository($pdo);
        $tags = new TagRepository($pdo);
        $budgets = new BudgetRepository($pdo);
        $recurring = new RecurringTransactionRepository($pdo);
        $goals = new SavingsGoalRepository($pdo);

        $auth = new AuthService($users, new TokenRepository($pdo), $clock);
        $scheduler = new RecurringScheduler($recurring, $transactions, new TransactionRunner($pdo));
        $dashboard = new DashboardService($accounts, $transactions, $budgets, $goals, $recurring);

        $router = new Router($auth);

        $c = new AuthController($auth, $users);
        $router->post('/api/auth/register', $c->register(...), auth: false);
        $router->post('/api/auth/login', $c->login(...), auth: false);
        $router->post('/api/auth/logout', $c->logout(...));
        $router->get('/api/me', $c->me(...));
        $router->put('/api/me', $c->updateProfile(...));

        self::resource($router, '/api/accounts', new AccountController($accounts));
        self::resource($router, '/api/categories', new CategoryController($categories));
        self::resource($router, '/api/transactions', new TransactionController($transactions, $accounts, $categories, $tags, new BudgetMonitor($budgets)));
        self::resource($router, '/api/tags', new TagController($tags));
        self::resource($router, '/api/budgets', new BudgetController($budgets, $categories));

        $c = new TransferController($transfers, $accounts);
        $router->get('/api/transfers', $c->index(...));
        $router->post('/api/transfers', $c->store(...));
        $router->get('/api/transfers/{id}', $c->show(...));
        $router->delete('/api/transfers/{id}', $c->destroy(...));

        $c = new RecurringTransactionController($recurring, $accounts, $categories, $scheduler, $clock);
        $router->post('/api/recurring/run-due', $c->runDue(...));
        self::resource($router, '/api/recurring', $c);
        $router->post('/api/recurring/{id}/pause', $c->pause(...));
        $router->post('/api/recurring/{id}/resume', $c->resume(...));
        $router->post('/api/recurring/{id}/run', $c->run(...));

        $c = new SavingsGoalController($goals);
        self::resource($router, '/api/goals', $c);
        $router->post('/api/goals/{id}/deposit', $c->deposit(...));

        $c = new ReportController($transactions, $dashboard, $clock);
        $router->get('/api/reports', $c->period(...));
        $router->get('/api/reports/monthly', $c->monthly(...));
        $router->get('/api/dashboard', $c->dashboard(...));

        return $router;
    }

    /** Registers the standard CRUD routes for a controller. */
    private static function resource(Router $router, string $base, object $controller): void
    {
        $router->get($base, [$controller, 'index']);
        $router->post($base, [$controller, 'store']);
        $router->get("{$base}/{id}", [$controller, 'show']);
        $router->put("{$base}/{id}", [$controller, 'update']);
        $router->delete("{$base}/{id}", [$controller, 'destroy']);
    }
}
