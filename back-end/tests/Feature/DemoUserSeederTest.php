<?php

namespace Tests\Feature;

use App\Models\User;
use Database\Seeders\DemoUserSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class DemoUserSeederTest extends TestCase
{
    use RefreshDatabase;

    public function test_it_seeds_the_demo_user_from_atelia_configuration(): void
    {
        config([
            'atelia.demo.email' => 'demo@atelia.test',
            'atelia.demo.password' => 'Demo1234',
        ]);

        $this->seed(DemoUserSeeder::class);

        $user = User::where('email', 'demo@atelia.test')->firstOrFail();

        $this->assertTrue(Hash::check('Demo1234', $user->password));
    }
}
