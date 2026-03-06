<?php

namespace App\Repositories\Interfaces;

use App\Models\QuizAttempt;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Collection;

interface QuizAttemptRepositoryInterface
{
    public function findById(int $id): ?QuizAttempt;
    public function getUserAttempts(int $userId, int $perPage = 15): LengthAwarePaginator;
    public function getQuizAttempts(int $quizId, int $perPage = 15): LengthAwarePaginator;
    public function create(array $data): QuizAttempt;
    public function update(QuizAttempt $attempt, array $data): QuizAttempt;
    public function getInProgressAttempt(int $userId, int $quizId): ?QuizAttempt;
    public function getUserBestAttempt(int $userId, int $quizId): ?QuizAttempt;
    public function getUserAverageScore(int $userId): float;
    public function getQuizStats(int $quizId): array;
    public function getRecentAttempts(int $limit = 10): Collection;
    public function getUserAttemptsHistory(int $userId, array $filters = []): Collection;
}