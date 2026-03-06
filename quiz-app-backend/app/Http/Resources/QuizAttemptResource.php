<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;

class QuizAttemptResource extends JsonResource
{
    public function toArray($request)
    {
        return [
            'id' => $this->id,
            'user' => new UserResource($this->whenLoaded('user')),
            'quiz' => new QuizResource($this->whenLoaded('quiz')),
            'score' => $this->score,
            'total_points' => $this->total_points,
            'correct_answers' => $this->correct_answers,
            'incorrect_answers' => $this->incorrect_answers,
            'unanswered' => $this->unanswered,
            'accuracy' => $this->accuracy,
            'time_taken' => $this->time_taken,
            'time_taken_formatted' => $this->completion_time_formatted,
            'started_at' => $this->started_at,
            'completed_at' => $this->completed_at,
            'status' => $this->status,
            'passed' => $this->passed,
            'answers' => AnswerResource::collection($this->whenLoaded('answers')),
        ];
    }
}