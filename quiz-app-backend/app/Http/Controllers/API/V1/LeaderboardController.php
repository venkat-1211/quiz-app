<?php

namespace App\Http\Controllers\API\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\LeaderboardResource;
use App\Http\Resources\AchievementResource;
use App\Services\LeaderboardService;
use App\Traits\ApiResponseTrait;
use Illuminate\Http\Request;

class LeaderboardController extends Controller
{
    use ApiResponseTrait;

    public function __construct(
        protected LeaderboardService $leaderboardService
    ) {}

    public function global(Request $request)
    {
        $limit = $request->get('limit', 50);
        $leaderboard = $this->leaderboardService->getGlobalLeaderboard($limit);
        
        return $this->successResponse(
            LeaderboardResource::collection($leaderboard),
            'Global leaderboard retrieved successfully'
        );
    }

    public function weekly(Request $request)
    {
        $limit = $request->get('limit', 50);
        $leaderboard = $this->leaderboardService->getWeeklyLeaderboard($limit);
        
        return $this->successResponse(
            LeaderboardResource::collection($leaderboard),
            'Weekly leaderboard retrieved successfully'
        );
    }

    public function monthly(Request $request)
    {
        $limit = $request->get('limit', 50);
        $leaderboard = $this->leaderboardService->getMonthlyLeaderboard($limit);
        
        return $this->successResponse(
            LeaderboardResource::collection($leaderboard),
            'Monthly leaderboard retrieved successfully'
        );
    }

    public function myRank(Request $request)
    {
        $rank = $this->leaderboardService->getUserRank($request->user()->id);
        
        return $this->successResponse($rank, 'Your rank retrieved successfully');
    }

    public function myAchievements(Request $request)
    {
        $achievements = $this->leaderboardService->getUserAchievements($request->user()->id);
        
        return $this->successResponse(
            AchievementResource::collection($achievements),
            'Your achievements retrieved successfully'
        );
    }

    public function topByCategory(Request $request, int $categoryId)
    {
        $limit = $request->get('limit', 10);
        $performers = $this->leaderboardService->getTopPerformersByCategory($categoryId, $limit);
        
        return $this->successResponse($performers, 'Top performers retrieved successfully');
    }

    public function myStatistics(Request $request)
    {
        $stats = $this->leaderboardService->getUserStatistics($request->user()->id);
        
        return $this->successResponse($stats, 'Your statistics retrieved successfully');
    }
}