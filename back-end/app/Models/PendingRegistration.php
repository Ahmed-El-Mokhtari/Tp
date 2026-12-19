<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PendingRegistration extends Model
{
    protected $fillable = [
        'email', 'first_name', 'last_name', 'phone', 'city', 'password',
        'code_hash', 'expires_at', 'attempts', 'resend_count', 'last_sent_at',
    ];

    protected $hidden = ['password', 'code_hash'];

    protected function casts(): array
    {
        return ['expires_at' => 'datetime', 'last_sent_at' => 'datetime'];
    }
}