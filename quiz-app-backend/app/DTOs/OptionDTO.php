<?php

namespace App\DTOs;

class OptionDTO
{
    public function __construct(
        public readonly string $optionText,
        public readonly bool $isCorrect,
        public readonly int $order,
        public readonly ?string $imageUrl
    ) {}

    public function toArray(): array
    {
        return [
            'option_text' => $this->optionText,
            'is_correct' => $this->isCorrect,
            'order' => $this->order,
            'image_url' => $this->imageUrl,
        ];
    }
}