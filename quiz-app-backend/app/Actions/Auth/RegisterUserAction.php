<?php

namespace App\Actions\Auth;

use App\DTOs\UserDTO;
use App\Services\AuthService;
use Illuminate\Support\Facades\DB;

class RegisterUserAction
{
    public function __construct(
        protected AuthService $authService
    ) {}

    public function execute(UserDTO $userDTO): array
    {
        return DB::transaction(function () use ($userDTO) {
            return $this->authService->register($userDTO);
        });
    }
}