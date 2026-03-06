<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;

class AnswerResource extends JsonResource
{
    public function toArray($request)
    {
        return [
            'id' => $this->id,
            'question' => new QuestionResource($this->whenLoaded('question')),
            'option' => new OptionResource($this->whenLoaded('option')),
            'is_correct' => $this->is_correct,
            'points_earned' => $this->points_earned,
            'time_spent' => $this->time_spent,
            'flagged' => $this->flagged,
            'created_at' => $this->created_at,
        ];
    }
}