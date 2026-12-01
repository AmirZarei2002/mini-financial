<?php

declare(strict_types=1);

// Usage: php tests/run.php [filter]
use MiniFinancial\Tests\AssertionFailed;
use MiniFinancial\Tests\TestCase;

require __DIR__ . '/../bootstrap.php';
require __DIR__ . '/AssertionFailed.php';
require __DIR__ . '/TestCase.php';
require __DIR__ . '/ApiTestCase.php';

$filter = $argv[1] ?? null;
$color = stream_isatty(STDOUT) || getenv('FORCE_COLOR');
$paint = static fn (string $code, string $text) => $color ? "\033[{$code}m{$text}\033[0m" : $text;

$files = array_merge(glob(__DIR__ . '/Unit/*Test.php'), glob(__DIR__ . '/Api/*Test.php'));
$passed = $failed = $assertions = 0;
$started = microtime(true);

foreach ($files as $file) {
    require $file;
    $class = 'MiniFinancial\\Tests\\' . basename(dirname($file)) . '\\' . basename($file, '.php');
    $methods = array_filter(get_class_methods($class), static fn ($m) => str_starts_with($m, 'test'));
    echo "\n" . $paint('1;36', basename(dirname($file)) . ' / ' . basename($file, '.php')) . "\n";

    foreach ($methods as $method) {
        $label = strtolower(preg_replace('/(?<=[a-z])(?=[A-Z0-9])|(?<=\d)(?=[A-Z])/', ' ', substr($method, 4)));
        if ($filter !== null && !str_contains("{$class}::{$method}", $filter)) {
            continue;
        }
        /** @var TestCase $test */
        $test = new $class();
        try {
            $test->setUp();
            $test->$method();
            $passed++;
            echo '  ' . $paint('32', '✔') . " {$label}\n";
        } catch (AssertionFailed $e) {
            $failed++;
            echo '  ' . $paint('31', "✘ {$label}") . "\n      " . $e->getMessage() . "\n";
        } catch (Throwable $e) {
            $failed++;
            echo '  ' . $paint('31', "✘ {$label}") . "\n      " . $e::class . ': ' . $e->getMessage() . ' (' . basename($e->getFile()) . ':' . $e->getLine() . ")\n";
        }
        $assertions += $test->assertions;
    }
}

$summary = sprintf('%d passed, %d failed, %d assertions (%.2fs)', $passed, $failed, $assertions, microtime(true) - $started);
echo "\n" . $paint($failed ? '1;41;97' : '1;42;30', " {$summary} ") . "\n";
exit($failed ? 1 : 0);
