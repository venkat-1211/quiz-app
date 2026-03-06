<?php

namespace App\Repositories\Eloquent;

use App\Models\QuizAttempt;
use App\Repositories\Interfaces\QuizAttemptRepositoryInterface;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

class QuizAttemptRepository implements QuizAttemptRepositoryInterface
{
    public function findById(int $id): ?QuizAttempt
    {
        return QuizAttempt::with(['user', 'quiz', 'answers.question', 'answers.option'])
            ->find($id);
    }

    public function getUserAttempts(int $userId, int $perPage = 15): LengthAwarePaginator
    {
        return QuizAttempt::with(['quiz'])
            ->where('user_id', $userId)
            ->orderBy('created_at', 'desc')
            ->paginate($perPage);
    }

    public function getQuizAttempts(int $quizId, int $perPage = 15): LengthAwarePaginator
    {
        return QuizAttempt::with(['user'])
            ->where('quiz_id', $quizId)
            ->orderBy('score', 'desc')
            ->paginate($perPage);
    }

    public function create(array $data): QuizAttempt
    {
        DB::beginTransaction();
        try {
            $attempt = QuizAttempt::create($data);
            DB::commit();
            
            // Clear user attempts cache
            Cache::tags(["user.{$attempt->user_id}.attempts"])->flush();
            
            return $attempt;
        } catch (\Exception $e) {
            DB::rollBack();
            throw $e;
        }
    }

    public function update(QuizAttempt $attempt, array $data): QuizAttempt
    {
        DB::beginTransaction();
        try {
            $attempt->update($data);
            DB::commit();
            
            // Clear caches
            Cache::tags([
                "user.{$attempt->user_id}.attempts",
                "quiz.{$attempt->quiz_id}.attempts"
            ])->flush();
            
            return $attempt->fresh();
        } catch (\Exception $e) {
            DB::rollBack();
            throw $e;
        }
    }

    public function getInProgressAttempt(int $userId, int $quizId): ?QuizAttempt
    {
        return QuizAttempt::where('user_id', $userId)
            ->where('quiz_id', $quizId)
            ->where('status', 'in_progress')
            ->first();
    }

    public function getUserBestAttempt(int $userId, int $quizId): ?QuizAttempt
    {
        return Cache::tags(["user.{$userId}.attempts", "quiz.{$quizId}.attempts"])
            ->remember("user.{$userId}.quiz.{$quizId}.best", 3600, function () use ($userId, $quizId) {
                return QuizAttempt::where('user_id', $userId)
                    ->where('quiz_id', $quizId)
                    ->where('status', 'completed')
                    ->orderBy('score', 'desc')
                    ->first();
            });
    }

    public function getUserAverageScore(int $userId): float
    {
        return Cache::tags(["user.{$userId}.stats"])
            ->remember("user.{$userId}.avg_score", 3600, function () use ($userId) {
                return QuizAttempt::where('user_id', $userId)
                    ->where('status', 'completed')
                    ->avg('score') ?? 0;
            });
    }

    public function getQuizStats(int $quizId): array
    {
        return Cache::tags(["quiz.{$quizId}.stats"])
            ->remember("quiz.{$quizId}.stats", 3600, function () use ($quizId) {
                $stats = QuizAttempt::where('quiz_id', $quizId)
                    ->where('status', 'completed')
                    ->select(
                        DB::raw('COUNT(*) as total_attempts'),
                        DB::raw('AVG(score) as average_score'),
                        DB::raw('MAX(score) as highest_score'),
                        DB::raw('MIN(score) as lowest_score'),
                        DB::raw('SUM(CASE WHEN passed = 1 THEN 1 ELSE 0 END) as passed_count')
                    )
                    ->first();
                
                return [
                    'total_attempts' => $stats->total_attempts ?? 0,
                    'average_score' => round($stats->average_score ?? 0, 2),
                    'highest_score' => $stats->highest_score ?? 0,
                    'lowest_score' => $stats->lowest_score ?? 0,
                    'pass_rate' => $stats->total_attempts > 0 
                        ? round(($stats->passed_count / $stats->total_attempts) * 100, 2)
                        : 0,
                ];
            });
    }

    public function getRecentAttempts(int $limit = 10): Collection
    {
        return Cache::tags(['attempts', 'recent'])
            ->remember("recent.attempts.{$limit}", 300, function () use ($limit) {
                return QuizAttempt::with(['user', 'quiz'])
                    ->where('status', 'completed')
                    ->orderBy('completed_at', 'desc')
                    ->limit($limit)
                    ->get();
            });
    }

    public function getUserAttemptsHistory(int $userId, array $filters = []): Collection
    {
        $query = QuizAttempt::with(['quiz'])
            ->where('user_id', $userId)
            ->where('status', 'completed');
        
        if (isset($filters['from_date'])) {
            $query->whereDate('completed_at', '>=', $filters['from_date']);
        }
        
        if (isset($filters['to_date'])) {
            $query->whereDate('completed_at', '<=', $filters['to_date']);
        }
        
        if (isset($filters['difficulty'])) {
            $query->whereHas('quiz', function ($q) use ($filters) {
                $q->where('difficulty', $filters['difficulty']);
            });
        }
        
        return $query->orderBy('completed_at', 'desc')
            ->get();
    }
}