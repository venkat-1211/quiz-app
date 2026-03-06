<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Leaderboard extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'total_points',
        'total_quizzes_attempted',
        'total_quizzes_passed',
        'average_score',
        'rank',
        'weekly_points',
        'monthly_points',
        'badges',
    ];

    protected $casts = [
        'badges' => 'array',
        'total_points' => 'integer',
        'total_quizzes_attempted' => 'integer',
        'total_quizzes_passed' => 'integer',
        'average_score' => 'integer',
        'rank' => 'integer',
        'weekly_points' => 'integer',
        'monthly_points' => 'integer',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function scopeTopRanked($query, $limit = 10)
    {
        return $query->orderBy('rank')
                     ->with('user')
                     ->limit($limit);
    }

    public function scopeWeekly($query)
    {
        return $query->orderBy('weekly_points', 'desc');
    }

    public function scopeMonthly($query)
    {
        return $query->orderBy('monthly_points', 'desc');
    }

    public function updateRank()
    {
        $this->rank = Leaderboard::where('total_points', '>', $this->total_points)->count() + 1;
        $this->save();
    }
}