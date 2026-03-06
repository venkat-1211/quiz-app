<?php

namespace App\Http\Controllers\API\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Quiz\CreateQuizRequest;
use App\Http\Requests\Quiz\UpdateQuizRequest;
use App\Http\Resources\QuizResource;
use App\Services\QuizService;
use App\DTOs\QuizDTO;
use App\Traits\ApiResponseTrait;
use Illuminate\Http\Request;

class QuizController extends Controller
{
    use ApiResponseTrait;

    public function __construct(
        protected QuizService $quizService
    ) {}

    public function index(Request $request)
    {
        $filters = $request->only(['category', 'difficulty', 'search', 'status']);
        $perPage = $request->get('per_page', 15);
        
        $quizzes = $this->quizService->getAllQuizzes($filters, $perPage);
        
        return $this->paginatedResponse(
            QuizResource::collection($quizzes),
            'Quizzes retrieved successfully'
        );
    }

    public function published(Request $request)
    {
        $filters = $request->only(['category', 'difficulty', 'search']);
        $perPage = $request->get('per_page', 15);
        
        $quizzes = $this->quizService->getPublishedQuizzes($filters, $perPage);
        
        return $this->paginatedResponse(
            QuizResource::collection($quizzes),
            'Published quizzes retrieved successfully'
        );
    }

    public function show(int $id)
    {
        try {
            $quiz = $this->quizService->getQuizWithQuestions($id);
            
            if (!$quiz) {
                return $this->errorResponse('Quiz not found', 404);
            }
            
            return $this->successResponse(
                new QuizResource($quiz),
                'Quiz retrieved successfully'
            );
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    public function showBySlug(string $slug)
    {
        try {
            $quiz = $this->quizService->getQuizBySlug($slug);
            
            if (!$quiz) {
                return $this->errorResponse('Quiz not found', 404);
            }
            
            return $this->successResponse(
                new QuizResource($quiz->load('questions.options')),
                'Quiz retrieved successfully'
            );
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    public function store(CreateQuizRequest $request)
    {
        try {
            $quizDTO = QuizDTO::fromRequest($request);
            $quiz = $this->quizService->createQuiz($quizDTO);
            
            return $this->successResponse(
                new QuizResource($quiz),
                'Quiz created successfully',
                201
            );
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    public function update(UpdateQuizRequest $request, int $id)
    {
        try {
            $quizDTO = QuizDTO::fromRequest($request);
            $quiz = $this->quizService->updateQuiz($id, $quizDTO);
            
            return $this->successResponse(
                new QuizResource($quiz),
                'Quiz updated successfully'
            );
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    public function destroy(int $id)
    {
        try {
            $this->quizService->deleteQuiz($id);
            
            return $this->successResponse(null, 'Quiz deleted successfully');
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    public function publish(int $id)
    {
        try {
            $quiz = $this->quizService->publishQuiz($id);
            
            return $this->successResponse(
                new QuizResource($quiz),
                'Quiz published successfully'
            );
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    public function unpublish(int $id)
    {
        try {
            $quiz = $this->quizService->unpublishQuiz($id);
            
            return $this->successResponse(
                new QuizResource($quiz),
                'Quiz unpublished successfully'
            );
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    public function popular(Request $request)
    {
        $limit = $request->get('limit', 10);
        $quizzes = $this->quizService->getPopularQuizzes($limit);
        
        return $this->successResponse(
            QuizResource::collection($quizzes),
            'Popular quizzes retrieved successfully'
        );
    }

    public function byCategory(int $categoryId, Request $request)
    {
        $perPage = $request->get('per_page', 15);
        $quizzes = $this->quizService->getQuizzesByCategory($categoryId, $perPage);
        
        return $this->paginatedResponse(
            QuizResource::collection($quizzes),
            'Quizzes by category retrieved successfully'
        );
    }

    public function search(Request $request)
    {
        $request->validate([
            'q' => 'required|string|min:2',
        ]);
        
        $perPage = $request->get('per_page', 15);
        $quizzes = $this->quizService->searchQuizzes($request->q, $perPage);
        
        return $this->paginatedResponse(
            QuizResource::collection($quizzes),
            'Search results retrieved successfully'
        );
    }
}