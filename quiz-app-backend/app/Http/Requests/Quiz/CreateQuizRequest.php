<?php

namespace App\Http\Requests\Quiz;

use Illuminate\Foundation\Http\FormRequest;

class CreateQuizRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->hasRole('admin');
    }

    public function rules(): array
    {
        return [
            'title' => 'required|string|max:255',
            'description' => 'required|string',
            'category_id' => 'required|exists:categories,id',
            'difficulty' => 'required|in:beginner,intermediate,advanced,expert',
            'time_limit' => 'required|integer|min:1',
            'passing_score' => 'required|integer|min:1|max:100',
            'max_attempts' => 'integer|min:0',
            'shuffle_questions' => 'boolean',
            'shuffle_options' => 'boolean',
            'points_per_question' => 'integer|min:1',
            'negative_marking' => 'integer|min:0',
            'featured_image' => 'nullable|image|max:2048',
        ];
    }
}