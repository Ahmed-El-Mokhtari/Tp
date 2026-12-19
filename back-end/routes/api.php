<?php

use App\Http\Controllers\Auth\LoginController;
use App\Http\Controllers\Auth\PasswordResetController;
use App\Http\Controllers\Auth\RegisterController;
use Illuminate\Support\Facades\Route;

Route::prefix('auth')->group(function () {
    Route::post('register', [RegisterController::class, 'register'])->middleware('throttle:6,1');
    Route::post('verify-email', [RegisterController::class, 'verify'])->middleware('throttle:20,1');
    Route::post('resend-code', [RegisterController::class, 'resend'])->middleware('throttle:10,1');

    Route::post('login', [LoginController::class, 'login'])->middleware('throttle:20,1');
    Route::post('demo', [LoginController::class, 'demo'])->middleware('throttle:20,1');

    Route::post('forgot-password', [PasswordResetController::class, 'forgot'])->middleware('throttle:5,1');
    Route::post('reset-password', [PasswordResetController::class, 'reset'])->middleware('throttle:10,1');

    Route::middleware('auth:sanctum')->group(function () {
        Route::get('me', [LoginController::class, 'me']);
        Route::post('logout', [LoginController::class, 'logout']);
    });
});
