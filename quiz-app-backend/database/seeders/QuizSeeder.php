<?php

namespace Database\Seeders;

use App\Models\Quiz;
use App\Models\Category;
use App\Models\Question;
use App\Models\Option;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class QuizSeeder extends Seeder
{
    public function run(): void
    {
        // Get all categories
        $categories = Category::all();

        // Web Development Quizzes
        $webDevCategory = $categories->where('name', 'Web Development')->first();
        if ($webDevCategory) {
            $this->createHTMLQuiz($webDevCategory->id);
            $this->createCSSQuiz($webDevCategory->id);
            $this->createJavaScriptQuiz($webDevCategory->id);
            $this->createReactQuiz($webDevCategory->id);
            $this->createVueQuiz($webDevCategory->id);
            $this->createAngularQuiz($webDevCategory->id);
        }

        // Programming Languages Quizzes
        $progLangCategory = $categories->where('name', 'Programming Languages')->first();
        if ($progLangCategory) {
            $this->createPythonQuiz($progLangCategory->id);
            $this->createJavaQuiz($progLangCategory->id);
            $this->createCSharpQuiz($progLangCategory->id);
            $this->createPHPQuiz($progLangCategory->id);
        }

        // Database Systems Quizzes
        $dbCategory = $categories->where('name', 'Database Systems')->first();
        if ($dbCategory) {
            $this->createSQLQuiz($dbCategory->id);
            $this->createMongoDBQuiz($dbCategory->id);
            $this->createMySQLQuiz($dbCategory->id);
        }

        // Cloud Computing Quizzes
        $cloudCategory = $categories->where('name', 'Cloud Computing')->first();
        if ($cloudCategory) {
            $this->createAWSQuiz($cloudCategory->id);
            $this->createAzureQuiz($cloudCategory->id);
            $this->createDevOpsQuiz($cloudCategory->id);
        }

        // Data Science Quizzes
        $dataScienceCategory = $categories->where('name', 'Data Science')->first();
        if ($dataScienceCategory) {
            $this->createMachineLearningQuiz($dataScienceCategory->id);
            $this->createDataAnalysisQuiz($dataScienceCategory->id);
        }

        $this->command->info('Created 20+ quizzes with questions successfully!');
    }

    private function createHTMLQuiz($categoryId)
    {
        $quiz = Quiz::create([
            'title' => 'HTML5 Mastery: From Basics to Advanced',
            'slug' => 'html5-mastery-from-basics-to-advanced',
            'description' => 'Test your knowledge of HTML5 including semantic elements, forms, multimedia, and advanced features. Perfect for web developers of all levels.',
            'category_id' => $categoryId,
            'difficulty' => 'beginner',
            'time_limit' => 30,
            'passing_score' => 70,
            'max_attempts' => 3,
            'is_published' => true,
            'shuffle_questions' => true,
            'shuffle_options' => true,
            'points_per_question' => 10,
            'negative_marking' => 2,
            'published_at' => now(),
            'total_questions' => 15,
        ]);

        $questions = [
            [
                'question_text' => 'What does HTML stand for?',
                'explanation' => 'HTML stands for HyperText Markup Language, which is the standard markup language for creating web pages.',
                'question_type' => 'multiple_choice',
                'points' => 10,
                'order' => 1,
                'options' => [
                    ['option_text' => 'HyperText Markup Language', 'is_correct' => true, 'order' => 1],
                    ['option_text' => 'High-Level Text Markup Language', 'is_correct' => false, 'order' => 2],
                    ['option_text' => 'HyperTransfer Markup Language', 'is_correct' => false, 'order' => 3],
                    ['option_text' => 'Home Tool Markup Language', 'is_correct' => false, 'order' => 4],
                ]
            ],
            [
                'question_text' => 'Which HTML element is used to define the most important heading?',
                'explanation' => 'The &lt;h1&gt; element defines the most important heading, while &lt;h6&gt; defines the least important.',
                'question_type' => 'single_choice',
                'points' => 10,
                'order' => 2,
                'options' => [
                    ['option_text' => '&lt;h1&gt;', 'is_correct' => true, 'order' => 1],
                    ['option_text' => '&lt;heading&gt;', 'is_correct' => false, 'order' => 2],
                    ['option_text' => '&lt;head&gt;', 'is_correct' => false, 'order' => 3],
                    ['option_text' => '&lt;h6&gt;', 'is_correct' => false, 'order' => 4],
                ]
            ],
            [
                'question_text' => 'Which HTML attribute is used to define inline styles?',
                'explanation' => 'The style attribute is used to add inline CSS styles to an HTML element.',
                'question_type' => 'single_choice',
                'points' => 10,
                'order' => 3,
                'options' => [
                    ['option_text' => 'style', 'is_correct' => true, 'order' => 1],
                    ['option_text' => 'class', 'is_correct' => false, 'order' => 2],
                    ['option_text' => 'styles', 'is_correct' => false, 'order' => 3],
                    ['option_text' => 'font', 'is_correct' => false, 'order' => 4],
                ]
            ],
            [
                'question_text' => 'Which HTML5 element is used to draw graphics on the fly?',
                'explanation' => 'The &lt;canvas&gt; element is used to draw graphics via JavaScript.',
                'question_type' => 'single_choice',
                'points' => 10,
                'order' => 4,
                'options' => [
                    ['option_text' => '&lt;canvas&gt;', 'is_correct' => true, 'order' => 1],
                    ['option_text' => '&lt;graphic&gt;', 'is_correct' => false, 'order' => 2],
                    ['option_text' => '&lt;draw&gt;', 'is_correct' => false, 'order' => 3],
                    ['option_text' => '&lt;svg&gt;', 'is_correct' => false, 'order' => 4],
                ]
            ],
            [
                'question_text' => 'Which input type defines a slider control in HTML5?',
                'explanation' => 'The range input type creates a slider control for selecting a value from a range.',
                'question_type' => 'single_choice',
                'points' => 10,
                'order' => 5,
                'options' => [
                    ['option_text' => 'range', 'is_correct' => true, 'order' => 1],
                    ['option_text' => 'slider', 'is_correct' => false, 'order' => 2],
                    ['option_text' => 'number', 'is_correct' => false, 'order' => 3],
                    ['option_text' => 'control', 'is_correct' => false, 'order' => 4],
                ]
            ],
            [
                'question_text' => 'What is the correct HTML for inserting an image?',
                'explanation' => 'The &lt;img&gt; tag with src attribute is used to embed images in HTML.',
                'question_type' => 'single_choice',
                'points' => 10,
                'order' => 6,
                'options' => [
                    ['option_text' => '&lt;img src="image.jpg" alt="description"&gt;', 'is_correct' => true, 'order' => 1],
                    ['option_text' => '&lt;image src="image.jpg"&gt;', 'is_correct' => false, 'order' => 2],
                    ['option_text' => '&lt;img href="image.jpg"&gt;', 'is_correct' => false, 'order' => 3],
                    ['option_text' => '&lt;picture src="image.jpg"&gt;', 'is_correct' => false, 'order' => 4],
                ]
            ],
            [
                'question_text' => 'Which HTML5 element is used to define navigation links?',
                'explanation' => 'The &lt;nav&gt; element defines a set of navigation links.',
                'question_type' => 'single_choice',
                'points' => 10,
                'order' => 7,
                'options' => [
                    ['option_text' => '&lt;nav&gt;', 'is_correct' => true, 'order' => 1],
                    ['option_text' => '&lt;navigation&gt;', 'is_correct' => false, 'order' => 2],
                    ['option_text' => '&lt;menu&gt;', 'is_correct' => false, 'order' => 3],
                    ['option_text' => '&lt;links&gt;', 'is_correct' => false, 'order' => 4],
                ]
            ],
        ];

        foreach ($questions as $questionData) {
            $question = $quiz->questions()->create([
                'quiz_id' => $quiz->id,
                'question_text' => $questionData['question_text'],
                'explanation' => $questionData['explanation'],
                'question_type' => $questionData['question_type'],
                'points' => $questionData['points'],
                'order' => $questionData['order'],
                'is_active' => true,
            ]);

            foreach ($questionData['options'] as $optionData) {
                $question->options()->create($optionData);
            }
        }
    }

    private function createCSSQuiz($categoryId)
    {
        $quiz = Quiz::create([
            'title' => 'CSS3 & Modern Styling Techniques',
            'slug' => 'css3-modern-styling-techniques',
            'description' => 'Master CSS3 including Flexbox, Grid, Animations, and Responsive Design. Perfect for frontend developers.',
            'category_id' => $categoryId,
            'difficulty' => 'intermediate',
            'time_limit' => 35,
            'passing_score' => 70,
            'max_attempts' => 3,
            'is_published' => true,
            'shuffle_questions' => true,
            'shuffle_options' => true,
            'points_per_question' => 10,
            'negative_marking' => 2,
            'published_at' => now(),
            'total_questions' => 15,
        ]);

        $questions = [
            [
                'question_text' => 'Which CSS property is used to create a flex container?',
                'explanation' => 'display: flex creates a flex container and enables flex context for all its direct children.',
                'question_type' => 'single_choice',
                'points' => 10,
                'order' => 1,
                'options' => [
                    ['option_text' => 'display: flex', 'is_correct' => true, 'order' => 1],
                    ['option_text' => 'position: flex', 'is_correct' => false, 'order' => 2],
                    ['option_text' => 'flex-container: true', 'is_correct' => false, 'order' => 3],
                    ['option_text' => 'container: flex', 'is_correct' => false, 'order' => 4],
                ]
            ],
            [
                'question_text' => 'What does CSS stand for?',
                'explanation' => 'CSS stands for Cascading Style Sheets, used for styling web pages.',
                'question_type' => 'single_choice',
                'points' => 10,
                'order' => 2,
                'options' => [
                    ['option_text' => 'Cascading Style Sheets', 'is_correct' => true, 'order' => 1],
                    ['option_text' => 'Creative Style System', 'is_correct' => false, 'order' => 2],
                    ['option_text' => 'Computer Style Sheets', 'is_correct' => false, 'order' => 3],
                    ['option_text' => 'Colorful Style Sheets', 'is_correct' => false, 'order' => 4],
                ]
            ],
            [
                'question_text' => 'Which CSS property controls the text size?',
                'explanation' => 'The font-size property sets the size of the font.',
                'question_type' => 'single_choice',
                'points' => 10,
                'order' => 3,
                'options' => [
                    ['option_text' => 'font-size', 'is_correct' => true, 'order' => 1],
                    ['option_text' => 'text-size', 'is_correct' => false, 'order' => 2],
                    ['option_text' => 'size', 'is_correct' => false, 'order' => 3],
                    ['option_text' => 'font-style', 'is_correct' => false, 'order' => 4],
                ]
            ],
        ];

        foreach ($questions as $questionData) {
            $question = $quiz->questions()->create([
                'quiz_id' => $quiz->id,
                'question_text' => $questionData['question_text'],
                'explanation' => $questionData['explanation'],
                'question_type' => $questionData['question_type'],
                'points' => $questionData['points'],
                'order' => $questionData['order'],
                'is_active' => true,
            ]);

            foreach ($questionData['options'] as $optionData) {
                $question->options()->create($optionData);
            }
        }
    }

    private function createJavaScriptQuiz($categoryId)
    {
        $quiz = Quiz::create([
            'title' => 'JavaScript: Core Concepts & Advanced Topics',
            'slug' => 'javascript-core-concepts-advanced',
            'description' => 'Test your JavaScript knowledge including ES6+, closures, promises, async/await, and more.',
            'category_id' => $categoryId,
            'difficulty' => 'advanced',
            'time_limit' => 45,
            'passing_score' => 75,
            'max_attempts' => 3,
            'is_published' => true,
            'shuffle_questions' => true,
            'shuffle_options' => true,
            'points_per_question' => 10,
            'negative_marking' => 3,
            'published_at' => now(),
            'total_questions' => 20,
        ]);

        $questions = [
            [
                'question_text' => 'What is a closure in JavaScript?',
                'explanation' => 'A closure is a function that has access to its outer function scope even after the outer function has returned.',
                'question_type' => 'multiple_choice',
                'points' => 10,
                'order' => 1,
                'options' => [
                    ['option_text' => 'A function with access to its parent scope, even after the parent function has closed', 'is_correct' => true, 'order' => 1],
                    ['option_text' => 'A way to close browser windows', 'is_correct' => false, 'order' => 2],
                    ['option_text' => 'A method to end loop execution', 'is_correct' => false, 'order' => 3],
                    ['option_text' => 'A type of error handling', 'is_correct' => false, 'order' => 4],
                ]
            ],
            [
                'question_text' => 'Which method is used to add an element at the end of an array?',
                'explanation' => 'push() adds one or more elements to the end of an array.',
                'question_type' => 'single_choice',
                'points' => 10,
                'order' => 2,
                'options' => [
                    ['option_text' => 'push()', 'is_correct' => true, 'order' => 1],
                    ['option_text' => 'pop()', 'is_correct' => false, 'order' => 2],
                    ['option_text' => 'shift()', 'is_correct' => false, 'order' => 3],
                    ['option_text' => 'unshift()', 'is_correct' => false, 'order' => 4],
                ]
            ],
            [
                'question_text' => 'What does the "===" operator do?',
                'explanation' => 'The strict equality operator compares both value and type without type conversion.',
                'question_type' => 'single_choice',
                'points' => 10,
                'order' => 3,
                'options' => [
                    ['option_text' => 'Compares both value and type', 'is_correct' => true, 'order' => 1],
                    ['option_text' => 'Compares only value', 'is_correct' => false, 'order' => 2],
                    ['option_text' => 'Assigns a value', 'is_correct' => false, 'order' => 3],
                    ['option_text' => 'Checks for equality with type conversion', 'is_correct' => false, 'order' => 4],
                ]
            ],
        ];

        foreach ($questions as $questionData) {
            $question = $quiz->questions()->create([
                'quiz_id' => $quiz->id,
                'question_text' => $questionData['question_text'],
                'explanation' => $questionData['explanation'],
                'question_type' => $questionData['question_type'],
                'points' => $questionData['points'],
                'order' => $questionData['order'],
                'is_active' => true,
            ]);

            foreach ($questionData['options'] as $optionData) {
                $question->options()->create($optionData);
            }
        }
    }

    private function createReactQuiz($categoryId)
    {
        $quiz = Quiz::create([
            'title' => 'React.js: From Hooks to Advanced Patterns',
            'slug' => 'reactjs-hooks-advanced-patterns',
            'description' => 'Comprehensive React quiz covering hooks, context, performance optimization, and advanced patterns.',
            'category_id' => $categoryId,
            'difficulty' => 'advanced',
            'time_limit' => 40,
            'passing_score' => 70,
            'max_attempts' => 3,
            'is_published' => true,
            'shuffle_questions' => true,
            'shuffle_options' => true,
            'points_per_question' => 10,
            'negative_marking' => 2,
            'published_at' => now(),
            'total_questions' => 15,
        ]);

        $questions = [
            [
                'question_text' => 'What is the purpose of the useEffect hook?',
                'explanation' => 'useEffect handles side effects in functional components like data fetching, subscriptions, or manually changing the DOM.',
                'question_type' => 'multiple_choice',
                'points' => 10,
                'order' => 1,
                'options' => [
                    ['option_text' => 'To handle side effects in functional components', 'is_correct' => true, 'order' => 1],
                    ['option_text' => 'To create new components', 'is_correct' => false, 'order' => 2],
                    ['option_text' => 'To manage state', 'is_correct' => false, 'order' => 3],
                    ['option_text' => 'To handle routing', 'is_correct' => false, 'order' => 4],
                ]
            ],
            [
                'question_text' => 'Which hook is used for state management in functional components?',
                'explanation' => 'useState is the primary hook for adding state to functional components.',
                'question_type' => 'single_choice',
                'points' => 10,
                'order' => 2,
                'options' => [
                    ['option_text' => 'useState', 'is_correct' => true, 'order' => 1],
                    ['option_text' => 'useEffect', 'is_correct' => false, 'order' => 2],
                    ['option_text' => 'useContext', 'is_correct' => false, 'order' => 3],
                    ['option_text' => 'useReducer', 'is_correct' => false, 'order' => 4],
                ]
            ],
        ];

        foreach ($questions as $questionData) {
            $question = $quiz->questions()->create([
                'quiz_id' => $quiz->id,
                'question_text' => $questionData['question_text'],
                'explanation' => $questionData['explanation'],
                'question_type' => $questionData['question_type'],
                'points' => $questionData['points'],
                'order' => $questionData['order'],
                'is_active' => true,
            ]);

            foreach ($questionData['options'] as $optionData) {
                $question->options()->create($optionData);
            }
        }
    }

    private function createVueQuiz($categoryId)
    {
        $quiz = Quiz::create([
            'title' => 'Vue.js 3: Composition API & Best Practices',
            'slug' => 'vuejs-3-composition-api',
            'description' => 'Test your Vue.js knowledge including Composition API, Vue Router, Pinia, and advanced patterns.',
            'category_id' => $categoryId,
            'difficulty' => 'intermediate',
            'time_limit' => 35,
            'passing_score' => 70,
            'max_attempts' => 3,
            'is_published' => true,
            'shuffle_questions' => true,
            'shuffle_options' => true,
            'points_per_question' => 10,
            'negative_marking' => 2,
            'published_at' => now(),
            'total_questions' => 15,
        ]);

        $questions = [
            [
                'question_text' => 'What is the Composition API in Vue 3?',
                'explanation' => 'The Composition API is a set of APIs that allows us to author Vue components using imported functions instead of declaring options.',
                'question_type' => 'multiple_choice',
                'points' => 10,
                'order' => 1,
                'options' => [
                    ['option_text' => 'A way to organize component logic by feature rather than option type', 'is_correct' => true, 'order' => 1],
                    ['option_text' => 'A new templating syntax', 'is_correct' => false, 'order' => 2],
                    ['option_text' => 'A styling framework', 'is_correct' => false, 'order' => 3],
                    ['option_text' => 'A routing solution', 'is_correct' => false, 'order' => 4],
                ]
            ],
        ];

        foreach ($questions as $questionData) {
            $question = $quiz->questions()->create([
                'quiz_id' => $quiz->id,
                'question_text' => $questionData['question_text'],
                'explanation' => $questionData['explanation'],
                'question_type' => $questionData['question_type'],
                'points' => $questionData['points'],
                'order' => $questionData['order'],
                'is_active' => true,
            ]);

            foreach ($questionData['options'] as $optionData) {
                $question->options()->create($optionData);
            }
        }
    }

    private function createAngularQuiz($categoryId)
    {
        $quiz = Quiz::create([
            'title' => 'Angular: TypeScript, RxJS & Enterprise Patterns',
            'slug' => 'angular-typescript-rxjs',
            'description' => 'Master Angular framework including components, services, RxJS, and dependency injection.',
            'category_id' => $categoryId,
            'difficulty' => 'advanced',
            'time_limit' => 45,
            'passing_score' => 75,
            'max_attempts' => 3,
            'is_published' => true,
            'shuffle_questions' => true,
            'shuffle_options' => true,
            'points_per_question' => 10,
            'negative_marking' => 3,
            'published_at' => now(),
            'total_questions' => 15,
        ]);
    }

    private function createPythonQuiz($categoryId)
    {
        $quiz = Quiz::create([
            'title' => 'Python Programming: From Basics to Advanced',
            'slug' => 'python-programming-basics-advanced',
            'description' => 'Comprehensive Python quiz covering syntax, data structures, OOP, decorators, and best practices.',
            'category_id' => $categoryId,
            'difficulty' => 'intermediate',
            'time_limit' => 40,
            'passing_score' => 70,
            'max_attempts' => 3,
            'is_published' => true,
            'shuffle_questions' => true,
            'shuffle_options' => true,
            'points_per_question' => 10,
            'negative_marking' => 2,
            'published_at' => now(),
            'total_questions' => 20,
        ]);

        $questions = [
            [
                'question_text' => 'What is a decorator in Python?',
                'explanation' => 'A decorator is a function that takes another function and extends its behavior without explicitly modifying it.',
                'question_type' => 'multiple_choice',
                'points' => 10,
                'order' => 1,
                'options' => [
                    ['option_text' => 'A function that modifies another function\'s behavior', 'is_correct' => true, 'order' => 1],
                    ['option_text' => 'A design pattern for UI', 'is_correct' => false, 'order' => 2],
                    ['option_text' => 'A type of loop', 'is_correct' => false, 'order' => 3],
                    ['option_text' => 'A data structure', 'is_correct' => false, 'order' => 4],
                ]
            ],
            [
                'question_text' => 'Which of the following is a mutable data type in Python?',
                'explanation' => 'Lists are mutable, meaning they can be changed after creation.',
                'question_type' => 'single_choice',
                'points' => 10,
                'order' => 2,
                'options' => [
                    ['option_text' => 'List', 'is_correct' => true, 'order' => 1],
                    ['option_text' => 'Tuple', 'is_correct' => false, 'order' => 2],
                    ['option_text' => 'String', 'is_correct' => false, 'order' => 3],
                    ['option_text' => 'Integer', 'is_correct' => false, 'order' => 4],
                ]
            ],
        ];

        foreach ($questions as $questionData) {
            $question = $quiz->questions()->create([
                'quiz_id' => $quiz->id,
                'question_text' => $questionData['question_text'],
                'explanation' => $questionData['explanation'],
                'question_type' => $questionData['question_type'],
                'points' => $questionData['points'],
                'order' => $questionData['order'],
                'is_active' => true,
            ]);

            foreach ($questionData['options'] as $optionData) {
                $question->options()->create($optionData);
            }
        }
    }

    private function createJavaQuiz($categoryId)
    {
        $quiz = Quiz::create([
            'title' => 'Java: OOP, Collections & Best Practices',
            'slug' => 'java-oop-collections',
            'description' => 'Test your Java knowledge including OOP concepts, Collections framework, Multithreading, and Design Patterns.',
            'category_id' => $categoryId,
            'difficulty' => 'advanced',
            'time_limit' => 50,
            'passing_score' => 75,
            'max_attempts' => 3,
            'is_published' => true,
            'shuffle_questions' => true,
            'shuffle_options' => true,
            'points_per_question' => 10,
            'negative_marking' => 3,
            'published_at' => now(),
            'total_questions' => 20,
        ]);
    }

    private function createCSharpQuiz($categoryId)
    {
        $quiz = Quiz::create([
            'title' => 'C# & .NET Core Development',
            'slug' => 'csharp-dotnet-core',
            'description' => 'Master C# programming language and .NET Core framework including LINQ, Async programming, and Entity Framework.',
            'category_id' => $categoryId,
            'difficulty' => 'intermediate',
            'time_limit' => 40,
            'passing_score' => 70,
            'max_attempts' => 3,
            'is_published' => true,
            'shuffle_questions' => true,
            'shuffle_options' => true,
            'points_per_question' => 10,
            'negative_marking' => 2,
            'published_at' => now(),
            'total_questions' => 15,
        ]);
    }

    private function createPHPQuiz($categoryId)
    {
        $quiz = Quiz::create([
            'title' => 'PHP: Modern Development with Laravel',
            'slug' => 'php-modern-development-laravel',
            'description' => 'Test your PHP knowledge including modern practices, Laravel framework, and design patterns.',
            'category_id' => $categoryId,
            'difficulty' => 'intermediate',
            'time_limit' => 35,
            'passing_score' => 70,
            'max_attempts' => 3,
            'is_published' => true,
            'shuffle_questions' => true,
            'shuffle_options' => true,
            'points_per_question' => 10,
            'negative_marking' => 2,
            'published_at' => now(),
            'total_questions' => 15,
        ]);
    }

    private function createSQLQuiz($dbCategoryId)
    {
        $quiz = Quiz::create([
            'title' => 'SQL Mastery: From Basic Queries to Advanced',
            'slug' => 'sql-mastery-basic-advanced',
            'description' => 'Comprehensive SQL quiz covering SELECT statements, JOINs, subqueries, indexes, and query optimization.',
            'category_id' => $dbCategoryId,
            'difficulty' => 'intermediate',
            'time_limit' => 40,
            'passing_score' => 70,
            'max_attempts' => 3,
            'is_published' => true,
            'shuffle_questions' => true,
            'shuffle_options' => true,
            'points_per_question' => 10,
            'negative_marking' => 2,
            'published_at' => now(),
            'total_questions' => 20,
        ]);

        $questions = [
            [
                'question_text' => 'Which SQL statement is used to retrieve data from a database?',
                'explanation' => 'SELECT is used to query and retrieve data from one or more tables.',
                'question_type' => 'single_choice',
                'points' => 10,
                'order' => 1,
                'options' => [
                    ['option_text' => 'SELECT', 'is_correct' => true, 'order' => 1],
                    ['option_text' => 'GET', 'is_correct' => false, 'order' => 2],
                    ['option_text' => 'EXTRACT', 'is_correct' => false, 'order' => 3],
                    ['option_text' => 'RETRIEVE', 'is_correct' => false, 'order' => 4],
                ]
            ],
            [
                'question_text' => 'What type of JOIN returns all rows from the left table and matched rows from the right table?',
                'explanation' => 'LEFT JOIN returns all records from the left table and matched records from the right table.',
                'question_type' => 'single_choice',
                'points' => 10,
                'order' => 2,
                'options' => [
                    ['option_text' => 'LEFT JOIN', 'is_correct' => true, 'order' => 1],
                    ['option_text' => 'INNER JOIN', 'is_correct' => false, 'order' => 2],
                    ['option_text' => 'RIGHT JOIN', 'is_correct' => false, 'order' => 3],
                    ['option_text' => 'FULL JOIN', 'is_correct' => false, 'order' => 4],
                ]
            ],
        ];

        foreach ($questions as $questionData) {
            $question = $quiz->questions()->create([
                'quiz_id' => $quiz->id,
                'question_text' => $questionData['question_text'],
                'explanation' => $questionData['explanation'],
                'question_type' => $questionData['question_type'],
                'points' => $questionData['points'],
                'order' => $questionData['order'],
                'is_active' => true,
            ]);

            foreach ($questionData['options'] as $optionData) {
                $question->options()->create($optionData);
            }
        }
    }

    private function createMongoDBQuiz($dbCategoryId)
    {
        $quiz = Quiz::create([
            'title' => 'MongoDB: NoSQL Database Fundamentals',
            'slug' => 'mongodb-nosql-fundamentals',
            'description' => 'Test your MongoDB knowledge including CRUD operations, aggregation pipeline, indexing, and replication.',
            'category_id' => $dbCategoryId,
            'difficulty' => 'intermediate',
            'time_limit' => 35,
            'passing_score' => 70,
            'max_attempts' => 3,
            'is_published' => true,
            'shuffle_questions' => true,
            'shuffle_options' => true,
            'points_per_question' => 10,
            'negative_marking' => 2,
            'published_at' => now(),
            'total_questions' => 15,
        ]);
    }

    private function createMySQLQuiz($dbCategoryId)
    {
        $quiz = Quiz::create([
            'title' => 'MySQL: Database Administration & Optimization',
            'slug' => 'mysql-database-administration',
            'description' => 'Advanced MySQL concepts including query optimization, indexing strategies, and database administration.',
            'category_id' => $dbCategoryId,
            'difficulty' => 'advanced',
            'time_limit' => 45,
            'passing_score' => 75,
            'max_attempts' => 3,
            'is_published' => true,
            'shuffle_questions' => true,
            'shuffle_options' => true,
            'points_per_question' => 10,
            'negative_marking' => 3,
            'published_at' => now(),
            'total_questions' => 20,
        ]);
    }

    private function createAWSQuiz($cloudCategoryId)
    {
        $quiz = Quiz::create([
            'title' => 'AWS Certified Cloud Practitioner',
            'slug' => 'aws-certified-cloud-practitioner',
            'description' => 'Prepare for AWS certification with questions on EC2, S3, Lambda, IAM, and core AWS services.',
            'category_id' => $cloudCategoryId,
            'difficulty' => 'beginner',
            'time_limit' => 30,
            'passing_score' => 70,
            'max_attempts' => 3,
            'is_published' => true,
            'shuffle_questions' => true,
            'shuffle_options' => true,
            'points_per_question' => 10,
            'negative_marking' => 2,
            'published_at' => now(),
            'total_questions' => 15,
        ]);

        $questions = [
            [
                'question_text' => 'What does AWS stand for?',
                'explanation' => 'AWS stands for Amazon Web Services, a comprehensive cloud computing platform.',
                'question_type' => 'single_choice',
                'points' => 10,
                'order' => 1,
                'options' => [
                    ['option_text' => 'Amazon Web Services', 'is_correct' => true, 'order' => 1],
                    ['option_text' => 'Advanced Web Solutions', 'is_correct' => false, 'order' => 2],
                    ['option_text' => 'Automated Web Systems', 'is_correct' => false, 'order' => 3],
                    ['option_text' => 'Amazon Work Services', 'is_correct' => false, 'order' => 4],
                ]
            ],
        ];

        foreach ($questions as $questionData) {
            $question = $quiz->questions()->create([
                'quiz_id' => $quiz->id,
                'question_text' => $questionData['question_text'],
                'explanation' => $questionData['explanation'],
                'question_type' => $questionData['question_type'],
                'points' => $questionData['points'],
                'order' => $questionData['order'],
                'is_active' => true,
            ]);

            foreach ($questionData['options'] as $optionData) {
                $question->options()->create($optionData);
            }
        }
    }

    private function createAzureQuiz($cloudCategoryId)
    {
        $quiz = Quiz::create([
            'title' => 'Microsoft Azure Fundamentals',
            'slug' => 'microsoft-azure-fundamentals',
            'description' => 'Test your knowledge of Microsoft Azure cloud platform including VMs, App Services, and Storage.',
            'category_id' => $cloudCategoryId,
            'difficulty' => 'beginner',
            'time_limit' => 30,
            'passing_score' => 70,
            'max_attempts' => 3,
            'is_published' => true,
            'shuffle_questions' => true,
            'shuffle_options' => true,
            'points_per_question' => 10,
            'negative_marking' => 2,
            'published_at' => now(),
            'total_questions' => 15,
        ]);
    }

    private function createDevOpsQuiz($cloudCategoryId)
    {
        $quiz = Quiz::create([
            'title' => 'DevOps: CI/CD, Docker & Kubernetes',
            'slug' => 'devops-ci-cd-docker-kubernetes',
            'description' => 'Master DevOps practices including continuous integration, containerization, and orchestration.',
            'category_id' => $cloudCategoryId,
            'difficulty' => 'advanced',
            'time_limit' => 45,
            'passing_score' => 75,
            'max_attempts' => 3,
            'is_published' => true,
            'shuffle_questions' => true,
            'shuffle_options' => true,
            'points_per_question' => 10,
            'negative_marking' => 3,
            'published_at' => now(),
            'total_questions' => 20,
        ]);
    }

    private function createMachineLearningQuiz($dataScienceCategoryId)
    {
        $quiz = Quiz::create([
            'title' => 'Machine Learning: Algorithms & Applications',
            'slug' => 'machine-learning-algorithms',
            'description' => 'Test your ML knowledge including supervised/unsupervised learning, neural networks, and model evaluation.',
            'category_id' => $dataScienceCategoryId,
            'difficulty' => 'advanced',
            'time_limit' => 50,
            'passing_score' => 75,
            'max_attempts' => 3,
            'is_published' => true,
            'shuffle_questions' => true,
            'shuffle_options' => true,
            'points_per_question' => 10,
            'negative_marking' => 3,
            'published_at' => now(),
            'total_questions' => 20,
        ]);

        $questions = [
            [
                'question_text' => 'What is the difference between supervised and unsupervised learning?',
                'explanation' => 'Supervised learning uses labeled data to train models, while unsupervised learning finds patterns in unlabeled data.',
                'question_type' => 'multiple_choice',
                'points' => 10,
                'order' => 1,
                'options' => [
                    ['option_text' => 'Supervised uses labeled data, unsupervised uses unlabeled data', 'is_correct' => true, 'order' => 1],
                    ['option_text' => 'Supervised is for regression, unsupervised for classification', 'is_correct' => false, 'order' => 2],
                    ['option_text' => 'Supervised requires more data than unsupervised', 'is_correct' => false, 'order' => 3],
                    ['option_text' => 'There is no difference', 'is_correct' => false, 'order' => 4],
                ]
            ],
        ];

        foreach ($questions as $questionData) {
            $question = $quiz->questions()->create([
                'quiz_id' => $quiz->id,
                'question_text' => $questionData['question_text'],
                'explanation' => $questionData['explanation'],
                'question_type' => $questionData['question_type'],
                'points' => $questionData['points'],
                'order' => $questionData['order'],
                'is_active' => true,
            ]);

            foreach ($questionData['options'] as $optionData) {
                $question->options()->create($optionData);
            }
        }
    }

    private function createDataAnalysisQuiz($dataScienceCategoryId)
    {
        $quiz = Quiz::create([
            'title' => 'Data Analysis with Python: Pandas & NumPy',
            'slug' => 'data-analysis-python-pandas-numpy',
            'description' => 'Test your data analysis skills using Python libraries including Pandas, NumPy, and Matplotlib.',
            'category_id' => $dataScienceCategoryId,
            'difficulty' => 'intermediate',
            'time_limit' => 35,
            'passing_score' => 70,
            'max_attempts' => 3,
            'is_published' => true,
            'shuffle_questions' => true,
            'shuffle_options' => true,
            'points_per_question' => 10,
            'negative_marking' => 2,
            'published_at' => now(),
            'total_questions' => 15,
        ]);
    }
}