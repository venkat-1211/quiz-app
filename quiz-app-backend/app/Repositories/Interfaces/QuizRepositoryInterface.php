<?php

namespace App\Repositories\Interfaces;

use App\Models\Quiz;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Collection;

interface QuizRepositoryInterface
{
    public function findById(int $id): ?Quiz;
    public function findBySlug(string $slug): ?Quiz;
    public function getAll(array $filters = [], int $perPage = 15): LengthAwarePaginator;
    public function create(array $data): Quiz;
    public function update(Quiz $quiz, array $data): Quiz;
    public function delete(Quiz $quiz): bool;
    public function getPublishedQuizzes(array $filters = [], int $perPage = 15): LengthAwarePaginator;
    public function getQuizzesByCategory(int $categoryId, int $perPage = 15): LengthAwarePaginator;
    public function getQuizzesByDifficulty(string $difficulty, int $perPage = 15): LengthAwarePaginator;
    public function searchQuizzes(string $searchTerm, int $perPage = 15): LengthAwarePaginator;
    public function getPopularQuizzes(int $limit = 10): Collection;
    public function updateTotalQuestions(Quiz $quiz): void;
}