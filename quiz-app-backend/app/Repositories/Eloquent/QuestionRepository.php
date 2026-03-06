<?php

namespace App\Repositories\Eloquent;

use App\Models\Question;
use App\Models\Quiz;
use App\Repositories\Interfaces\QuestionRepositoryInterface;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

class QuestionRepository implements QuestionRepositoryInterface
{
    public function findById(int $id): ?Question
    {
        return Cache::remember("question.{$id}", 3600, function () use ($id) {
            return Question::with(['options'])->find($id);
        });
    }

    public function getByQuizId(int $quizId): Collection
    {
        return Cache::tags(["quiz.{$quizId}.questions"])->remember("quiz.{$quizId}.questions.all", 3600, function () use ($quizId) {
            return Question::where('quiz_id', $quizId)
                ->with(['options'])
                ->orderBy('order')
                ->get();
        });
    }

    public function create(array $data): Question
    {
        DB::beginTransaction();
        try {
            $question = Question::create($data);
            
            if (isset($data['options'])) {
                foreach ($data['options'] as $option) {
                    $question->options()->create($option);
                }
            }
            
            DB::commit();
            
            // Clear caches
            Cache::tags(["quiz.{$question->quiz_id}.questions"])->flush();
            Cache::forget("quiz.{$question->quiz_id}");
            
            // Update quiz total questions count
            app(QuizRepositoryInterface::class)->updateTotalQuestions($question->quiz);
            
            return $question->load('options');
        } catch (\Exception $e) {
            DB::rollBack();
            throw $e;
        }
    }

    public function update(Question $question, array $data): Question
    {
        DB::beginTransaction();
        try {
            $question->update($data);
            
            if (isset($data['options'])) {
                // Delete existing options
                $question->options()->delete();
                
                // Create new options
                foreach ($data['options'] as $option) {
                    $question->options()->create($option);
                }
            }
            
            DB::commit();
            
            // Clear caches
            Cache::tags(["quiz.{$question->quiz_id}.questions"])->flush();
            Cache::forget("question.{$question->id}");
            Cache::forget("quiz.{$question->quiz_id}");
            
            return $question->fresh('options');
        } catch (\Exception $e) {
            DB::rollBack();
            throw $e;
        }
    }

    public function delete(Question $question): bool
    {
        DB::beginTransaction();
        try {
            $quizId = $question->quiz_id;
            $result = $question->delete();
            
            DB::commit();
            
            // Clear caches
            Cache::tags(["quiz.{$quizId}.questions"])->flush();
            Cache::forget("quiz.{$quizId}");
            
            // Update quiz total questions count
            app(QuizRepositoryInterface::class)->updateTotalQuestions($question->quiz);
            
            return $result;
        } catch (\Exception $e) {
            DB::rollBack();
            throw $e;
        }
    }

    public function bulkCreate(int $quizId, array $questions): Collection
    {
        DB::beginTransaction();
        try {
            $createdQuestions = collect();
            
            foreach ($questions as $index => $questionData) {
                $questionData['quiz_id'] = $quizId;
                $questionData['order'] = $index + 1;
                
                $question = Question::create($questionData);
                
                if (isset($questionData['options'])) {
                    foreach ($questionData['options'] as $optionData) {
                        $question->options()->create($optionData);
                    }
                }
                
                $createdQuestions->push($question);
            }
            
            DB::commit();
            
            // Clear caches
            Cache::tags(["quiz.{$quizId}.questions"])->flush();
            Cache::forget("quiz.{$quizId}");
            
            // Update quiz total questions count
            app(QuizRepositoryInterface::class)->updateTotalQuestions(Quiz::find($quizId));
            
            return $createdQuestions;
        } catch (\Exception $e) {
            DB::rollBack();
            throw $e;
        }
    }

    public function getQuestionsWithOptions(int $quizId): Collection
    {
        return Cache::tags(["quiz.{$quizId}.questions"])->remember("quiz.{$quizId}.questions.with.options", 3600, function () use ($quizId) {
            return Question::where('quiz_id', $quizId)
                ->with(['options' => function ($query) {
                    $query->orderBy('order');
                }])
                ->orderBy('order')
                ->get();
        });
    }

    public function reorderQuestions(int $quizId, array $order): void
    {
        DB::beginTransaction();
        try {
            foreach ($order as $item) {
                Question::where('id', $item['id'])
                    ->where('quiz_id', $quizId)
                    ->update(['order' => $item['order']]);
            }
            
            DB::commit();
            
            // Clear caches
            Cache::tags(["quiz.{$quizId}.questions"])->flush();
        } catch (\Exception $e) {
            DB::rollBack();
            throw $e;
        }
    }

    public function getRandomQuestions(int $quizId, int $count): Collection
    {
        return Question::where('quiz_id', $quizId)
            ->with('options')
            ->inRandomOrder()
            ->limit($count)
            ->get();
    }

    public function duplicate(int $questionId, int $newQuizId): Question
    {
        DB::beginTransaction();
        try {
            $originalQuestion = Question::with('options')->findOrFail($questionId);
            
            $newQuestion = $originalQuestion->replicate();
            $newQuestion->quiz_id = $newQuizId;
            $newQuestion->save();
            
            foreach ($originalQuestion->options as $option) {
                $newOption = $option->replicate();
                $newOption->question_id = $newQuestion->id;
                $newOption->save();
            }
            
            DB::commit();
            
            // Clear caches
            Cache::tags(["quiz.{$newQuizId}.questions"])->flush();
            
            return $newQuestion->load('options');
        } catch (\Exception $e) {
            DB::rollBack();
            throw $e;
        }
    }
}