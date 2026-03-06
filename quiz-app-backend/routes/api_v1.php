<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\API\V1\AuthController;
use App\Http\Controllers\API\V1\QuizController;
use App\Http\Controllers\API\V1\QuizAttemptController;
use App\Http\Controllers\API\V1\QuestionController;
use App\Http\Controllers\API\V1\CategoryController;
use App\Http\Controllers\API\V1\LeaderboardController;
use App\Http\Controllers\API\V1\DashboardController;
use App\Http\Controllers\API\V1\UserController;
use App\Http\Controllers\API\V1\ReportController;

/*
|--------------------------------------------------------------------------
| API v1 Routes
|--------------------------------------------------------------------------
*/

Route::prefix('v1')->group(function () {
    
    // Public routes
    Route::post('auth/register', [AuthController::class, 'register']);
    Route::post('auth/login', [AuthController::class, 'login']);
    Route::post('auth/forgot-password', [AuthController::class, 'forgotPassword']);
    Route::post('auth/reset-password', [AuthController::class, 'resetPassword']);
    Route::post('auth/social/{provider}', [AuthController::class, 'socialLogin']);
    
    // Public quizzes
    Route::get('quizzes/published', [QuizController::class, 'published']);
    Route::get('quizzes/popular', [QuizController::class, 'popular']);
    Route::get('quizzes/category/{categoryId}', [QuizController::class, 'byCategory']);
    Route::get('quizzes/search', [QuizController::class, 'search']);
    Route::get('quizzes/slug/{slug}', [QuizController::class, 'showBySlug']);
    Route::get('quizzes/{id}', [QuizController::class, 'show']);
    
    // Public categories
    Route::get('categories', [CategoryController::class, 'index']);
    Route::get('categories/with-count', [CategoryController::class, 'withQuizCount']);
    Route::get('categories/slug/{slug}', [CategoryController::class, 'showBySlug']);
    Route::get('categories/{id}', [CategoryController::class, 'show']);
    
    // Public leaderboard
    Route::get('leaderboard/global', [LeaderboardController::class, 'global']);
    Route::get('leaderboard/weekly', [LeaderboardController::class, 'weekly']);
    Route::get('leaderboard/monthly', [LeaderboardController::class, 'monthly']);
    Route::get('leaderboard/category/{categoryId}/top', [LeaderboardController::class, 'topByCategory']);
    
    // Protected routes
    Route::middleware(['auth:sanctum'])->group(function () {
        
        // Auth
        Route::post('auth/logout', [AuthController::class, 'logout']);
        Route::get('auth/me', [AuthController::class, 'me']);
        
        // Dashboard
        Route::get('dashboard/user', [DashboardController::class, 'userDashboard']);
        
        // Quiz attempts
        Route::post('attempts/start', [QuizAttemptController::class, 'start']);
        Route::post('attempts/{attemptId}/answers', [QuizAttemptController::class, 'submitAnswer']);
        Route::post('attempts/{attemptId}/questions/{questionId}/flag', [QuizAttemptController::class, 'flagQuestion']);
        Route::post('attempts/{attemptId}/complete', [QuizAttemptController::class, 'complete']);
        Route::get('attempts/my', [QuizAttemptController::class, 'myAttempts']);
        Route::get('attempts/{attemptId}', [QuizAttemptController::class, 'show']);
        Route::get('attempts/progress/{quizId}', [QuizAttemptController::class, 'progress']);
        
        // Leaderboard (authenticated)
        Route::get('leaderboard/my-rank', [LeaderboardController::class, 'myRank']);
        Route::get('leaderboard/my-achievements', [LeaderboardController::class, 'myAchievements']);
        Route::get('leaderboard/my-statistics', [LeaderboardController::class, 'myStatistics']);
        
        // User profile
        Route::get('profile', [UserController::class, 'profile']);
        Route::put('profile', [UserController::class, 'updateProfile']);
        
        // Admin routes
        Route::middleware(['role:admin'])->prefix('admin')->group(function () {
            
            // Admin dashboard
            Route::get('dashboard', [DashboardController::class, 'adminDashboard']);
            
            // Quiz management
            Route::apiResource('quizzes', QuizController::class)->except(['index', 'show']);
            Route::post('quizzes/{id}/publish', [QuizController::class, 'publish']);
            Route::post('quizzes/{id}/unpublish', [QuizController::class, 'unpublish']);
            
            // Question management
            Route::apiResource('questions', QuestionController::class);
            Route::post('questions/bulk-upload', [QuestionController::class, 'bulkUpload']);
            Route::post('questions/reorder/{quizId}', [QuestionController::class, 'reorder']);
            Route::post('questions/{id}/duplicate', [QuestionController::class, 'duplicate']);
            Route::get('quizzes/{quizId}/questions', [QuestionController::class, 'index']);
            
            // Category management
            Route::apiResource('categories', CategoryController::class)->except(['index', 'show']);
            Route::post('categories/reorder', [CategoryController::class, 'reorder']);
            
            // User management
            Route::get('users', [UserController::class, 'index']);
            Route::get('users/{id}', [UserController::class, 'show']);
            Route::put('users/{id}', [UserController::class, 'update']);
            Route::delete('users/{id}', [UserController::class, 'destroy']);
            
            // Reports
            Route::get('reports/user-performance', [ReportController::class, 'userPerformance']);
            Route::get('reports/quiz-performance', [ReportController::class, 'quizPerformance']);
            Route::get('reports/drop-off-analysis', [ReportController::class, 'dropOffAnalysis']);
            Route::get('reports/export', [ReportController::class, 'export']);
        });
    });
});