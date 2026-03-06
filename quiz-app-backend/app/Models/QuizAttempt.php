<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class QuizAttempt extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'quiz_id',
        'score',
        'total_points',
        'correct_answers',
        'incorrect_answers',
        'unanswered',
        'time_taken',
        'started_at',
        'completed_at',
        'status',
        'answers_data',
        'flags_data',
        'passed',
    ];

    protected $casts = [
        'answers_data' => 'array',
        'flags_data' => 'array',
        'started_at' => 'datetime',
        'completed_at' => 'datetime',
        'passed' => 'boolean',
        'score' => 'integer',
        'total_points' => 'integer',
        'correct_answers' => 'integer',
        'incorrect_answers' => 'integer',
        'unanswered' => 'integer',
        'time_taken' => 'integer',
    ];

    protected $appends = [
        'accuracy',
        'completion_time_formatted',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function quiz()
    {
        return $this->belongsTo(Quiz::class);
    }

    public function answers()
    {
        return $this->hasMany(Answer::class);
    }

    public function getAccuracyAttribute()
    {
        if ($this->total_points > 0) {
            return round(($this->score / $this->total_points) * 100, 2);
        }
        return 0;
    }

    public function getCompletionTimeFormattedAttribute()
    {
        if (!$this->time_taken) {
            return null;
        }
        
        $minutes = floor($this->time_taken / 60);
        $seconds = $this->time_taken % 60;
        
        return sprintf('%02d:%02d', $minutes, $seconds);
    }

    public function scopeCompleted($query)
    {
        return $query->where('status', 'completed');
    }

    public function scopeInProgress($query)
    {
        return $query->where('status', 'in_progress');
    }

    public function scopePassed($query)
    {
        return $query->where('passed', true);
    }

    public function scopeByUser($query, $userId)
    {
        return $query->where('user_id', $userId);
    }

    public function scopeByQuiz($query, $quizId)
    {
        return $query->where('quiz_id', $quizId);
    }
}