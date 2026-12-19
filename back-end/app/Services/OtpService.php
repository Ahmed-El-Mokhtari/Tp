<?php

namespace App\Services;

use App\Mail\VerificationCodeMail;
use App\Models\PendingRegistration;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;

class OtpService
{
    public const TTL_MINUTES = 10;
    public const MAX_ATTEMPTS = 5;
    public const MAX_RESENDS = 5;
    public const RESEND_DELAY = 60; // secondes

    public function generate(): string
    {
        return str_pad((string) random_int(0, 999999), 6, '0', STR_PAD_LEFT);
    }

    /** Champs à enregistrer pour un nouveau code (le code n'est jamais stocké en clair). */
    public function fields(string $code): array
    {
        return [
            'code_hash' => Hash::make($code),
            'expires_at' => now()->addMinutes(self::TTL_MINUTES),
            'attempts' => 0,
            'last_sent_at' => now(),
        ];
    }

    public function send(PendingRegistration $pending, string $code): void
    {
        Mail::to($pending->email)->send(
            new VerificationCodeMail($pending->first_name, $code, self::TTL_MINUTES)
        );
    }
}
