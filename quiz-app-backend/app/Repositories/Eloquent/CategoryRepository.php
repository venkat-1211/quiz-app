<?php

namespace App\Repositories\Eloquent;

use App\Models\Category;
use App\Repositories\Interfaces\CategoryRepositoryInterface;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

class CategoryRepository implements CategoryRepositoryInterface
{
    public function findById(int $id): ?Category
    {
        return Cache::remember("category.{$id}", 3600, function () use ($id) {
            return Category::find($id);
        });
    }

    public function findBySlug(string $slug): ?Category
    {
        return Cache::remember("category.slug.{$slug}", 3600, function () use ($slug) {
            return Category::where('slug', $slug)->first();
        });
    }

    public function getAll(bool $activeOnly = false): Collection
    {
        $cacheKey = $activeOnly ? 'categories.active' : 'categories.all';
        
        return Cache::tags(['categories'])->remember($cacheKey, 3600, function () use ($activeOnly) {
            $query = Category::ordered();
            
            if ($activeOnly) {
                $query->active();
            }
            
            return $query->get();
        });
    }

    public function create(array $data): Category
    {
        DB::beginTransaction();
        try {
            $category = Category::create($data);
            DB::commit();
            
            Cache::tags(['categories'])->flush();
            
            return $category;
        } catch (\Exception $e) {
            DB::rollBack();
            throw $e;
        }
    }

    public function update(Category $category, array $data): Category
    {
        DB::beginTransaction();
        try {
            $category->update($data);
            DB::commit();
            
            Cache::tags(['categories'])->flush();
            Cache::forget("category.{$category->id}");
            Cache::forget("category.slug.{$category->slug}");
            
            return $category->fresh();
        } catch (\Exception $e) {
            DB::rollBack();
            throw $e;
        }
    }

    public function delete(Category $category): bool
    {
        DB::beginTransaction();
        try {
            $result = $category->delete();
            DB::commit();
            
            Cache::tags(['categories'])->flush();
            Cache::forget("category.{$category->id}");
            Cache::forget("category.slug.{$category->slug}");
            
            return $result;
        } catch (\Exception $e) {
            DB::rollBack();
            throw $e;
        }
    }

    public function getWithQuizCount(): Collection
    {
        return Cache::tags(['categories', 'stats'])->remember('categories.with.quiz.count', 3600, function () {
            return Category::withCount('quizzes')
                ->having('quizzes_count', '>', 0)
                ->orderBy('name')
                ->get();
        });
    }

    public function getActiveCategories(): Collection
    {
        return $this->getAll(true);
    }

    public function reorder(array $order): void
    {
        DB::beginTransaction();
        try {
            foreach ($order as $item) {
                Category::where('id', $item['id'])
                    ->update(['order' => $item['order']]);
            }
            
            DB::commit();
            
            Cache::tags(['categories'])->flush();
        } catch (\Exception $e) {
            DB::rollBack();
            throw $e;
        }
    }
}