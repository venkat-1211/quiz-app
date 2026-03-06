<?php

namespace App\Repositories\Eloquent;

use App\Models\User;
use App\Repositories\Interfaces\UserRepositoryInterface;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class UserRepository implements UserRepositoryInterface
{
    public function findById(int $id): ?User
    {
        return Cache::remember("user.{$id}", 3600, function () use ($id) {
            return User::with(['roles', 'permissions'])->find($id);
        });
    }

    public function findByEmail(string $email): ?User
    {
        return Cache::remember("user.email.{$email}", 3600, function () use ($email) {
            return User::where('email', $email)->first();
        });
    }

    public function getAll(array $filters = [], int $perPage = 15): LengthAwarePaginator
    {
        $query = User::query();
        
        if (isset($filters['role'])) {
            $query->whereRoleIs($filters['role']);
        }
        
        if (isset($filters['search'])) {
            $query->where(function ($q) use ($filters) {
                $q->where('name', 'like', "%{$filters['search']}%")
                  ->orWhere('email', 'like', "%{$filters['search']}%");
            });
        }
        
        if (isset($filters['active'])) {
            $query->where('is_active', $filters['active']);
        }
        
        return $query->orderBy('created_at', 'desc')
            ->paginate($perPage);
    }

    public function create(array $data): User
    {
        DB::beginTransaction();
        try {
            if (isset($data['password'])) {
                $data['password'] = Hash::make($data['password']);
            }
            
            $user = User::create($data);
            
            if (isset($data['role'])) {
                $user->attachRole($data['role']);
            } else {
                $user->attachRole('user');
            }
            
            DB::commit();
            
            Cache::tags(['users'])->flush();
            
            return $user;
        } catch (\Exception $e) {
            DB::rollBack();
            throw $e;
        }
    }

    public function update(User $user, array $data): User
    {
        DB::beginTransaction();
        try {
            if (isset($data['password'])) {
                $data['password'] = Hash::make($data['password']);
            }
            
            $user->update($data);
            
            if (isset($data['role'])) {
                $user->syncRoles([$data['role']]);
            }
            
            DB::commit();
            
            Cache::tags(['users'])->flush();
            Cache::forget("user.{$user->id}");
            Cache::forget("user.email.{$user->email}");
            
            return $user->fresh();
        } catch (\Exception $e) {
            DB::rollBack();
            throw $e;
        }
    }

    public function delete(User $user): bool
    {
        DB::beginTransaction();
        try {
            $result = $user->delete();
            DB::commit();
            
            Cache::tags(['users'])->flush();
            Cache::forget("user.{$user->id}");
            Cache::forget("user.email.{$user->email}");
            
            return $result;
        } catch (\Exception $e) {
            DB::rollBack();
            throw $e;
        }
    }

    public function findOrCreateSocialUser(array $data, string $provider): User
    {
        $user = null;
        
        if ($provider === 'google') {
            $user = User::where('google_id', $data['id'])->first();
        } elseif ($provider === 'facebook') {
            $user = User::where('facebook_id', $data['id'])->first();
        }
        
        if (!$user) {
            $user = User::where('email', $data['email'])->first();
        }
        
        if (!$user) {
            DB::beginTransaction();
            try {
                $userData = [
                    'name' => $data['name'],
                    'email' => $data['email'],
                    'avatar' => $data['avatar'] ?? null,
                    'email_verified_at' => now(),
                ];
                
                if ($provider === 'google') {
                    $userData['google_id'] = $data['id'];
                } elseif ($provider === 'facebook') {
                    $userData['facebook_id'] = $data['id'];
                }
                
                $user = User::create($userData);
                $user->attachRole('user');
                
                DB::commit();
            } catch (\Exception $e) {
                DB::rollBack();
                throw $e;
            }
        } else {
            // Update existing user with social ID if not set
            $updateData = [];
            if ($provider === 'google' && !$user->google_id) {
                $updateData['google_id'] = $data['id'];
            } elseif ($provider === 'facebook' && !$user->facebook_id) {
                $updateData['facebook_id'] = $data['id'];
            }
            
            if (!empty($updateData)) {
                $user->update($updateData);
            }
        }
        
        Cache::tags(['users'])->flush();
        
        return $user;
    }

    public function getUsersWithRole(string $role): Collection
    {
        return Cache::tags(['users', "role.{$role}"])
            ->remember("users.role.{$role}", 3600, function () use ($role) {
                return User::whereRoleIs($role)->get();
            });
    }

    public function getActiveUsers(): Collection
    {
        return Cache::tags(['users', 'active'])
            ->remember('users.active', 3600, function () {
                return User::active()->get();
            });
    }

    public function updateLastLogin(User $user): void
    {
        $user->updateLastLogin();
        
        Cache::forget("user.{$user->id}");
        Cache::forget("user.email.{$user->email}");
    }

    public function getUserStats(int $userId): array
    {
        return Cache::tags(["user.{$userId}.stats"])
            ->remember("user.{$userId}.stats", 3600, function () use ($userId) {
                $user = User::find($userId);
                
                return [
                    'total_quizzes_attempted' => $user->quizAttempts()->count(),
                    'total_quizzes_passed' => $user->quizAttempts()->passed()->count(),
                    'average_score' => $user->quizAttempts()->completed()->avg('score') ?? 0,
                    'total_points' => $user->leaderboard?->total_points ?? 0,
                    'rank' => $user->leaderboard?->rank,
                    'achievements_count' => $user->achievements()->count(),
                ];
            });
    }
}