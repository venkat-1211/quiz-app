<?php

namespace Database\Seeders;

use App\Models\Achievement;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class AchievementSeeder extends Seeder
{
    public function run(): void
    {
        $achievements = [
            // Beginner Achievements
            [
                'name' => 'First Steps',
                'description' => 'Complete your first quiz',
                'icon' => '🎯',
                'points_required' => 0,
                'criteria' => [
                    'type' => 'quizzes_passed',
                    'value' => 1,
                    'description' => 'Complete one quiz'
                ]
            ],
            [
                'name' => 'Quiz Enthusiast',
                'description' => 'Complete 10 quizzes',
                'icon' => '📚',
                'points_required' => 100,
                'criteria' => [
                    'type' => 'quizzes_passed',
                    'value' => 10,
                    'description' => 'Complete 10 different quizzes'
                ]
            ],
            [
                'name' => 'Quiz Master',
                'description' => 'Complete 50 quizzes',
                'icon' => '👑',
                'points_required' => 500,
                'criteria' => [
                    'type' => 'quizzes_passed',
                    'value' => 50,
                    'description' => 'Complete 50 different quizzes'
                ]
            ],
            [
                'name' => 'Quiz Legend',
                'description' => 'Complete 100 quizzes',
                'icon' => '🏆',
                'points_required' => 1000,
                'criteria' => [
                    'type' => 'quizzes_passed',
                    'value' => 100,
                    'description' => 'Complete 100 different quizzes'
                ]
            ],

            // Score-based Achievements
            [
                'name' => 'Perfect Score',
                'description' => 'Get 100% on any quiz',
                'icon' => '💯',
                'points_required' => 100,
                'criteria' => [
                    'type' => 'perfect_score',
                    'value' => 1,
                    'description' => 'Achieve a perfect score on any quiz'
                ]
            ],
            [
                'name' => 'Perfectionist',
                'description' => 'Get perfect scores on 5 different quizzes',
                'icon' => '🌟',
                'points_required' => 500,
                'criteria' => [
                    'type' => 'perfect_score',
                    'value' => 5,
                    'description' => 'Achieve perfect scores on 5 different quizzes'
                ]
            ],
            [
                'name' => 'High Achiever',
                'description' => 'Maintain an average score above 90%',
                'icon' => '📈',
                'points_required' => 300,
                'criteria' => [
                    'type' => 'average_score',
                    'value' => 90,
                    'description' => 'Maintain an average score above 90% across all quizzes'
                ]
            ],

            // Category-specific Achievements
            [
                'name' => 'Web Developer',
                'description' => 'Complete all web development quizzes',
                'icon' => '🌐',
                'points_required' => 200,
                'criteria' => [
                    'type' => 'category_complete',
                    'category' => 'Web Development',
                    'value' => 'all',
                    'description' => 'Complete all quizzes in Web Development category'
                ]
            ],
            [
                'name' => 'Data Scientist',
                'description' => 'Complete all data science quizzes',
                'icon' => '📊',
                'points_required' => 200,
                'criteria' => [
                    'type' => 'category_complete',
                    'category' => 'Data Science',
                    'value' => 'all',
                    'description' => 'Complete all quizzes in Data Science category'
                ]
            ],
            [
                'name' => 'Cloud Expert',
                'description' => 'Complete all cloud computing quizzes',
                'icon' => '☁️',
                'points_required' => 200,
                'criteria' => [
                    'type' => 'category_complete',
                    'category' => 'Cloud Computing',
                    'value' => 'all',
                    'description' => 'Complete all quizzes in Cloud Computing category'
                ]
            ],

            // Speed Achievements
            [
                'name' => 'Speed Demon',
                'description' => 'Complete a quiz in under 5 minutes',
                'icon' => '⚡',
                'points_required' => 50,
                'criteria' => [
                    'type' => 'speed_run',
                    'value' => 300,
                    'description' => 'Complete any quiz in under 5 minutes'
                ]
            ],
            [
                'name' => 'Lightning Fast',
                'description' => 'Complete a quiz in under 2 minutes',
                'icon' => '⚡⚡',
                'points_required' => 100,
                'criteria' => [
                    'type' => 'speed_run',
                    'value' => 120,
                    'description' => 'Complete any quiz in under 2 minutes'
                ]
            ],

            // Streak Achievements
            [
                'name' => 'On Fire',
                'description' => 'Complete quizzes 5 days in a row',
                'icon' => '🔥',
                'points_required' => 150,
                'criteria' => [
                    'type' => 'streak',
                    'value' => 5,
                    'description' => 'Complete at least one quiz for 5 consecutive days'
                ]
            ],
            [
                'name' => 'Unstoppable',
                'description' => 'Complete quizzes 30 days in a row',
                'icon' => '🔥🔥',
                'points_required' => 500,
                'criteria' => [
                    'type' => 'streak',
                    'value' => 30,
                    'description' => 'Complete at least one quiz for 30 consecutive days'
                ]
            ],

            // Point Milestones
            [
                'name' => 'Point Collector',
                'description' => 'Earn 1000 total points',
                'icon' => '💰',
                'points_required' => 1000,
                'criteria' => [
                    'type' => 'total_points',
                    'value' => 1000,
                    'description' => 'Earn a total of 1000 points from quizzes'
                ]
            ],
            [
                'name' => 'Point Millionaire',
                'description' => 'Earn 10000 total points',
                'icon' => '💎',
                'points_required' => 10000,
                'criteria' => [
                    'type' => 'total_points',
                    'value' => 10000,
                    'description' => 'Earn a total of 10000 points from quizzes'
                ]
            ],

            // Difficulty-based Achievements
            [
                'name' => 'Beginner\'s Luck',
                'description' => 'Pass 10 beginner-level quizzes',
                'icon' => '🌱',
                'points_required' => 100,
                'criteria' => [
                    'type' => 'difficulty_complete',
                    'difficulty' => 'beginner',
                    'value' => 10,
                    'description' => 'Pass 10 beginner-level quizzes'
                ]
            ],
            [
                'name' => 'Intermediate Challenger',
                'description' => 'Pass 10 intermediate-level quizzes',
                'icon' => '🌿',
                'points_required' => 200,
                'criteria' => [
                    'type' => 'difficulty_complete',
                    'difficulty' => 'intermediate',
                    'value' => 10,
                    'description' => 'Pass 10 intermediate-level quizzes'
                ]
            ],
            [
                'name' => 'Advanced Warrior',
                'description' => 'Pass 10 advanced-level quizzes',
                'icon' => '🌳',
                'points_required' => 300,
                'criteria' => [
                    'type' => 'difficulty_complete',
                    'difficulty' => 'advanced',
                    'value' => 10,
                    'description' => 'Pass 10 advanced-level quizzes'
                ]
            ],
            [
                'name' => 'Expert Master',
                'description' => 'Pass 10 expert-level quizzes',
                'icon' => '🌲',
                'points_required' => 500,
                'criteria' => [
                    'type' => 'difficulty_complete',
                    'difficulty' => 'expert',
                    'value' => 10,
                    'description' => 'Pass 10 expert-level quizzes'
                ]
            ],

            // Ranking Achievements
            [
                'name' => 'Top 100',
                'description' => 'Reach the top 100 on the global leaderboard',
                'icon' => '🏅',
                'points_required' => 500,
                'criteria' => [
                    'type' => 'rank',
                    'value' => 100,
                    'description' => 'Achieve a rank in the top 100 on the global leaderboard'
                ]
            ],
            [
                'name' => 'Top 50',
                'description' => 'Reach the top 50 on the global leaderboard',
                'icon' => '🥈',
                'points_required' => 1000,
                'criteria' => [
                    'type' => 'rank',
                    'value' => 50,
                    'description' => 'Achieve a rank in the top 50 on the global leaderboard'
                ]
            ],
            [
                'name' => 'Top 10',
                'description' => 'Reach the top 10 on the global leaderboard',
                'icon' => '🥇',
                'points_required' => 2000,
                'criteria' => [
                    'type' => 'rank',
                    'value' => 10,
                    'description' => 'Achieve a rank in the top 10 on the global leaderboard'
                ]
            ],
            [
                'name' => 'Number One',
                'description' => 'Become the #1 ranked user',
                'icon' => '👑',
                'points_required' => 5000,
                'criteria' => [
                    'type' => 'rank',
                    'value' => 1,
                    'description' => 'Achieve the #1 rank on the global leaderboard'
                ]
            ],

            // Special Achievements
            [
                'name' => 'Diverse Learner',
                'description' => 'Complete quizzes from 5 different categories',
                'icon' => '🌈',
                'points_required' => 250,
                'criteria' => [
                    'type' => 'categories_diversity',
                    'value' => 5,
                    'description' => 'Complete quizzes from 5 different categories'
                ]
            ],
            [
                'name' => 'Renaissance Person',
                'description' => 'Complete quizzes from 10 different categories',
                'icon' => '🎨',
                'points_required' => 500,
                'criteria' => [
                    'type' => 'categories_diversity',
                    'value' => 10,
                    'description' => 'Complete quizzes from 10 different categories'
                ]
            ],
            [
                'name' => 'Night Owl',
                'description' => 'Complete quizzes after midnight',
                'icon' => '🦉',
                'points_required' => 100,
                'criteria' => [
                    'type' => 'time_based',
                    'hour_start' => 0,
                    'hour_end' => 5,
                    'value' => 5,
                    'description' => 'Complete 5 quizzes between midnight and 5 AM'
                ]
            ],
            [
                'name' => 'Early Bird',
                'description' => 'Complete quizzes before 8 AM',
                'icon' => '🐦',
                'points_required' => 100,
                'criteria' => [
                    'type' => 'time_based',
                    'hour_start' => 5,
                    'hour_end' => 8,
                    'value' => 5,
                    'description' => 'Complete 5 quizzes between 5 AM and 8 AM'
                ]
            ],
            [
                'name' => 'Weekend Warrior',
                'description' => 'Complete 10 quizzes on weekends',
                'icon' => '⚔️',
                'points_required' => 150,
                'criteria' => [
                    'type' => 'weekend_warrior',
                    'value' => 10,
                    'description' => 'Complete 10 quizzes on Saturdays or Sundays'
                ]
            ],
            [
                'name' => 'Consistent Performer',
                'description' => 'Pass 5 quizzes in a row',
                'icon' => '📊',
                'points_required' => 200,
                'criteria' => [
                    'type' => 'consecutive_passes',
                    'value' => 5,
                    'description' => 'Pass 5 quizzes in a row'
                ]
            ],
            [
                'name' => 'Perfect Streak',
                'description' => 'Get perfect scores on 3 quizzes in a row',
                'icon' => '🎯',
                'points_required' => 300,
                'criteria' => [
                    'type' => 'perfect_streak',
                    'value' => 3,
                    'description' => 'Achieve perfect scores on 3 consecutive quizzes'
                ]
            ],
            [
                'name' => 'Social Butterfly',
                'description' => 'Connect your social media account',
                'icon' => '🦋',
                'points_required' => 50,
                'criteria' => [
                    'type' => 'social_connection',
                    'value' => 1,
                    'description' => 'Connect either Google or Facebook account'
                ]
            ],
            [
                'name' => 'Profile Completer',
                'description' => 'Complete your profile information',
                'icon' => '👤',
                'points_required' => 25,
                'criteria' => [
                    'type' => 'profile_completion',
                    'value' => 100,
                    'description' => 'Complete all profile fields'
                ]
            ],
            [
                'name' => 'Quiz Reviewer',
                'description' => 'Review 20 quiz answers',
                'icon' => '🔍',
                'points_required' => 50,
                'criteria' => [
                    'type' => 'reviews',
                    'value' => 20,
                    'description' => 'Review your answers on 20 different quizzes'
                ]
            ],
            [
                'name' => 'Flag Master',
                'description' => 'Flag 10 questions for review',
                'icon' => '🚩',
                'points_required' => 30,
                'criteria' => [
                    'type' => 'flagged_questions',
                    'value' => 10,
                    'description' => 'Flag 10 questions for later review during quizzes'
                ]
            ],
            [
                'name' => 'Speed Reader',
                'description' => 'Complete a quiz spending less than 10 seconds per question on average',
                'icon' => '📖',
                'points_required' => 100,
                'criteria' => [
                    'type' => 'average_time',
                    'value' => 10,
                    'description' => 'Average less than 10 seconds per question on any quiz'
                ]
            ],
            [
                'name' => 'Marathon Runner',
                'description' => 'Complete the longest quiz without stopping',
                'icon' => '🏃',
                'points_required' => 150,
                'criteria' => [
                    'type' => 'longest_quiz',
                    'value' => 50,
                    'description' => 'Complete a quiz with 50 or more questions without pausing'
                ]
            ],
            [
                'name' => 'Comeback King',
                'description' => 'Pass a quiz after failing it twice',
                'icon' => '👑',
                'points_required' => 100,
                'criteria' => [
                    'type' => 'comeback',
                    'value' => 1,
                    'description' => 'Pass a quiz after failing it on two previous attempts'
                ]
            ],
        ];

        foreach ($achievements as $achievement) {
            Achievement::updateOrCreate(
                ['slug' => Str::slug($achievement['name'])],
                [
                    'name' => $achievement['name'],
                    'description' => $achievement['description'],
                    'icon' => $achievement['icon'],
                    'points_required' => $achievement['points_required'],
                    'criteria' => $achievement['criteria'],
                ]
            );
        }

        $this->command->info('Created ' . count($achievements) . ' achievements successfully!');
    }
}