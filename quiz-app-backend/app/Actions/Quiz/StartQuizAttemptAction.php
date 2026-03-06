<?php

namespace App\Actions\Quiz;

use App\Models\QuizAttempt;
use App\Services\QuizAttemptService;
use Illuminate\Support\Facades\DB;

class StartQuizAttemptAction
{
    public function __construct(
        protected QuizAttemptService $attemptService
    ) {}

    public function execute(int $userId, int $quizId): QuizAttempt
    {
        return DB::transaction(function () use ($userId, $quizId) {
            return $this->attemptService->startAttempt($userId, $quizId);
        });
    }
}