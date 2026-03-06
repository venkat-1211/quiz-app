<?php

namespace App\Services;

use App\DTOs\UserDTO;
use App\Repositories\Interfaces\UserRepositoryInterface;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Password;
use Illuminate\Validation\ValidationException;
use Laravel\Socialite\Facades\Socialite;

class AuthService
{
    public function __construct(
        protected UserRepositoryInterface $userRepository
    ) {}

    public function register(UserDTO $userDTO)
    {
        // Check if user already exists
        $existingUser = $this->userRepository->findByEmail($userDTO->email);
        
        if ($existingUser) {
            throw new \Exception('User already exists with this email');
        }
        
        // Create user
        $user = $this->userRepository->create($userDTO->toArray());
        
        // Create token
        $token = $user->createToken('auth_token')->plainTextToken;
        
        return [
            'user' => $user,
            'token' => $token,
        ];
    }

    public function login(string $email, string $password)
    {
        $user = $this->userRepository->findByEmail($email);
        
        if (!$user || !Hash::check($password, $user->password)) {
            throw new \Exception('Invalid credentials');
        }
        
        if (!$user->is_active) {
            throw new \Exception('Your account is deactivated');
        }
        
        // Update last login
        $this->userRepository->updateLastLogin($user);
        
        // Create token
        $token = $user->createToken('auth_token')->plainTextToken;
        
        return [
            'user' => $user,
            'token' => $token,
        ];
    }

    public function logout($user): void
    {
        $user->currentAccessToken()->delete();
    }

    public function socialLogin(string $provider, string $accessToken)
    {
        $socialUser = Socialite::driver($provider)->userFromToken($accessToken);
        
        $userData = [
            'id' => $socialUser->getId(),
            'name' => $socialUser->getName(),
            'email' => $socialUser->getEmail(),
            'avatar' => $socialUser->getAvatar(),
        ];
        
        $user = $this->userRepository->findOrCreateSocialUser($userData, $provider);
        
        if (!$user->is_active) {
            throw new \Exception('Your account is deactivated');
        }
        
        // Update last login
        $this->userRepository->updateLastLogin($user);
        
        // Create token
        $token = $user->createToken('auth_token')->plainTextToken;
        
        return [
            'user' => $user,
            'token' => $token,
        ];
    }

    public function sendPasswordResetLink(string $email): void
    {
        $user = $this->userRepository->findByEmail($email);
        
        if (!$user) {
            throw new \Exception('User not found');
        }
        
        $status = Password::sendResetLink(['email' => $email]);
        
        if ($status !== Password::RESET_LINK_SENT) {
            throw new \Exception(__($status));
        }
    }

    public function resetPassword(array $credentials): void
    {
        $status = Password::reset(
            $credentials,
            function ($user, $password) {
                $this->userRepository->update($user, ['password' => $password]);
            }
        );
        
        if ($status !== Password::PASSWORD_RESET) {
            throw new \Exception(__($status));
        }
    }

    public function getUserWithPermissions(int $userId)
    {
        $user = $this->userRepository->findById($userId);
        
        if (!$user) {
            throw new \Exception('User not found');
        }
        
        $user->load(['roles', 'permissions']);
        
        return $user;
    }
}