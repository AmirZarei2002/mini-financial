<?php

declare(strict_types=1);

namespace MiniFinancial\Http;

use MiniFinancial\Domain\DomainError;
use MiniFinancial\Service\AuthService;
use PDOException;
use Throwable;

/**
 * GRASP Indirection: sits between HTTP and the controllers, so controllers never
 * deal with URLs, tokens or error formatting.
 */
final class Router
{
    /** @var list<array{method: string, regex: string, handler: callable, auth: bool}> */
    private array $routes = [];

    public function __construct(private readonly AuthService $auth)
    {
    }

    public function get(string $pattern, callable $handler, bool $auth = true): void
    {
        $this->add('GET', $pattern, $handler, $auth);
    }

    public function post(string $pattern, callable $handler, bool $auth = true): void
    {
        $this->add('POST', $pattern, $handler, $auth);
    }

    public function put(string $pattern, callable $handler, bool $auth = true): void
    {
        $this->add('PUT', $pattern, $handler, $auth);
    }

    public function delete(string $pattern, callable $handler, bool $auth = true): void
    {
        $this->add('DELETE', $pattern, $handler, $auth);
    }

    public function dispatch(Request $request): Response
    {
        try {
            return $this->route($request);
        } catch (HttpException $e) {
            return Response::error($e->status, $e->getMessage(), $e->fields);
        } catch (DomainError $e) {
            return Response::error(422, $e->getMessage(), $e->field ? [$e->field => $e->getMessage()] : []);
        } catch (PDOException $e) {
            if (($e->errorInfo[0] ?? '') === '23000') {
                return Response::error(409, 'این مورد با داده‌های موجود تداخل دارد (تکراری یا وابسته)');
            }
            error_log((string) $e);

            return Response::error(500, 'خطای داخلی سرور');
        } catch (Throwable $e) {
            error_log((string) $e);

            return Response::error(500, 'خطای داخلی سرور');
        }
    }

    private function route(Request $request): Response
    {
        $pathMatched = false;
        foreach ($this->routes as $route) {
            if (!preg_match($route['regex'], $request->path, $m)) {
                continue;
            }
            $pathMatched = true;
            if ($route['method'] !== $request->method) {
                continue;
            }
            $request = $request->withParams(array_filter($m, 'is_string', ARRAY_FILTER_USE_KEY));
            if ($route['auth']) {
                $userId = $this->auth->resolveUserId($request->bearerToken());
                if ($userId === null) {
                    throw HttpException::unauthorized();
                }
                $request = $request->withUser($userId);
            }

            return ($route['handler'])($request);
        }

        throw $pathMatched
            ? new HttpException(405, 'این متد برای این مسیر پشتیبانی نمی‌شود')
            : new HttpException(404, 'مسیر پیدا نشد');
    }

    private function add(string $method, string $pattern, callable $handler, bool $auth): void
    {
        $regex = '#^' . preg_replace('#\{(\w+)\}#', '(?P<$1>\d+)', $pattern) . '$#';
        $this->routes[] = ['method' => $method, 'regex' => $regex, 'handler' => $handler, 'auth' => $auth];
    }
}
