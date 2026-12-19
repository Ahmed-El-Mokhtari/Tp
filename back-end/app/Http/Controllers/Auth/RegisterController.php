<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\PendingRegistration;
use App\Models\User;
use App\Services\OtpService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Illuminate\Validation\Rules\Password;
use Throwable;

class RegisterController extends Controller
{
    /** Étape 1 : valide, enregistre une inscription TEMPORAIRE et envoie l'OTP. */
    public function register(Request $request, OtpService $otp): JsonResponse
    {
        $request->merge(['email' => Str::lower(trim((string) $request->input('email')))]);

        $data = $request->validate([
            'last_name' => ['required', 'string', 'max:100'],
            'first_name' => ['required', 'string', 'max:100'],
            'email' => ['required', 'email:rfc', 'max:255', 'unique:users,email'],
            'phone' => ['required', 'regex:/^\+?[0-9 ]{8,15}$/', 'unique:users,phone'],
            'city' => ['required', 'string', 'max:100'],
            'password' => ['required', 'confirmed', Password::min(8)->letters()->numbers()],
        ], [
            'required' => 'Ce champ est obligatoire.',
            'email.email' => 'Adresse e-mail invalide.',
            'email.unique' => 'Un compte existe déjà avec cette adresse e-mail.',
            'phone.regex' => 'Numéro invalide (8 à 15 chiffres).',
            'phone.unique' => 'Ce numéro est déjà utilisé.',
            'password.confirmed' => 'Les mots de passe ne correspondent pas.',
            'password.min' => 'Au moins 8 caractères.',
            'password.letters' => 'Le mot de passe doit contenir une lettre.',
            'password.numbers' => 'Le mot de passe doit contenir un chiffre.',
        ]);

        $code = $otp->generate();

        $pending = PendingRegistration::updateOrCreate(
            ['email' => $data['email']],
            [
                'first_name' => trim($data['first_name']),
                'last_name' => trim($data['last_name']),
                'phone' => trim($data['phone']),
                'city' => trim($data['city']),
                'password' => Hash::make($data['password']),
                'resend_count' => 0,
            ] + $otp->fields($code)
        );

        try {
            $otp->send($pending, $code);
        } catch (Throwable $e) {
            report($e);
            $pending->delete();
            return response()->json([
                'message' => 'Impossible d’envoyer l’e-mail de vérification. Réessayez dans un instant.',
            ], 503);
        }

        return response()->json([
            'message' => 'Un code de vérification a été envoyé.',
            'email' => $pending->email,
            'expires_in' => OtpService::TTL_MINUTES * 60,
            'resend_in' => OtpService::RESEND_DELAY,
        ], 201);
    }

    /** Étape 2 : vérifie l'OTP, crée le compte définitivement et authentifie. */
    public function verify(Request $request): JsonResponse
    {
        $request->merge(['email' => Str::lower(trim((string) $request->input('email')))]);
        $data = $request->validate([
            'email' => ['required', 'email'],
            'code' => ['required', 'digits:6'],
        ], ['code.digits' => 'Le code doit contenir 6 chiffres.']);

        $pending = PendingRegistration::where('email', $data['email'])->first();

        if (! $pending) {
            return response()->json([
                'message' => 'Aucune inscription en attente pour cette adresse. Recommencez l’inscription.',
                'code' => 'no_pending',
            ], 404);
        }

        if ($pending->attempts >= OtpService::MAX_ATTEMPTS) {
            $pending->delete();
            return $this->tooManyAttempts();
        }

        if ($pending->expires_at->isPast()) {
            return response()->json([
                'message' => 'Ce code a expiré. Demandez un nouveau code.',
                'code' => 'expired',
            ], 422);
        }

        if (! Hash::check($data['code'], $pending->code_hash)) {
            $pending->increment('attempts');
            if ($pending->attempts >= OtpService::MAX_ATTEMPTS) {
                $pending->delete();
                return $this->tooManyAttempts();
            }
            $left = OtpService::MAX_ATTEMPTS - $pending->attempts;
            return response()->json([
                'message' => "Code incorrect. Il vous reste {$left} tentative(s).",
                'code' => 'invalid_code',
            ], 422);
        }

        // Code valide et à usage unique : l'inscription temporaire est supprimée.
        $user = DB::transaction(function () use ($pending) {
            $user = User::create([
                'first_name' => $pending->first_name,
                'last_name' => $pending->last_name,
                'email' => $pending->email,
                'phone' => $pending->phone,
                'city' => $pending->city,
                'password' => $pending->password,
                'email_verified_at' => now(),
            ]);
            $pending->delete();
            return $user;
        });

        $token = $user->createToken('atelia-web', ['*'], now()->addDays(30))->plainTextToken;

        return response()->json(['user' => $user, 'token' => $token], 201);
    }

    public function resend(Request $request, OtpService $otp): JsonResponse
    {
        $request->merge(['email' => Str::lower(trim((string) $request->input('email')))]);
        $data = $request->validate(['email' => ['required', 'email']]);

        $pending = PendingRegistration::where('email', $data['email'])->first();
        if (! $pending) {
            return response()->json([
                'message' => 'Aucune inscription en attente pour cette adresse. Recommencez l’inscription.',
                'code' => 'no_pending',
            ], 404);
        }

        $wait = OtpService::RESEND_DELAY - (int) $pending->last_sent_at?->diffInSeconds(now(), true);
        if ($pending->last_sent_at && $wait > 0) {
            return response()->json([
                'message' => "Patientez {$wait} s avant de demander un nouveau code.",
                'code' => 'cooldown',
                'retry_after' => $wait,
            ], 429);
        }

        if ($pending->resend_count >= OtpService::MAX_RESENDS) {
            return response()->json([
                'message' => 'Nombre maximal de renvois atteint. Recommencez l’inscription.',
                'code' => 'too_many_resends',
            ], 429);
        }

        $code = $otp->generate();
        $pending->forceFill($otp->fields($code))->save();
        $pending->increment('resend_count');

        try {
            $otp->send($pending, $code);
        } catch (Throwable $e) {
            report($e);
            return response()->json(['message' => 'Impossible d’envoyer l’e-mail. Réessayez dans un instant.'], 503);
        }

        return response()->json([
            'message' => 'Un nouveau code a été envoyé.',
            'resend_in' => OtpService::RESEND_DELAY,
        ]);
    }

    private function tooManyAttempts(): JsonResponse
    {
        return response()->json([
            'message' => 'Trop de tentatives incorrectes. Recommencez l’inscription.',
            'code' => 'too_many_attempts',
        ], 429);
    }
}