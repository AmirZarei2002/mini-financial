<?php

declare(strict_types=1);

namespace MiniFinancial\Controller;

use MiniFinancial\Domain\Category;
use MiniFinancial\Http\HttpException;
use MiniFinancial\Http\Request;
use MiniFinancial\Http\Response;
use MiniFinancial\Repository\CategoryRepository;

/** GRASP Controller for UC4 Manage Categories (FR4, R3). */
final class CategoryController
{
    public function __construct(private readonly CategoryRepository $categories)
    {
    }

    public function index(Request $r): Response
    {
        $type = $r->string('type', false);
        $list = $this->categories->allVisibleTo($r->userId(), $type);

        return Response::ok(array_map(static fn (Category $c) => $c->toArray(), $list));
    }

    public function show(Request $r): Response
    {
        return Response::ok($this->find($r)->toArray());
    }

    public function store(Request $r): Response
    {
        $category = new Category(null, $r->userId(), $r->string('name'), $r->string('type'), $r->string('color', false));
        $this->assertNameFree($r->userId(), $category->name);

        return Response::created($this->categories->save($category)->toArray());
    }

    public function update(Request $r): Response
    {
        $category = $this->findEditable($r);
        if ($r->has('name')) {
            $category->rename($r->string('name'));
            $this->assertNameFree($r->userId(), $category->name, $category->id);
        }
        if ($r->has('color')) {
            $category->setColor($r->string('color', false));
        }

        return Response::ok($this->categories->save($category)->toArray());
    }

    public function destroy(Request $r): Response
    {
        $category = $this->findEditable($r);
        if ($this->categories->isInUse((int) $category->id)) {
            // R3: every transaction needs a category, so a used category cannot disappear.
            throw HttpException::conflict('این دسته در تراکنش‌ها یا بودجه‌ها استفاده شده و قابل حذف نیست');
        }
        $this->categories->delete($category);

        return Response::noContent();
    }

    private function find(Request $r): Category
    {
        return $this->categories->findVisible($r->id(), $r->userId()) ?? throw HttpException::notFound('دسته');
    }

    private function findEditable(Request $r): Category
    {
        $category = $this->find($r);
        if (!$category->isEditableBy($r->userId())) {
            throw new HttpException(403, 'دسته‌های پیش‌فرض قابل ویرایش یا حذف نیستند');
        }

        return $category;
    }

    private function assertNameFree(int $userId, string $name, ?int $exceptId = null): void
    {
        if ($this->categories->nameTaken($userId, $name, $exceptId)) {
            throw HttpException::conflict("دسته‌ای با نام «{$name}» از قبل وجود دارد");
        }
    }
}
