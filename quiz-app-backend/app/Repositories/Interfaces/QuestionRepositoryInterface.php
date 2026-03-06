<?php

namespace App\Repositories\Interfaces;

use App\Models\Question;
use App\Models\Quiz;
use Illuminate\Support\Collection;

interface QuestionRepositoryInterface
{
    public function findById(int $id): ?Question;
    public function getByQuizId(int $quizId): Collection;
    public function create(array $data): Question;
    public function update(Question $question, array $data): Question;
    public function delete(Question $question): bool;
    public function bulkCreate(int $quizId, array $questions): Collection;
    public function getQuestionsWithOptions(int $quizId): Collection;
    public function reorderQuestions(int $quizId, array $order): void;
    public function getRandomQuestions(int $quizId, int $count): Collection;
    public function duplicate(int $questionId, int $newQuizId): Question;
}