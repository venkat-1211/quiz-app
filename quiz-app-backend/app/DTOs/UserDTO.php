<?php

namespace App\DTOs;

use App\Models\User;
use Illuminate\Http\Request;

class UserDTO
{
    public function __construct(
        public readonly string $name,
        public readonly string $email,
        public readonly ?string $password,
        public readonly ?string $googleId,
        public readonly ?string $facebookId,
        public readonly ?string $avatar,
        public readonly ?bool $isActive
    ) {}

    public static function fromRequest(Request $request): self
    {
        return new self(
            name: $request->name,
            email: $request->email,
            password: $request->password,
            googleId: $request->google_id,
            facebookId: $request->facebook_id,
            avatar: $request->avatar,
            isActive: $request->is_active ?? true
        );
    }

    public static function fromModel(User $user): self
    {
        return new self(
            name: $user->name,
            email: $user->email,
            password: null,
            googleId: $user->google_id,
            facebookId: $user->facebook_id,
            avatar: $user->avatar,
            isActive: $user->is_active
        );
    }

    public function toArray(): array
    {
        return array_filter([
            'name' => $this->name,
            'email' => $this->email,
            'password' => $this->password,
            'google_id' => $this->googleId,
            'facebook_id' => $this->facebookId,
            'avatar' => $this->avatar,
            'is_active' => $this->isActive,
        ], fn($value) => !is_null($value));
    }
}