<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;

class OptionResource extends JsonResource
{
    public function toArray($request)
    {
        return [
            'id' => $this->id,
            'question_id' => $this->question_id,
            'option_text' => $this->option_text,
            'image_url' => $this->image_url,
            'order' => $this->order,
            'is_correct' => $this->when($request->user()?->hasRole('admin'), $this->is_correct),
        ];
    }
}