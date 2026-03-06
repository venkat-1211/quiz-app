<?php

namespace App\Http\Controllers\API\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Http\Requests\Auth\RegisterRequest;
use App\Http\Requests\Auth\ForgotPasswordRequest;
use App\Http\Requests\Auth\ResetPasswordRequest;
use App\Http\Resources\UserResource;
use App\Actions\Auth\RegisterUserAction;
use App\Actions\Auth\LoginUserAction;
use App\Actions\Auth\SocialLoginAction;
use App\DTOs\UserDTO;
use App\Services\AuthService;
use App\Traits\ApiResponseTrait;
use Illuminate\Http\Request;

class AuthController extends Controller
{
    use ApiResponseTrait;

    public function __construct(
        protected AuthService $authService,
        protected RegisterUserAction $registerAction,
        protected LoginUserAction $loginAction,
        protected SocialLoginAction $socialLoginAction
    ) {}

    public function register(RegisterRequest $request)
    {
        try {
            $userDTO = UserDTO::fromRequest($request);
            $result = $this->registerAction->execute($userDTO);
            
            return $this->successResponse([
                'user' => new UserResource($result['user']),
                'token' => $result['token'],
            ], 'Registration successful', 201);
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 422);
        }
    }

    public function login(LoginRequest $request)
    {
        try {
            $result = $this->loginAction->execute(
                $request->email,
                $request->password
            );
            
            return $this->successResponse([
                'user' => new UserResource($result['user']),
                'token' => $result['token'],
            ], 'Login successful');
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 401);
        }
    }

    public function logout(Request $request)
    {
        try {
            $this->authService->logout($request->user());
            
            return $this->successResponse(null, 'Logout successful');
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 500);
        }
    }

    public function socialLogin(Request $request, string $provider)
    {
        try {
            $request->validate([
                'access_token' => 'required|string',
            ]);
            
            $result = $this->socialLoginAction->execute(
                $provider,
                $request->access_token
            );
            
            return $this->successResponse([
                'user' => new UserResource($result['user']),
                'token' => $result['token'],
            ], 'Social login successful');
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 401);
        }
    }

    public function forgotPassword(ForgotPasswordRequest $request)
    {
        try {
            $this->authService->sendPasswordResetLink($request->email);
            
            return $this->successResponse(null, 'Password reset link sent to your email');
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 422);
        }
    }

    public function resetPassword(ResetPasswordRequest $request)
    {
        try {
            $this->authService->resetPassword($request->only(
                'email', 'password', 'password_confirmation', 'token'
            ));
            
            return $this->successResponse(null, 'Password reset successful');
        } catch (\Exception $e) {
            return $this->errorResponse($e->getMessage(), 422);
        }
    }

    public function me(Request $request)
    {
        $user = $this->authService->getUserWithPermissions($request->user()->id);
        
        return $this->successResponse(new UserResource($user));
    }
}