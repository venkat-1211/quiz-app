<?php

namespace App\Services;

use App\DTOs\QuizDTO;
use App\Repositories\Interfaces\QuizRepositoryInterface;
use App\Repositories\Interfaces\QuestionRepositoryInterface;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;

class QuizService
{
    public function __construct(
        protected QuizRepositoryInterface $quizRepository,
        protected QuestionRepositoryInterface $questionRepository
    ) {}

    public function getAllQuizzes(array $filters = [], int $perPage = 15): LengthAwarePaginator
    {
        return $this->quizRepository->getAll($filters, $perPage);
    }

    public function getPublishedQuizzes(array $filters = [], int $perPage = 15): LengthAwarePaginator
    {
        return $this->quizRepository->getPublishedQuizzes($filters, $perPage);
    }

    public function getQuizById(int $id)
    {
        return $this->quizRepository->findById($id);
    }

    public function getQuizBySlug(string $slug)
    {
        return $this->quizRepository->findBySlug($slug);
    }

    public function createQuiz(QuizDTO $quizDTO)
    {
        DB::beginTransaction();
        try {
            $quiz = $this->quizRepository->create($quizDTO->toArray());
            DB::commit();
            return $quiz;
        } catch (\Exception $e) {
            DB::rollBack();
            throw $e;
        }
    }

    public function updateQuiz(int $id, QuizDTO $quizDTO)
    {
        $quiz = $this->quizRepository->findById($id);
        
        if (!$quiz) {
            throw new \Exception('Quiz not found');
        }
        
        DB::beginTransaction();
        try {
            $quiz = $this->quizRepository->update($quiz, $quizDTO->toArray());
            DB::commit();
            return $quiz;
        } catch (\Exception $e) {
            DB::rollBack();
            throw $e;
        }
    }

    public function deleteQuiz(int $id): bool
    {
        $quiz = $this->quizRepository->findById($id);
        
        if (!$quiz) {
            throw new \Exception('Quiz not found');
        }
        
        DB::beginTransaction();
        try {
            $result = $this->quizRepository->delete($quiz);
            DB::commit();
            return $result;
        } catch (\Exception $e) {
            DB::rollBack();
            throw $e;
        }
    }

    public function publishQuiz(int $id)
    {
        $quiz = $this->quizRepository->findById($id);
        
        if (!$quiz) {
            throw new \Exception('Quiz not found');
        }
        
        return $this->quizRepository->update($quiz, [
            'is_published' => true,
            'published_at' => now()
        ]);
    }

    public function unpublishQuiz(int $id)
    {
        $quiz = $this->quizRepository->findById($id);
        
        if (!$quiz) {
            throw new \Exception('Quiz not found');
        }
        
        return $this->quizRepository->update($quiz, [
            'is_published' => false,
            'published_at' => null
        ]);
    }

    public function getQuizzesByCategory(int $categoryId, int $perPage = 15): LengthAwarePaginator
    {
        return $this->quizRepository->getQuizzesByCategory($categoryId, $perPage);
    }

    public function searchQuizzes(string $searchTerm, int $perPage = 15): LengthAwarePaginator
    {
        return $this->quizRepository->searchQuizzes($searchTerm, $perPage);
    }

    public function getPopularQuizzes(int $limit = 10)
    {
        return $this->quizRepository->getPopularQuizzes($limit);
    }

    public function getQuizWithQuestions(int $quizId)
    {
        $quiz = $this->quizRepository->findById($quizId);
        
        if (!$quiz) {
            throw new \Exception('Quiz not found');
        }
        
        $quiz->setRelation('questions', $this->questionRepository->getQuestionsWithOptions($quizId));
        
        return $quiz;
    }
}