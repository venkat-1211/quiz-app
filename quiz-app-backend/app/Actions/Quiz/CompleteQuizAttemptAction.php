<?php

namespace App\Actions\Quiz;

use App\Models\QuizAttempt;
use App\Services\QuizAttemptService;
use App\Services\LeaderboardService;
use Illuminate\Support\Facades\DB;

class CompleteQuizAttemptAction
{
    public function __construct(
        protected QuizAttemptService $attemptService,
        protected LeaderboardService $leaderboardService
    ) {}

    public function execute(int $attemptId): QuizAttempt
    {
        return DB::transaction(function () use ($attemptId) {
            $attempt = $this->attemptService->completeAttempt($attemptId);
            
            // Check and award achievements
            $this->leaderboardService->checkAndAwardAchievements($attempt->user_id);
            
            return $attempt;
        });
    }
}