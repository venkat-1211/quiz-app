<?php

namespace App\Actions\Auth;

use App\Services\AuthService;
use Illuminate\Support\Facades\DB;

class LoginUserAction
{
    public function __construct(
        protected AuthService $authService
    ) {}

    public function execute(string $email, string $password): array
    {
        return DB::transaction(function () use ($email, $password) {
            return $this->authService->login($email, $password);
        });
    }
}