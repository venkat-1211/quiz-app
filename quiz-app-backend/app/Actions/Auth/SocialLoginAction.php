<?php

namespace App\Actions\Auth;

use App\Services\AuthService;
use Illuminate\Support\Facades\DB;

class SocialLoginAction
{
    public function __construct(
        protected AuthService $authService
    ) {}

    public function execute(string $provider, string $accessToken): array
    {
        return DB::transaction(function () use ($provider, $accessToken) {
            return $this->authService->socialLogin($provider, $accessToken);
        });
    }
}