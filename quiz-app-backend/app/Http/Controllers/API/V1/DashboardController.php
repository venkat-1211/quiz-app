<?php

namespace App\Http\Controllers\API\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\QuizResource;
use App\Http\Resources\QuizAttemptResource;
use App\Services\QuizService;
use App\Services\QuizAttemptService;
use App\Services\LeaderboardService;
use App\Traits\ApiResponseTrait;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    use ApiResponseTrait;

    public function __construct(
        protected QuizService $quizService,
        protected QuizAttemptService $attemptService,
        protected LeaderboardService $leaderboardService
    ) {}

    public function userDashboard(Request $request)
    {
        $user = $request->user();
        
        // Get available quizzes
        $availableQuizzes = $this->quizService->getPublishedQuizzes([], 5);
        
        // Get recent attempts
        $recentAttempts = $this->attemptService->getUserAttempts($user->id, 5);
        
        // Get user statistics
        $stats = $this->leaderboardService->getUserStatistics($user->id);
        
        // Get leaderboard preview
        $leaderboard = $this->leaderboardService->getGlobalLeaderboard(5);
        
        // Get achievements
        $achievements = $this->leaderboardService->getUserAchievements($user->id);
        
        return $this->successResponse([
            'available_quizzes' => QuizResource::collection($availableQuizzes),
            'recent_attempts' => QuizAttemptResource::collection($recentAttempts),
            'statistics' => $stats,
            'leaderboard_preview' => LeaderboardResource::collection($leaderboard),
            'achievements' => AchievementResource::collection($achievements),
        ], 'Dashboard data retrieved successfully');
    }

    public function adminDashboard(Request $request)
    {
        // Total users
        $totalUsers = DB::table('users')->count();
        $newUsersToday = DB::table('users')
            ->whereDate('created_at', today())
            ->count();
        
        // Total quizzes
        $totalQuizzes = DB::table('quizzes')->count();
        $publishedQuizzes = DB::table('quizzes')
            ->where('is_published', true)
            ->count();
        
        // Quiz attempts
        $totalAttempts = DB::table('quiz_attempts')->count();
        $completedAttempts = DB::table('quiz_attempts')
            ->where('status', 'completed')
            ->count();
        $attemptsToday = DB::table('quiz_attempts')
            ->whereDate('created_at', today())
            ->count();
        
        // Performance statistics
        $averageScore = DB::table('quiz_attempts')
            ->where('status', 'completed')
            ->avg('score') ?? 0;
        
        $passRate = DB::table('quiz_attempts')
            ->where('status', 'completed')
            ->where('passed', true)
            ->count() / max(DB::table('quiz_attempts')->where('status', 'completed')->count(), 1) * 100;
        
        // Popular quizzes
        $popularQuizzes = DB::table('quizzes')
            ->select('quizzes.*', DB::raw('COUNT(quiz_attempts.id) as attempts_count'))
            ->leftJoin('quiz_attempts', 'quizzes.id', '=', 'quiz_attempts.quiz_id')
            ->groupBy('quizzes.id')
            ->orderBy('attempts_count', 'desc')
            ->limit(5)
            ->get();
        
        // Recent activities
        $recentActivities = DB::table('quiz_attempts')
            ->select(
                'quiz_attempts.*',
                'users.name as user_name',
                'users.avatar as user_avatar',
                'quizzes.title as quiz_title'
            )
            ->join('users', 'quiz_attempts.user_id', '=', 'users.id')
            ->join('quizzes', 'quiz_attempts.quiz_id', '=', 'quizzes.id')
            ->where('quiz_attempts.status', 'completed')
            ->orderBy('quiz_attempts.completed_at', 'desc')
            ->limit(10)
            ->get();
        
        return $this->successResponse([
            'users' => [
                'total' => $totalUsers,
                'new_today' => $newUsersToday,
            ],
            'quizzes' => [
                'total' => $totalQuizzes,
                'published' => $publishedQuizzes,
            ],
            'attempts' => [
                'total' => $totalAttempts,
                'completed' => $completedAttempts,
                'today' => $attemptsToday,
            ],
            'performance' => [
                'average_score' => round($averageScore, 2),
                'pass_rate' => round($passRate, 2),
            ],
            'popular_quizzes' => $popularQuizzes,
            'recent_activities' => $recentActivities,
        ], 'Admin dashboard data retrieved successfully');
    }
}