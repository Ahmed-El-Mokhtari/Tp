<?php

return [
    'frontend_url' => env('FRONTEND_URL', 'http://localhost:5173'),

    // Compte démo : créé par le seeder, authentifié réellement par l'API.
    'demo' => [
        'email' => env('DEMO_EMAIL', 'demo@atelia.com'),
        'password' => env('DEMO_PASSWORD', 'Demo1234'),
    ],
];
