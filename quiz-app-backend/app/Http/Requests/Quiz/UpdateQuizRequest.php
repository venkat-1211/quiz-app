<?php

namespace App\Http\Requests\Quiz;

use Illuminate\Foundation\Http\FormRequest;

class UpdateQuizRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->hasRole('admin');
    }

    public function rules(): array
    {
        return [
            'title' => 'sometimes|string|max:255',
            'description' => 'sometimes|string',
            'category_id' => 'sometimes|exists:categories,id',
            'difficulty' => 'sometimes|in:beginner,intermediate,advanced,expert',
            'time_limit' => 'sometimes|integer|min:1',
            'passing_score' => 'sometimes|integer|min:1|max:100',
            'max_attempts' => 'sometimes|integer|min:0',
            'shuffle_questions' => 'sometimes|boolean',
            'shuffle_options' => 'sometimes|boolean',
            'points_per_question' => 'sometimes|integer|min:1',
            'negative_marking' => 'sometimes|integer|min:0',
            'is_published' => 'sometimes|boolean',
            'featured_image' => 'nullable|image|max:2048',
        ];
    }
}