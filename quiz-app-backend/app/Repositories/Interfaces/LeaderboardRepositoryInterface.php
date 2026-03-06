<?php

namespace App\Repositories\Interfaces;

use App\Models\Leaderboard;
use Illuminate\Support\Collection;

interface LeaderboardRepositoryInterface
{
    public function findByUserId(int $userId): ?Leaderboard;
    public function create(array $data): Leaderboard;
    public function update(Leaderboard $leaderboard, array $data): Leaderboard;
    public function getGlobalLeaderboard(int $limit = 50): Collection;
    public function getWeeklyLeaderboard(int $limit = 50): Collection;
    public function getMonthlyLeaderboard(int $limit = 50): Collection;
    public function updateUserStats(int $userId): void;
    public function getUserRank(int $userId): int;
    public function recalculateAllRanks(): void;
    public function getTopPerformers(string $period = 'all', int $limit = 10): Collection;
}