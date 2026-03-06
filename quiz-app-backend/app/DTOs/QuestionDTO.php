<?php

namespace App\DTOs;

use Illuminate\Http\Request;
use Illuminate\Support\Collection;

class QuestionDTO
{
    public function __construct(
        public readonly int $quizId,
        public readonly string $questionText,
        public readonly ?string $explanation,
        public readonly ?string $imageUrl,
        public readonly ?string $videoUrl,
        public readonly string $questionType,
        public readonly int $points,
        public readonly int $order,
        public readonly array $metadata,
        public readonly bool $isActive,
        public readonly Collection $options
    ) {}

    public static function fromRequest(Request $request): self
    {
        $options = collect($request->options)->map(function ($option) {
            return new OptionDTO(
                optionText: $option['option_text'],
                isCorrect: $option['is_correct'] ?? false,
                order: $option['order'] ?? 0,
                imageUrl: $option['image_url'] ?? null
            );
        });

        return new self(
            quizId: $request->quiz_id,
            questionText: $request->question_text,
            explanation: $request->explanation,
            imageUrl: $request->image_url,
            videoUrl: $request->video_url,
            questionType: $request->question_type,
            points: $request->points ?? 1,
            order: $request->order ?? 0,
            metadata: $request->metadata ?? [],
            isActive: $request->is_active ?? true,
            options: $options
        );
    }

    public function toArray(): array
    {
        return [
            'quiz_id' => $this->quizId,
            'question_text' => $this->questionText,
            'explanation' => $this->explanation,
            'image_url' => $this->imageUrl,
            'video_url' => $this->videoUrl,
            'question_type' => $this->questionType,
            'points' => $this->points,
            'order' => $this->order,
            'metadata' => $this->metadata,
            'is_active' => $this->isActive,
        ];
    }
}