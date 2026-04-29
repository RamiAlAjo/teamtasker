<?php

namespace Database\Seeders;

use App\Models\Task;
use Illuminate\Database\Seeder;

class TaskSeeder extends Seeder
{
    public function run(): void
    {
        Task::create([
            'title' => 'Design new landing page',
            'description' => 'Create a modern landing page with hero, features, pricing, and testimonials.',
            'status' => 'in-progress',
            'priority' => 'high',
            'assignees' => [
                [
                    'id' => 'user-2',
                    'name' => 'Sarah Chen',
                    'email' => 'sarah@teamtasker.com',
                    'avatar' => 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah',
                    'role' => 'leader',
                    'status' => 'online',
                    'joinedAt' => '2024-01-20',
                ],
                [
                    'id' => 'user-4',
                    'name' => 'Emma Wilson',
                    'email' => 'emma@teamtasker.com',
                    'avatar' => 'https://api.dicebear.com/7.x/avataaars/svg?seed=Emma',
                    'role' => 'member',
                    'status' => 'online',
                    'joinedAt' => '2024-02-10',
                ],
            ],
            'due_date' => '2024-12-20',
            'tags' => ['design', 'ui/ux', 'priority'],
            'subtasks' => [
                ['id' => 'st-1', 'title' => 'Create wireframes', 'completed' => true],
                ['id' => 'st-2', 'title' => 'Design hero section', 'completed' => true],
                ['id' => 'st-3', 'title' => 'Design features section', 'completed' => false],
            ],
            'attachments' => [],
            'comments' => [],
            'time_entries' => [],
            'total_time_spent' => 0,
            'is_starred' => true,
            'is_recurring' => false,
            'dependencies' => [],
        ]);

        Task::create([
            'title' => 'Implement user authentication',
            'description' => 'Set up Laravel Sanctum login and register flows, and protect the dashboard routes.',
            'status' => 'review',
            'priority' => 'urgent',
            'assignees' => [
                [
                    'id' => 'user-3',
                    'name' => 'Mike Peters',
                    'email' => 'mike@teamtasker.com',
                    'avatar' => 'https://api.dicebear.com/7.x/avataaars/svg?seed=Mike',
                    'role' => 'member',
                    'status' => 'away',
                    'joinedAt' => '2024-02-01',
                ],
            ],
            'due_date' => '2024-12-18',
            'tags' => ['backend', 'security', 'api'],
            'subtasks' => [
                ['id' => 'st-5', 'title' => 'Setup Sanctum', 'completed' => true],
                ['id' => 'st-6', 'title' => 'Create auth endpoints', 'completed' => true],
                ['id' => 'st-7', 'title' => 'Implement React auth context', 'completed' => true],
            ],
            'attachments' => [],
            'comments' => [],
            'time_entries' => [],
            'total_time_spent' => 0,
            'is_starred' => true,
            'is_recurring' => false,
            'dependencies' => [],
        ]);
    }
}
