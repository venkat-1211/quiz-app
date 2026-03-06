<?php

namespace Database\Seeders;

use App\Models\Category;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class CategorySeeder extends Seeder
{
    public function run(): void
    {
        $categories = [
            [
                'name' => 'Web Development',
                'description' => 'Test your knowledge in HTML, CSS, JavaScript, and modern web frameworks',
                'icon' => '🌐',
                'order' => 1,
                'is_active' => true,
            ],
            [
                'name' => 'Mobile Development',
                'description' => 'iOS, Android, React Native, Flutter and cross-platform development',
                'icon' => '📱',
                'order' => 2,
                'is_active' => true,
            ],
            [
                'name' => 'Data Science',
                'description' => 'Python, R, Machine Learning, AI, and Data Analysis',
                'icon' => '📊',
                'order' => 3,
                'is_active' => true,
            ],
            [
                'name' => 'Cloud Computing',
                'description' => 'AWS, Azure, Google Cloud, DevOps, and Containerization',
                'icon' => '☁️',
                'order' => 4,
                'is_active' => true,
            ],
            [
                'name' => 'Cybersecurity',
                'description' => 'Network Security, Ethical Hacking, Cryptography, and Security Best Practices',
                'icon' => '🔒',
                'order' => 5,
                'is_active' => true,
            ],
            [
                'name' => 'Database Systems',
                'description' => 'SQL, NoSQL, Database Design, Optimization, and Administration',
                'icon' => '🗄️',
                'order' => 6,
                'is_active' => true,
            ],
            [
                'name' => 'Programming Languages',
                'description' => 'Java, Python, C++, C#, Go, Rust, and more programming concepts',
                'icon' => '💻',
                'order' => 7,
                'is_active' => true,
            ],
            [
                'name' => 'Software Architecture',
                'description' => 'Design Patterns, Microservices, System Design, and Best Practices',
                'icon' => '🏗️',
                'order' => 8,
                'is_active' => true,
            ],
            [
                'name' => 'DevOps',
                'description' => 'CI/CD, Docker, Kubernetes, Jenkins, and Infrastructure as Code',
                'icon' => '⚙️',
                'order' => 9,
                'is_active' => true,
            ],
            [
                'name' => 'Artificial Intelligence',
                'description' => 'Neural Networks, Deep Learning, NLP, and Computer Vision',
                'icon' => '🤖',
                'order' => 10,
                'is_active' => true,
            ],
            [
                'name' => 'Blockchain',
                'description' => 'Cryptocurrency, Smart Contracts, Web3, and Distributed Ledgers',
                'icon' => '⛓️',
                'order' => 11,
                'is_active' => true,
            ],
            [
                'name' => 'Game Development',
                'description' => 'Unity, Unreal Engine, Game Design, and 3D Modeling',
                'icon' => '🎮',
                'order' => 12,
                'is_active' => true,
            ],
            [
                'name' => 'Mathematics',
                'description' => 'Calculus, Linear Algebra, Statistics, and Discrete Mathematics',
                'icon' => '🧮',
                'order' => 13,
                'is_active' => true,
            ],
            [
                'name' => 'Business & Management',
                'description' => 'Project Management, Agile, Scrum, and IT Leadership',
                'icon' => '💼',
                'order' => 14,
                'is_active' => true,
            ],
            [
                'name' => 'Networking',
                'description' => 'TCP/IP, OSI Model, Routing, Switching, and Network Protocols',
                'icon' => '🌍',
                'order' => 15,
                'is_active' => true,
            ],
        ];

        foreach ($categories as $category) {
            Category::updateOrCreate(
                ['slug' => Str::slug($category['name'])],
                [
                    'name' => $category['name'],
                    'description' => $category['description'],
                    'icon' => $category['icon'],
                    'order' => $category['order'],
                    'is_active' => $category['is_active'],
                ]
            );
        }

        $this->command->info('Created ' . count($categories) . ' categories successfully!');
    }
}