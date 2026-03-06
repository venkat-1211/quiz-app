<?php

namespace App\Services;

use App\DTOs\QuizAttemptDTO;
use App\Models\QuizAttempt;
use App\Models\Answer;
use App\Repositories\Interfaces\QuizAttemptRepositoryInterface;
use App\Repositories\Interfaces\QuizRepositoryInterface;
use App\Repositories\Interfaces\QuestionRepositoryInterface;
use App\Repositories\Interfaces\LeaderboardRepositoryInterface;
use Illuminate\Support\Facades\DB;

class QuizAttemptService
{
    public function __construct(
        protected QuizAttemptRepositoryInterface $attemptRepository,
        protected QuizRepositoryInterface $quizRepository,
        protected QuestionRepositoryInterface $questionRepository,
        protected LeaderboardRepositoryInterface $leaderboardRepository
    ) {}

    public function startAttempt(int $userId, int $quizId): QuizAttempt
    {
        // Check if there's an in-progress attempt
        $existingAttempt = $this->attemptRepository->getInProgressAttempt($userId, $quizId);
        
        if ($existingAttempt) {
            return $existingAttempt;
        }
        
        $quiz = $this->quizRepository->findById($quizId);
        
        if (!$quiz) {
            throw new \Exception('Quiz not found');
        }
        
        if (!$quiz->is_published) {
            throw new \Exception('Quiz is not published');
        }
        
        // Check max attempts
        if ($quiz->max_attempts > 0) {
            $attemptsCount = $this->attemptRepository->getQuizAttempts($quizId)
                ->where('user_id', $userId)
                ->count();
            
            if ($attemptsCount >= $quiz->max_attempts) {
                throw new \Exception('Maximum attempts reached for this quiz');
            }
        }
        
        // Get questions
        $questions = $this->questionRepository->getQuestionsWithOptions($quizId);
        
        if ($questions->isEmpty()) {
            throw new \Exception('Quiz has no questions');
        }
        
        // Shuffle questions if enabled
        if ($quiz->shuffle_questions) {
            $questions = $questions->shuffle();
        }
        
        // Prepare questions data for the attempt
        $questionsData = $questions->map(function ($question) {
            return [
                'id' => $question->id,
                'order' => $question->order,
                'options' => $question->shuffle_options ? $question->options->shuffle() : $question->options,
            ];
        });
        
        DB::beginTransaction();
        try {
            $attempt = $this->attemptRepository->create([
                'user_id' => $userId,
                'quiz_id' => $quizId,
                'started_at' => now(),
                'status' => 'in_progress',
                'answers_data' => $questionsData->toArray(),
                'total_points' => $questions->sum('points'),
            ]);
            
            DB::commit();
            
            return $attempt->load(['quiz', 'user']);
        } catch (\Exception $e) {
            DB::rollBack();
            throw $e;
        }
    }

    public function submitAnswer(int $attemptId, int $questionId, int $optionId, ?int $timeSpent = null): Answer
    {
        $attempt = $this->attemptRepository->findById($attemptId);
        
        if (!$attempt || $attempt->status !== 'in_progress') {
            throw new \Exception('Invalid attempt or attempt already completed');
        }
        
        $question = $this->questionRepository->findById($questionId);
        
        if (!$question || $question->quiz_id !== $attempt->quiz_id) {
            throw new \Exception('Invalid question for this quiz');
        }
        
        $option = $question->options()->find($optionId);
        
        if (!$option) {
            throw new \Exception('Invalid option');
        }
        
        $isCorrect = $option->is_correct;
        $pointsEarned = $isCorrect ? $question->points : -($question->quiz->negative_marking);
        
        DB::beginTransaction();
        try {
            // Create or update answer
            $answer = Answer::updateOrCreate(
                [
                    'quiz_attempt_id' => $attemptId,
                    'question_id' => $questionId,
                ],
                [
                    'option_id' => $optionId,
                    'is_correct' => $isCorrect,
                    'points_earned' => max(0, $pointsEarned), // Don't go below 0
                    'time_spent' => $timeSpent,
                ]
            );
            
            // Update attempt statistics
            $this->updateAttemptStats($attempt);
            
            DB::commit();
            
            return $answer;
        } catch (\Exception $e) {
            DB::rollBack();
            throw $e;
        }
    }

    public function flagQuestion(int $attemptId, int $questionId, bool $flagged): void
    {
        $attempt = $this->attemptRepository->findById($attemptId);
        
        if (!$attempt) {
            throw new \Exception('Attempt not found');
        }
        
        DB::beginTransaction();
        try {
            Answer::updateOrCreate(
                [
                    'quiz_attempt_id' => $attemptId,
                    'question_id' => $questionId,
                ],
                [
                    'flagged' => $flagged,
                ]
            );
            
            DB::commit();
        } catch (\Exception $e) {
            DB::rollBack();
            throw $e;
        }
    }

    public function completeAttempt(int $attemptId): QuizAttempt
    {
        $attempt = $this->attemptRepository->findById($attemptId);
        
        if (!$attempt || $attempt->status !== 'in_progress') {
            throw new \Exception('Invalid attempt or already completed');
        }
        
        $quiz = $attempt->quiz;
        
        DB::beginTransaction();
        try {
            // Calculate final statistics
            $this->updateAttemptStats($attempt);
            
            // Determine if passed
            $scorePercentage = $attempt->total_points > 0 
                ? ($attempt->score / $attempt->total_points) * 100 
                : 0;
            
            $attempt->passed = $scorePercentage >= $quiz->passing_score;
            $attempt->completed_at = now();
            $attempt->status = 'completed';
            $attempt->save();
            
            // Update leaderboard
            $this->leaderboardRepository->updateUserStats($attempt->user_id);
            
            DB::commit();
            
            return $attempt->fresh(['quiz', 'answers.question', 'answers.option']);
        } catch (\Exception $e) {
            DB::rollBack();
            throw $e;
        }
    }

    protected function updateAttemptStats(QuizAttempt $attempt): void
    {
        $answers = $attempt->answers;
        
        $correctAnswers = $answers->where('is_correct', true)->count();
        $incorrectAnswers = $answers->where('is_correct', false)->whereNotNull('option_id')->count();
        $unanswered = $answers->whereNull('option_id')->count();
        $score = $answers->sum('points_earned');
        
        $attempt->correct_answers = $correctAnswers;
        $attempt->incorrect_answers = $incorrectAnswers;
        $attempt->unanswered = $unanswered;
        $attempt->score = $score;
        
        // Calculate time taken if completed
        if ($attempt->completed_at) {
            $attempt->time_taken = $attempt->started_at->diffInSeconds($attempt->completed_at);
        }
        
        $attempt->saveQuietly();
    }

    public function getUserAttempts(int $userId, int $perPage = 15)
    {
        return $this->attemptRepository->getUserAttempts($userId, $perPage);
    }

    public function getAttemptDetails(int $attemptId)
    {
        return $this->attemptRepository->findById($attemptId);
    }

    public function getUserProgress(int $userId, int $quizId): array
    {
        $attempt = $this->attemptRepository->getInProgressAttempt($userId, $quizId);
        
        if (!$attempt) {
            return [
                'has_progress' => false,
            ];
        }
        
        $answers = $attempt->answers;
        $totalQuestions = $attempt->answers_data ? count($attempt->answers_data) : 0;
        $answeredCount = $answers->whereNotNull('option_id')->count();
        $flaggedCount = $answers->where('flagged', true)->count();
        
        return [
            'has_progress' => true,
            'attempt_id' => $attempt->id,
            'answered' => $answeredCount,
            'total' => $totalQuestions,
            'progress_percentage' => $totalQuestions > 0 ? round(($answeredCount / $totalQuestions) * 100) : 0,
            'flagged' => $flaggedCount,
            'score' => $attempt->score,
        ];
    }
}