<?php

namespace App\Actions\Quiz;

use App\Models\Answer;
use App\Services\QuizAttemptService;
use Illuminate\Support\Facades\DB;

class SubmitQuizAnswerAction
{
    public function __construct(
        protected QuizAttemptService $attemptService
    ) {}

    public function execute(int $attemptId, int $questionId, int $optionId, ?int $timeSpent = null): Answer
    {
        return DB::transaction(function () use ($attemptId, $questionId, $optionId, $timeSpent) {
            return $this->attemptService->submitAnswer($attemptId, $questionId, $optionId, $timeSpent);
        });
    }
}