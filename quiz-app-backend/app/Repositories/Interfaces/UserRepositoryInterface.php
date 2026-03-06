<?php

namespace App\Repositories\Interfaces;

use App\Models\User;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Collection;

interface UserRepositoryInterface
{
    public function findById(int $id): ?User;
    public function findByEmail(string $email): ?User;
    public function getAll(array $filters = [], int $perPage = 15): LengthAwarePaginator;
    public function create(array $data): User;
    public function update(User $user, array $data): User;
    public function delete(User $user): bool;
    public function findOrCreateSocialUser(array $data, string $provider): User;
    public function getUsersWithRole(string $role): Collection;
    public function getActiveUsers(): Collection;
    public function updateLastLogin(User $user): void;
    public function getUserStats(int $userId): array;
}