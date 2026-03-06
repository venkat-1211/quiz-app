<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;

class QuizResource extends JsonResource
{
    public function toArray($request)
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'slug' => $this->slug,
            'description' => $this->description,
            'featured_image' => $this->featured_image,
            'category' => new CategoryResource($this->whenLoaded('category')),
            'difficulty' => $this->difficulty,
            'time_limit' => $this->time_limit,
            'passing_score' => $this->passing_score,
            'total_questions' => $this->total_questions,
            'question_count' => $this->question_count,
            'max_attempts' => $this->max_attempts,
            'is_published' => $this->is_published,
            'shuffle_questions' => $this->shuffle_questions,
            'shuffle_options' => $this->shuffle_options,
            'points_per_question' => $this->points_per_question,
            'negative_marking' => $this->negative_marking,
            'total_attempts' => $this->total_attempts_count,
            'published_at' => $this->published_at,
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
            'questions' => QuestionResource::collection($this->whenLoaded('questions')),
        ];
    }
}