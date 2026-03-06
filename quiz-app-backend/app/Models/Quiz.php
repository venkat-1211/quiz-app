<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Quiz extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'title',
        'slug',
        'description',
        'featured_image',
        'category_id',
        'difficulty',
        'time_limit',
        'passing_score',
        'total_questions',
        'max_attempts',
        'is_published',
        'shuffle_questions',
        'shuffle_options',
        'points_per_question',
        'negative_marking',
        'published_at',
    ];

    protected $casts = [
        'is_published' => 'boolean',
        'shuffle_questions' => 'boolean',
        'shuffle_options' => 'boolean',
        'time_limit' => 'integer',
        'passing_score' => 'integer',
        'total_questions' => 'integer',
        'max_attempts' => 'integer',
        'points_per_question' => 'integer',
        'negative_marking' => 'integer',
        'published_at' => 'datetime',
    ];

    protected $appends = [
        'question_count',
        'total_attempts_count',
    ];

    public function category()
    {
        return $this->belongsTo(Category::class);
    }

    public function questions()
    {
        return $this->hasMany(Question::class);
    }

    public function attempts()
    {
        return $this->hasMany(QuizAttempt::class);
    }

    public function getQuestionCountAttribute()
    {
        return $this->questions()->count();
    }

    public function getTotalAttemptsCountAttribute()
    {
        return $this->attempts()->count();
    }

    public function scopePublished($query)
    {
        return $query->where('is_published', true)
                     ->whereNotNull('published_at');
    }

    public function scopeByDifficulty($query, $difficulty)
    {
        return $query->where('difficulty', $difficulty);
    }

    public function scopeByCategory($query, $categoryId)
    {
        return $query->where('category_id', $categoryId);
    }

    public function scopeSearch($query, $searchTerm)
    {
        return $query->where('title', 'LIKE', "%{$searchTerm}%")
                     ->orWhere('description', 'LIKE', "%{$searchTerm}%");
    }
}