<?php

namespace App\Repositories\Eloquent;

use App\Models\Leaderboard;
use App\Models\User;
use App\Repositories\Interfaces\LeaderboardRepositoryInterface;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

class LeaderboardRepository implements LeaderboardRepositoryInterface
{
    public function findByUserId(int $userId): ?Leaderboard
    {
        return Cache::remember("leaderboard.user.{$userId}", 3600, function () use ($userId) {
            return Leaderboard::where('user_id', $userId)->first();
        });
    }

    public function create(array $data): Leaderboard
    {
        DB::beginTransaction();
        try {
            $leaderboard = Leaderboard::create($data);
            DB::commit();
            
            Cache::tags(['leaderboard'])->flush();
            
            return $leaderboard;
        } catch (\Exception $e) {
            DB::rollBack();
            throw $e;
        }
    }

    public function update(Leaderboard $leaderboard, array $data): Leaderboard
    {
        DB::beginTransaction();
        try {
            $leaderboard->update($data);
            DB::commit();
            
            Cache::tags(['leaderboard'])->flush();
            Cache::forget("leaderboard.user.{$leaderboard->user_id}");
            
            return $leaderboard->fresh();
        } catch (\Exception $e) {
            DB::rollBack();
            throw $e;
        }
    }

    public function getGlobalLeaderboard(int $limit = 50): Collection
    {
        return Cache::tags(['leaderboard', 'global'])
            ->remember("leaderboard.global.{$limit}", 300, function () use ($limit) {
                return Leaderboard::with('user')
                    ->orderBy('total_points', 'desc')
                    ->limit($limit)
                    ->get()
                    ->map(function ($item, $index) {
                        $item->current_rank = $index + 1;
                        return $item;
                    });
            });
    }

    public function getWeeklyLeaderboard(int $limit = 50): Collection
    {
        return Cache::tags(['leaderboard', 'weekly'])
            ->remember("leaderboard.weekly.{$limit}", 300, function () use ($limit) {
                return Leaderboard::with('user')
                    ->orderBy('weekly_points', 'desc')
                    ->limit($limit)
                    ->get()
                    ->map(function ($item, $index) {
                        $item->current_rank = $index + 1;
                        return $item;
                    });
            });
    }

    public function getMonthlyLeaderboard(int $limit = 50): Collection
    {
        return Cache::tags(['leaderboard', 'monthly'])
            ->remember("leaderboard.monthly.{$limit}", 300, function () use ($limit) {
                return Leaderboard::with('user')
                    ->orderBy('monthly_points', 'desc')
                    ->limit($limit)
                    ->get()
                    ->map(function ($item, $index) {
                        $item->current_rank = $index + 1;
                        return $item;
                    });
            });
    }

    public function updateUserStats(int $userId): void
    {
        DB::beginTransaction();
        try {
            $user = User::find($userId);
            $attempts = $user->quizAttempts()->completed()->get();
            
            $totalPoints = $attempts->sum('score');
            $totalQuizzesAttempted = $attempts->count();
            $totalQuizzesPassed = $attempts->where('passed', true)->count();
            $averageScore = $totalQuizzesAttempted > 0 
                ? $attempts->avg('score') 
                : 0;
            
            // Calculate weekly points (last 7 days)
            $weeklyPoints = $user->quizAttempts()
                ->completed()
                ->where('completed_at', '>=', now()->subDays(7))
                ->sum('score');
            
            // Calculate monthly points (last 30 days)
            $monthlyPoints = $user->quizAttempts()
                ->completed()
                ->where('completed_at', '>=', now()->subDays(30))
                ->sum('score');
            
            $leaderboard = Leaderboard::updateOrCreate(
                ['user_id' => $userId],
                [
                    'total_points' => $totalPoints,
                    'total_quizzes_attempted' => $totalQuizzesAttempted,
                    'total_quizzes_passed' => $totalQuizzesPassed,
                    'average_score' => $averageScore,
                    'weekly_points' => $weeklyPoints,
                    'monthly_points' => $monthlyPoints,
                ]
            );
            
            $this->recalculateAllRanks();
            
            DB::commit();
            
            Cache::tags(['leaderboard'])->flush();
        } catch (\Exception $e) {
            DB::rollBack();
            throw $e;
        }
    }

    public function getUserRank(int $userId): int
    {
        $leaderboard = $this->findByUserId($userId);
        
        if (!$leaderboard) {
            return 0;
        }
        
        return Cache::remember("leaderboard.user.{$userId}.rank", 300, function () use ($leaderboard) {
            return Leaderboard::where('total_points', '>', $leaderboard->total_points)->count() + 1;
        });
    }

    public function recalculateAllRanks(): void
    {
        DB::beginTransaction();
        try {
            $leaderboards = Leaderboard::orderBy('total_points', 'desc')->get();
            
            foreach ($leaderboards as $index => $leaderboard) {
                $leaderboard->rank = $index + 1;
                $leaderboard->saveQuietly();
            }
            
            DB::commit();
            
            Cache::tags(['leaderboard'])->flush();
        } catch (\Exception $e) {
            DB::rollBack();
            throw $e;
        }
    }

    public function getTopPerformers(string $period = 'all', int $limit = 10): Collection
    {
        $cacheKey = "leaderboard.top.{$period}.{$limit}";
        
        return Cache::tags(['leaderboard', 'top'])
            ->remember($cacheKey, 300, function () use ($period, $limit) {
                $query = Leaderboard::with('user');
                
                switch ($period) {
                    case 'weekly':
                        $query->orderBy('weekly_points', 'desc');
                        break;
                    case 'monthly':
                        $query->orderBy('monthly_points', 'desc');
                        break;
                    default:
                        $query->orderBy('total_points', 'desc');
                }
                
                return $query->limit($limit)->get();
            });
    }
}