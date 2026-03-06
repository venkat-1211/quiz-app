<?php

namespace App\DTOs;

use App\Models\Quiz;
use Illuminate\Http\Request;

class QuizDTO
{
    public function __construct(
        public readonly string $title,
        public readonly string $slug,
        public readonly string $description,
        public readonly ?string $featuredImage,
        public readonly int $categoryId,
        public readonly string $difficulty,
        public readonly int $timeLimit,
        public readonly int $passingScore,
        public readonly int $maxAttempts,
        public readonly bool $isPublished,
        public readonly bool $shuffleQuestions,
        public readonly bool $shuffleOptions,
        public readonly int $pointsPerQuestion,
        public readonly int $negativeMarking,
        public readonly ?string $publishedAt
    ) {}

    public static function fromRequest(Request $request): self
    {
        return new self(
            title: $request->title,
            slug: $request->slug ?? str($request->title)->slug(),
            description: $request->description,
            featuredImage: $request->featured_image,
            categoryId: $request->category_id,
            difficulty: $request->difficulty,
            timeLimit: $request->time_limit,
            passingScore: $request->passing_score,
            maxAttempts: $request->max_attempts ?? 0,
            isPublished: $request->is_published ?? false,
            shuffleQuestions: $request->shuffle_questions ?? true,
            shuffleOptions: $request->shuffle_options ?? true,
            pointsPerQuestion: $request->points_per_question ?? 1,
            negativeMarking: $request->negative_marking ?? 0,
            publishedAt: $request->published_at
        );
    }

    public static function fromModel(Quiz $quiz): self
    {
        return new self(
            title: $quiz->title,
            slug: $quiz->slug,
            description: $quiz->description,
            featuredImage: $quiz->featured_image,
            categoryId: $quiz->category_id,
            difficulty: $quiz->difficulty,
            timeLimit: $quiz->time_limit,
            passingScore: $quiz->passing_score,
            maxAttempts: $quiz->max_attempts,
            isPublished: $quiz->is_published,
            shuffleQuestions: $quiz->shuffle_questions,
            shuffleOptions: $quiz->shuffle_options,
            pointsPerQuestion: $quiz->points_per_question,
            negativeMarking: $quiz->negative_marking,
            publishedAt: $quiz->published_at?->toDateTimeString()
        );
    }

    public function toArray(): array
    {
        return [
            'title' => $this->title,
            'slug' => $this->slug,
            'description' => $this->description,
            'featured_image' => $this->featuredImage,
            'category_id' => $this->categoryId,
            'difficulty' => $this->difficulty,
            'time_limit' => $this->timeLimit,
            'passing_score' => $this->passingScore,
            'max_attempts' => $this->maxAttempts,
            'is_published' => $this->isPublished,
            'shuffle_questions' => $this->shuffleQuestions,
            'shuffle_options' => $this->shuffleOptions,
            'points_per_question' => $this->pointsPerQuestion,
            'negative_marking' => $this->negativeMarking,
            'published_at' => $this->publishedAt,
        ];
    }
}