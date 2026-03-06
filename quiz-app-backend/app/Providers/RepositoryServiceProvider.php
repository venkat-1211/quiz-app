<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;
use App\Repositories\Interfaces\QuizRepositoryInterface;
use App\Repositories\Eloquent\QuizRepository;
use App\Repositories\Interfaces\QuestionRepositoryInterface;
use App\Repositories\Eloquent\QuestionRepository;
use App\Repositories\Interfaces\QuizAttemptRepositoryInterface;
use App\Repositories\Eloquent\QuizAttemptRepository;
use App\Repositories\Interfaces\CategoryRepositoryInterface;
use App\Repositories\Eloquent\CategoryRepository;
use App\Repositories\Interfaces\UserRepositoryInterface;
use App\Repositories\Eloquent\UserRepository;
use App\Repositories\Interfaces\LeaderboardRepositoryInterface;
use App\Repositories\Eloquent\LeaderboardRepository;

class RepositoryServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->app->bind(QuizRepositoryInterface::class, QuizRepository::class);
        $this->app->bind(QuestionRepositoryInterface::class, QuestionRepository::class);
        $this->app->bind(QuizAttemptRepositoryInterface::class, QuizAttemptRepository::class);
        $this->app->bind(CategoryRepositoryInterface::class, CategoryRepository::class);
        $this->app->bind(UserRepositoryInterface::class, UserRepository::class);
        $this->app->bind(LeaderboardRepositoryInterface::class, LeaderboardRepository::class);
    }

    public function boot(): void
    {
        //
    }
}