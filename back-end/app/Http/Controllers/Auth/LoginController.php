<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Str;

class LoginController extends Controller
{
    public function login(Request $request): JsonResponse
    {
        $data = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
            'remember' => ['sometimes', 'boolean'],
        ]);

        $email = Str::lower(trim($data['email']));
        $key = 'login:' . $email . '|' . $request->ip();

        if (RateLimiter::tooManyAttempts($key, 5)) {
            $s = RateLimiter::availableIn($key);
            return response()->json([
                'message' => "Trop de tentatives. Réessayez dans {$s} secondes.",
                'retry_after' => $s,
            ], 429);
        }

        $user = User::where('email', $email)->first();

        if (! $user || ! Hash::check($data['password'], $user->password)) {
            RateLimiter::hit($key, 60);
            return response()->json(['message' => 'Adresse e-mail ou mot de passe incorrect.'], 401);
        }

        RateLimiter::clear($key);

        $remember = (bool) ($data['remember'] ?? false);
        $token = $user->createToken('atelia-web', ['*'], now()->addDays($remember ? 30 : 1))->plainTextToken;

        return response()->json(['user' => $user, 'token' => $token]);
    }

    /** Authentifie réellement le compte démo défini dans config/atelia.php. */
    public function demo(): JsonResponse
    {
        $user = User::where('email', config('atelia.demo.email'))->first();

        if (! $user || ! Hash::check(config('atelia.demo.password'), $user->password)) {
            return response()->json([
                'message' => 'Le compte démo n’est pas disponible. Exécutez « php artisan db:seed ».',
            ], 503);
        }

        $token = $user->createToken('atelia-demo', ['*'], now()->addDay())->plainTextToken;

        return response()->json(['user' => $user, 'token' => $token]);
    }

    public function me(Request $request): JsonResponse
    {
        return response()->json(['user' => $request->user()]);
    }

    public function logout(Request $request): JsonResponse
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json(['message' => 'Vous êtes déconnecté.']);
    }
}
