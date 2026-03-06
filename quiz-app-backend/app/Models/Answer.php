<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Answer extends Model
{
    use HasFactory;

    protected $fillable = [
        'quiz_attempt_id',
        'question_id',
        'option_id',
        'is_correct',
        'points_earned',
        'time_spent',
        'flagged',
    ];

    protected $casts = [
        'is_correct' => 'boolean',
        'flagged' => 'boolean',
        'points_earned' => 'integer',
        'time_spent' => 'integer',
    ];

    public function quizAttempt()
    {
        return $this->belongsTo(QuizAttempt::class);
    }

    public function question()
    {
        return $this->belongsTo(Question::class);
    }

    public function option()
    {
        return $this->belongsTo(Option::class);
    }

    public function scopeCorrect($query)
    {
        return $query->where('is_correct', true);
    }

    public function scopeIncorrect($query)
    {
        return $query->where('is_correct', false)
                     ->whereNotNull('option_id');
    }

    public function scopeUnanswered($query)
    {
        return $query->whereNull('option_id');
    }

    public function scopeFlagged($query)
    {
        return $query->where('flagged', true);
    }
}