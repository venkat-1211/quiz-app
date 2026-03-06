<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('leaderboards', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->integer('total_points')->default(0);
            $table->integer('total_quizzes_attempted')->default(0);
            $table->integer('total_quizzes_passed')->default(0);
            $table->integer('average_score')->default(0);
            $table->integer('rank')->nullable();
            $table->integer('weekly_points')->default(0);
            $table->integer('monthly_points')->default(0);
            $table->json('badges')->nullable();
            $table->timestamps();
            
            $table->index('total_points');
            $table->index('rank');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('leaderboards');
    }
};