<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;

class LeaderboardResource extends JsonResource
{
    public function toArray($request)
    {
        return [
            'user' => new UserResource($this->whenLoaded('user')),
            'total_points' => $this->total_points,
            'total_quizzes_attempted' => $this->total_quizzes_attempted,
            'total_quizzes_passed' => $this->total_quizzes_passed,
            'average_score' => $this->average_score,
            'rank' => $this->current_rank ?? $this->rank,
            'weekly_points' => $this->weekly_points,
            'monthly_points' => $this->monthly_points,
            'badges' => $this->badges,
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}