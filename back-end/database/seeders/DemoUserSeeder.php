<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class DemoUserSeeder extends Seeder
{
    public function run(): void
    {
        User::updateOrCreate(
            ['email' => config('atelia.demo.email')],
            [
                'first_name' => 'demo ',
                'last_name' => 'user',
                'phone' => '0600000001',
                'city' => 'Berkane',
                'password' => config('atelia.demo.password'), // haché par le cast « hashed »
                'email_verified_at' => now(),
            ]
        );
    }
}
