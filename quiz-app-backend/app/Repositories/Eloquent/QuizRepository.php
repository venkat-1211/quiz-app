<?php

namespace App\Repositories\Eloquent;

use App\Models\Quiz;
use App\Repositories\Interfaces\QuizRepositoryInterface;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

class QuizRepository implements QuizRepositoryInterface
{
    public function findById(int $id): ?Quiz
    {
        return Cache::remember("quiz.{$id}", 3600, function () use ($id) {
            return Quiz::with(['category', 'questions'])->find($id);
        });
    }

    public function findBySlug(string $slug): ?Quiz
    {
        return Cache::remember("quiz.slug.{$slug}", 3600, function () use ($slug) {
            return Quiz::with(['category', 'questions'])
                ->where('slug', $slug)
                ->first();
        });
    }

    public function getAll(array $filters = [], int $perPage = 15): LengthAwarePaginator
    {
        $query = Quiz::with(['category']);
        
        if (isset($filters['category'])) {
            $query->where('category_id', $filters['category']);
        }
        
        if (isset($filters['difficulty'])) {
            $query->where('difficulty', $filters['difficulty']);
        }
        
        if (isset($filters['search'])) {
            $query->where(function ($q) use ($filters) {
                $q->where('title', 'like', "%{$filters['search']}%")
                  ->orWhere('description', 'like', "%{$filters['search']}%");
            });
        }
        
        if (isset($filters['status'])) {
            $query->where('is_published', $filters['status'] === 'published');
        }
        
        return $query->orderBy('created_at', 'desc')
            ->paginate($perPage);
    }

    public function create(array $data): Quiz
    {
        DB::beginTransaction();
        try {
            $quiz = Quiz::create($data);
            DB::commit();
            
            Cache::tags(['quizzes'])->flush();
            
            return $quiz;
        } catch (\Exception $e) {
            DB::rollBack();
            throw $e;
        }
    }

    public function update(Quiz $quiz, array $data): Quiz
    {
        DB::beginTransaction();
        try {
            $quiz->update($data);
            DB::commit();
            
            Cache::tags(['quizzes'])->flush();
            Cache::forget("quiz.{$quiz->id}");
            Cache::forget("quiz.slug.{$quiz->slug}");
            
            return $quiz->fresh();
        } catch (\Exception $e) {
            DB::rollBack();
            throw $e;
        }
    }

    public function delete(Quiz $quiz): bool
    {
        DB::beginTransaction();
        try {
            $result = $quiz->delete();
            DB::commit();
            
            Cache::tags(['quizzes'])->flush();
            Cache::forget("quiz.{$quiz->id}");
            Cache::forget("quiz.slug.{$quiz->slug}");
            
            return $result;
        } catch (\Exception $e) {
            DB::rollBack();
            throw $e;
        }
    }

    public function getPublishedQuizzes(array $filters = [], int $perPage = 15): LengthAwarePaginator
    {
        $cacheKey = 'published_quizzes.' . md5(json_encode($filters) . $perPage . request('page', 1));
        
        return Cache::tags(['quizzes', 'published'])->remember($cacheKey, 3600, function () use ($filters, $perPage) {
            $query = Quiz::with(['category'])
                ->published();
            
            if (isset($filters['category'])) {
                $query->where('category_id', $filters['category']);
            }
            
            if (isset($filters['difficulty'])) {
                $query->where('difficulty', $filters['difficulty']);
            }
            
            if (isset($filters['search'])) {
                $query->where(function ($q) use ($filters) {
                    $q->where('title', 'like', "%{$filters['search']}%")
                      ->orWhere('description', 'like', "%{$filters['search']}%");
                });
            }
            
            return $query->orderBy('published_at', 'desc')
                ->paginate($perPage);
        });
    }

    public function getQuizzesByCategory(int $categoryId, int $perPage = 15): LengthAwarePaginator
    {
        return Cache::tags(['quizzes', "category.{$categoryId}"])
            ->remember("category.{$categoryId}.quizzes.page." . request('page', 1), 3600, function () use ($categoryId, $perPage) {
                return Quiz::with(['category'])
                    ->published()
                    ->where('category_id', $categoryId)
                    ->paginate($perPage);
            });
    }

    public function getQuizzesByDifficulty(string $difficulty, int $perPage = 15): LengthAwarePaginator
    {
        return Cache::tags(['quizzes', "difficulty.{$difficulty}"])
            ->remember("difficulty.{$difficulty}.quizzes.page." . request('page', 1), 3600, function () use ($difficulty, $perPage) {
                return Quiz::with(['category'])
                    ->published()
                    ->where('difficulty', $difficulty)
                    ->paginate($perPage);
            });
    }

    public function searchQuizzes(string $searchTerm, int $perPage = 15): LengthAwarePaginator
    {
        return Quiz::with(['category'])
            ->published()
            ->where(function ($query) use ($searchTerm) {
                $query->where('title', 'LIKE', "%{$searchTerm}%")
                    ->orWhere('description', 'LIKE', "%{$searchTerm}%");
            })
            ->paginate($perPage);
    }

    public function getPopularQuizzes(int $limit = 10): Collection
    {
        return Cache::tags(['quizzes', 'popular'])->remember('popular.quizzes.' . $limit, 3600, function () use ($limit) {
            return Quiz::with(['category'])
                ->published()
                ->withCount('attempts')
                ->orderBy('attempts_count', 'desc')
                ->limit($limit)
                ->get();
        });
    }

    public function updateTotalQuestions(Quiz $quiz): void
    {
        $quiz->total_questions = $quiz->questions()->count();
        $quiz->saveQuietly();
        
        Cache::forget("quiz.{$quiz->id}");
        Cache::forget("quiz.slug.{$quiz->slug}");
    }
}