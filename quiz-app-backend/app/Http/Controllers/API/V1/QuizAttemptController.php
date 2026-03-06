<?php

namespace App\Http\Controllers\API\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\QuizAttempt\StartAttemptRequest;
use App\Http\Requests\QuizAttempt\SubmitAnswerRequest;
use App\Http\Resources\QuizAttemptResource;
use App\Http\Resources\AnswerResource;
use App\Actions\Quiz\StartQuizAttemptAction;
use App\Actions\Quiz\SubmitQuizAnswerAction;
use App\Actions\Quiz\CompleteQuizAttemptAction;
use App\Services\QuizAttemptService;
use App\Traits\ApiResponseTrait;
use Illuminate\Http\Request;

class QuizAttemptController extends Controller
{
    use ApiResponseTrait;

    public function __construct(
        protected QuizAttemptService $attemptService,
        protected StartQuizAttemptAction $startAction,
        protected SubmitQuizAnswerAction $submitAction,
        protected CompleteQuizAttemptAction $completeAction
    ) {}

    public function start(StartAttemptRequest $request)
    {
        try {
            $attempt = $this->startAction->execute(
                $request->user()->id,
                $request->quiz_id
            );
            
            return $this->successResponse(
                new QuizAttemptResource($attempt),
                'Quiz attempt started successfully',
                201
            );
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 422);
        }
    }

    public function submitAnswer(SubmitAnswerRequest $request, int $attemptId)
    {
        try {
            $answer = $this->submitAction->execute(
                $attemptId,
                $request->question_id,
                $request->option_id,
                $request->time_spent
            );
            
            return $this->successResponse(
                new AnswerResource($answer),
                'Answer submitted successfully'
            );
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 422);
        }
    }

    public function flagQuestion(Request $request, int $attemptId, int $questionId)
    {
        try {
            $request->validate([
                'flagged' => 'required|boolean',
            ]);
            
            $this->attemptService->flagQuestion(
                $attemptId,
                $questionId,
                $request->flagged
            );
            
            return $this->successResponse(null, 'Question flag updated successfully');
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 422);
        }
    }

    public function complete(int $attemptId)
    {
        try {
            $attempt = $this->completeAction->execute($attemptId);
            
            return $this->successResponse(
                new QuizAttemptResource($attempt),
                'Quiz completed successfully'
            );
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 422);
        }
    }

    public function show(int $attemptId)
    {
        try {
            $attempt = $this->attemptService->getAttemptDetails($attemptId);
            
            if (!$attempt) {
                return $this->errorResponse('Attempt not found', 404);
            }
            
            // Check if user owns this attempt
            if ($attempt->user_id !== auth()->id() && !auth()->user()->hasRole('admin')) {
                return $this->errorResponse('Unauthorized', 403);
            }
            
            return $this->successResponse(
                new QuizAttemptResource($attempt->load(['answers.question.options', 'answers.option'])),
                'Attempt details retrieved successfully'
            );
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    public function myAttempts(Request $request)
    {
        $perPage = $request->get('per_page', 15);
        $attempts = $this->attemptService->getUserAttempts(auth()->id(), $perPage);
        
        return $this->paginatedResponse(
            QuizAttemptResource::collection($attempts),
            'Your attempts retrieved successfully'
        );
    }

    public function progress(int $quizId)
    {
        try {
            $progress = $this->attemptService->getUserProgress(auth()->id(), $quizId);
            
            return $this->successResponse($progress, 'Progress retrieved successfully');
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }
}