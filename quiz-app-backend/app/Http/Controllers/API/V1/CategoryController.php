<?php

namespace App\Http\Controllers\API\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Category\CreateCategoryRequest;
use App\Http\Resources\CategoryResource;
use App\Services\CategoryService;
use App\DTOs\CategoryDTO;
use App\Traits\ApiResponseTrait;
use Illuminate\Http\Request;

class CategoryController extends Controller
{
    use ApiResponseTrait;

    public function __construct(
        protected CategoryService $categoryService
    ) {}

    public function index(Request $request)
    {
        $activeOnly = $request->get('active_only', false);
        $categories = $this->categoryService->getAllCategories($activeOnly);
        
        return $this->successResponse(
            CategoryResource::collection($categories),
            'Categories retrieved successfully'
        );
    }

    public function show(int $id)
    {
        try {
            $category = $this->categoryService->getCategoryById($id);
            
            if (!$category) {
                return $this->errorResponse('Category not found', 404);
            }
            
            return $this->successResponse(
                new CategoryResource($category),
                'Category retrieved successfully'
            );
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    public function showBySlug(string $slug)
    {
        try {
            $category = $this->categoryService->getCategoryBySlug($slug);
            
            if (!$category) {
                return $this->errorResponse('Category not found', 404);
            }
            
            return $this->successResponse(
                new CategoryResource($category),
                'Category retrieved successfully'
            );
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    public function store(CreateCategoryRequest $request)
    {
        try {
            $categoryDTO = CategoryDTO::fromRequest($request);
            $category = $this->categoryService->createCategory($categoryDTO);
            
            return $this->successResponse(
                new CategoryResource($category),
                'Category created successfully',
                201
            );
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    public function update(CreateCategoryRequest $request, int $id)
    {
        try {
            $categoryDTO = CategoryDTO::fromRequest($request);
            $category = $this->categoryService->updateCategory($id, $categoryDTO);
            
            return $this->successResponse(
                new CategoryResource($category),
                'Category updated successfully'
            );
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    public function destroy(int $id)
    {
        try {
            $this->categoryService->deleteCategory($id);
            
            return $this->successResponse(null, 'Category deleted successfully');
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    public function withQuizCount()
    {
        $categories = $this->categoryService->getCategoriesWithQuizCount();
        
        return $this->successResponse(
            CategoryResource::collection($categories),
            'Categories with quiz count retrieved successfully'
        );
    }

    public function reorder(Request $request)
    {
        try {
            $request->validate([
                'order' => 'required|array',
                'order.*.id' => 'required|exists:categories,id',
                'order.*.order' => 'required|integer|min:0',
            ]);
            
            $this->categoryService->reorderCategories($request->order);
            
            return $this->successResponse(null, 'Categories reordered successfully');
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }
}