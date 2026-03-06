<?php

namespace App\Services;

use App\Repositories\Interfaces\LeaderboardRepositoryInterface;
use App\Repositories\Interfaces\UserRepositoryInterface;
use App\Models\Achievement;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

class LeaderboardService
{
    public function __construct(
        protected LeaderboardRepositoryInterface $leaderboardRepository,
        protected UserRepositoryInterface $userRepository
    ) {}

    public function getGlobalLeaderboard(int $limit = 50): Collection
    {
        return $this->leaderboardRepository->getGlobalLeaderboard($limit);
    }

    public function getWeeklyLeaderboard(int $limit = 50): Collection
    {
        return $this->leaderboardRepository->getWeeklyLeaderboard($limit);
    }

    public function getMonthlyLeaderboard(int $limit = 50): Collection
    {
        return $this->leaderboardRepository->getMonthlyLeaderboard($limit);
    }

    public function getUserRank(int $userId): array
    {
        $leaderboard = $this->leaderboardRepository->findByUserId($userId);
        
        if (!$leaderboard) {
            return [
                'rank' => 0,
                'total_points' => 0,
                'total_users' => 0,
            ];
        }
        
        $totalUsers = DB::table('leaderboards')->count();
        
        return [
            'rank' => $leaderboard->rank,
            'total_points' => $leaderboard->total_points,
            'weekly_points' => $leaderboard->weekly_points,
            'monthly_points' => $leaderboard->monthly_points,
            'total_users' => $totalUsers,
            'percentile' => $totalUsers > 0 
                ? round((($totalUsers - $leaderboard->rank) / $totalUsers) * 100, 2)
                : 0,
        ];
    }

    public function getUserAchievements(int $userId): Collection
    {
        $user = $this->userRepository->findById($userId);
        
        if (!$user) {
            throw new \Exception('User not found');
        }
        
        return $user->achievements;
    }

    public function checkAndAwardAchievements(int $userId): array
    {
        $user = $this->userRepository->findById($userId);
        $leaderboard = $this->leaderboardRepository->findByUserId($userId);
        
        if (!$user || !$leaderboard) {
            throw new \Exception('User or leaderboard not found');
        }
        
        $newAchievements = [];
        $achievements = Achievement::all();
        
        foreach ($achievements as $achievement) {
            // Check if already earned
            if ($user->achievements->contains($achievement->id)) {
                continue;
            }
            
            // Check criteria
            $criteria = $achievement->criteria;
            $earned = false;
            
            switch ($criteria['type'] ?? null) {
                case 'total_points':
                    $earned = $leaderboard->total_points >= ($criteria['value'] ?? 0);
                    break;
                case 'quizzes_passed':
                    $earned = $leaderboard->total_quizzes_passed >= ($criteria['value'] ?? 0);
                    break;
                case 'average_score':
                    $earned = $leaderboard->average_score >= ($criteria['value'] ?? 0);
                    break;
                case 'rank':
                    $earned = ($leaderboard->rank ?? 999) <= ($criteria['value'] ?? 1);
                    break;
                case 'perfect_score':
                    $perfectAttempts = $user->quizAttempts()
                        ->where('score', DB::raw('total_points'))
                        ->count();
                    $earned = $perfectAttempts >= ($criteria['value'] ?? 1);
                    break;
            }
            
            if ($earned) {
                DB::table('user_achievements')->insert([
                    'user_id' => $userId,
                    'achievement_id' => $achievement->id,
                    'earned_at' => now(),
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
                
                $newAchievements[] = $achievement;
            }
        }
        
        if (!empty($newAchievements)) {
            // Update user's badges in leaderboard
            $badges = $user->achievements->pluck('slug')->toArray();
            $leaderboard->badges = $badges;
            $leaderboard->save();
            
            // Clear cache
            cache()->forget("user.{$userId}.achievements");
        }
        
        return $newAchievements;
    }

    public function getTopPerformersByCategory(int $categoryId, int $limit = 10): Collection
    {
        return DB::table('quiz_attempts')
            ->join('quizzes', 'quiz_attempts.quiz_id', '=', 'quizzes.id')
            ->join('users', 'quiz_attempts.user_id', '=', 'users.id')
            ->where('quizzes.category_id', $categoryId)
            ->where('quiz_attempts.status', 'completed')
            ->select(
                'users.id',
                'users.name',
                'users.avatar',
                DB::raw('AVG(quiz_attempts.score) as avg_score'),
                DB::raw('COUNT(*) as attempts_count'),
                DB::raw('SUM(CASE WHEN quiz_attempts.passed = 1 THEN 1 ELSE 0 END) as passed_count')
            )
            ->groupBy('users.id', 'users.name', 'users.avatar')
            ->orderBy('avg_score', 'desc')
            ->limit($limit)
            ->get();
    }

    public function getUserStatistics(int $userId): array
    {
        return $this->userRepository->getUserStats($userId);
    }
}