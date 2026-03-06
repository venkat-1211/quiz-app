<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Laratrust\Models\Role;
use Laratrust\Models\Permission;

class RolePermissionSeeder extends Seeder
{
    public function run(): void
    {
        // Create permissions
        $permissions = [
            'manage-quizzes',
            'manage-questions',
            'manage-categories',
            'view-reports',
            'manage-users',
            'attempt-quiz',
            'view-leaderboard',
            'view-own-profile',
        ];
        
        foreach ($permissions as $permission) {
            Permission::firstOrCreate(['name' => $permission]);
        }
        
        // Create roles
        $adminRole = Role::firstOrCreate(['name' => 'admin']);
        $userRole = Role::firstOrCreate(['name' => 'user']);
        
        // Assign permissions to admin
        $adminRole->syncPermissions($permissions);
        
        // Assign permissions to user
        $userRole->syncPermissions([
            'attempt-quiz',
            'view-leaderboard',
            'view-own-profile',
        ]);
    }
}