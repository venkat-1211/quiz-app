<?php

namespace App\Http\Controllers\API\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Question\CreateQuestionRequest;
use App\Http\Requests\Question\BulkUploadRequest;
use App\Http\Resources\QuestionResource;
use App\Services\QuestionService;
use App\DTOs\QuestionDTO;
use App\Traits\ApiResponseTrait;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class QuestionController extends Controller
{
    use ApiResponseTrait;

    public function __construct(
        protected QuestionService $questionService
    ) {}

    public function index(Request $request, int $quizId)
    {
        $questions = $this->questionService->getQuestionsByQuizId($quizId);
        
        return $this->successResponse(
            QuestionResource::collection($questions),
            'Questions retrieved successfully'
        );
    }

    public function show(int $id)
    {
        try {
            $question = $this->questionService->getQuestionById($id);
            
            if (!$question) {
                return $this->errorResponse('Question not found', 404);
            }
            
            return $this->successResponse(
                new QuestionResource($question->load('options')),
                'Question retrieved successfully'
            );
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    public function store(CreateQuestionRequest $request)
    {
        try {
            $questionDTO = QuestionDTO::fromRequest($request);
            $question = $this->questionService->createQuestion($questionDTO);
            
            return $this->successResponse(
                new QuestionResource($question->load('options')),
                'Question created successfully',
                201
            );
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    public function update(CreateQuestionRequest $request, int $id)
    {
        try {
            $questionDTO = QuestionDTO::fromRequest($request);
            $question = $this->questionService->updateQuestion($id, $questionDTO);
            
            return $this->successResponse(
                new QuestionResource($question->load('options')),
                'Question updated successfully'
            );
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    public function destroy(int $id)
    {
        try {
            $this->questionService->deleteQuestion($id);
            
            return $this->successResponse(null, 'Question deleted successfully');
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    public function bulkUpload(BulkUploadRequest $request)
    {
        try {
            // Process CSV file
            $file = $request->file('file');
            $path = $file->getRealPath();
            $data = array_map('str_getcsv', file($path));
            
            // Remove header row
            $headers = array_shift($data);
            
            $questions = [];
            foreach ($data as $row) {
                $questions[] = [
                    'question_text' => $row[0],
                    'question_type' => $row[1],
                    'points' => $row[2],
                    'explanation' => $row[3] ?? null,
                    'options' => array_slice($row, 4),
                ];
            }
            
            $createdQuestions = $this->questionService->bulkCreateQuestions(
                $request->quiz_id,
                $questions
            );
            
            return $this->successResponse(
                QuestionResource::collection($createdQuestions),
                'Questions uploaded successfully',
                201
            );
        } catch (\Exception $e) {
            return $this->errorResponse('Failed to upload questions: ' . $e->getMessage(), 500);
        }
    }

    public function reorder(Request $request, int $quizId)
    {
        try {
            $request->validate([
                'order' => 'required|array',
                'order.*.id' => 'required|exists:questions,id',
                'order.*.order' => 'required|integer|min:1',
            ]);
            
            $this->questionService->reorderQuestions($quizId, $request->order);
            
            return $this->successResponse(null, 'Questions reordered successfully');
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    public function duplicate(int $id, Request $request)
    {
        try {
            $request->validate([
                'quiz_id' => 'required|exists:quizzes,id',
            ]);
            
            $question = $this->questionService->duplicateQuestion($id, $request->quiz_id);
            
            return $this->successResponse(
                new QuestionResource($question->load('options')),
                'Question duplicated successfully'
            );
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }
}