<?php

namespace App\DTOs;

use App\Models\QuizAttempt;
use Illuminate\Http\Request;

class QuizAttemptDTO
{
    public function __construct(
        public readonly int $userId,
        public readonly int $quizId,
        public readonly int $score,
        public readonly int $totalPoints,
        public readonly int $correctAnswers,
        public readonly int $incorrectAnswers,
        public readonly int $unanswered,
        public readonly ?int $timeTaken,
        public readonly string $startedAt,
        public readonly ?string $completedAt,
        public readonly string $status,
        public readonly ?array $answersData,
        public readonly ?array $flagsData,
        public readonly bool $passed
    ) {}

    public static function fromRequest(Request $request): self
    {
        return new self(
            userId: $request->user_id,
            quizId: $request->quiz_id,
            score: $request->score ?? 0,
            totalPoints: $request->total_points ?? 0,
            correctAnswers: $request->correct_answers ?? 0,
            incorrectAnswers: $request->incorrect_answers ?? 0,
            unanswered: $request->unanswered ?? 0,
            timeTaken: $request->time_taken,
            startedAt: $request->started_at ?? now(),
            completedAt: $request->completed_at,
            status: $request->status ?? 'in_progress',
            answersData: $request->answers_data,
            flagsData: $request->flags_data,
            passed: $request->passed ?? false
        );
    }

    public static function fromModel(QuizAttempt $attempt): self
    {
        return new self(
            userId: $attempt->user_id,
            quizId: $attempt->quiz_id,
            score: $attempt->score,
            totalPoints: $attempt->total_points,
            correctAnswers: $attempt->correct_answers,
            incorrectAnswers: $attempt->incorrect_answers,
            unanswered: $attempt->unanswered,
            timeTaken: $attempt->time_taken,
            startedAt: $attempt->started_at->toDateTimeString(),
            completedAt: $attempt->completed_at?->toDateTimeString(),
            status: $attempt->status,
            answersData: $attempt->answers_data,
            flagsData: $attempt->flags_data,
            passed: $attempt->passed
        );
    }

    public function toArray(): array
    {
        return [
            'user_id' => $this->userId,
            'quiz_id' => $this->quizId,
            'score' => $this->score,
            'total_points' => $this->totalPoints,
            'correct_answers' => $this->correctAnswers,
            'incorrect_answers' => $this->incorrectAnswers,
            'unanswered' => $this->unanswered,
            'time_taken' => $this->timeTaken,
            'started_at' => $this->startedAt,
            'completed_at' => $this->completedAt,
            'status' => $this->status,
            'answers_data' => $this->answersData,
            'flags_data' => $this->flagsData,
            'passed' => $this->passed,
        ];
    }
}