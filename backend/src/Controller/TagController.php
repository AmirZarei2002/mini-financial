<?php

declare(strict_types=1);

namespace MiniFinancial\Controller;

use MiniFinancial\Domain\Tag;
use MiniFinancial\Http\HttpException;
use MiniFinancial\Http\Request;
use MiniFinancial\Http\Response;
use MiniFinancial\Repository\TagRepository;

/** GRASP Controller for tags (FR11). */
final class TagController
{
    public function __construct(private readonly TagRepository $tags)
    {
    }

    public function index(Request $r): Response
    {
        return Response::ok(array_map(static fn (Tag $t) => $t->toArray(), $this->tags->allForUser($r->userId())));
    }

    public function show(Request $r): Response
    {
        return Response::ok($this->find($r)->toArray());
    }

    public function store(Request $r): Response
    {
        return Response::created($this->tags->save(new Tag(null, $r->userId(), $r->string('name')))->toArray());
    }

    public function update(Request $r): Response
    {
        $tag = $this->find($r);
        $tag->rename($r->string('name'));

        return Response::ok($this->tags->save($tag)->toArray());
    }

    public function destroy(Request $r): Response
    {
        $this->tags->delete($this->find($r));

        return Response::noContent();
    }

    private function find(Request $r): Tag
    {
        return $this->tags->findForUser($r->id(), $r->userId()) ?? throw HttpException::notFound('برچسب');
    }
}
