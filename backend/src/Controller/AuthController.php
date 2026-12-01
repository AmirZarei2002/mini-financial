<?php

declare(strict_types=1);

namespace MiniFinancial\Controller;

use MiniFinancial\Domain\User;
use MiniFinancial\Http\HttpException;
use MiniFinancial\Http\Request;
use MiniFinancial\Http\Response;
use MiniFinancial\Repository\UserRepository;
use MiniFinancial\Service\AuthService;

/** GRASP Controller for UC1/UC2: register, login, logout, profile (FR1). */
final class AuthController
{
    public function __construct(private readonly AuthService $auth, private readonly UserRepository $users)
    {
    }

    public function register(Request $r): Response
    {
        $user = $this->auth->register($r->string('full_name'), $r->string('email'), (string) $r->input('password', ''));

        return Response::created(['token' => $this->auth->issueToken($user), 'user' => $user->toArray()]);
    }

    public function login(Request $r): Response
    {
        $result = $this->auth->login($r->string('email'), $r->string('password'));

        return Response::ok(['token' => $result['token'], 'user' => $result['user']->toArray()]);
    }

    public function logout(Request $r): Response
    {
        $this->auth->logout((string) $r->bearerToken());

        return Response::noContent();
    }

    public function me(Request $r): Response
    {
        return Response::ok($this->currentUser($r)->toArray());
    }

    public function updateProfile(Request $r): Response
    {
        $user = $this->currentUser($r);
        $user->updateProfile($r->string('full_name', false), $r->string('currency', false));

        return Response::ok($this->users->save($user)->toArray());
    }

    private function currentUser(Request $r): User
    {
        return $this->users->find($r->userId()) ?? throw HttpException::unauthorized();
    }
}
