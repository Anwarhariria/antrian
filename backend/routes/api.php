<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\QueueController;
use App\Http\Controllers\ServiceController;
use App\Http\Controllers\CounterController;
use App\Http\Controllers\TenantController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\SettingController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Here is where you can register API routes for your application.
|
*/

// Auth routes (public)
Route::post('/login', [AuthController::class, 'login']);
Route::post('/register', [AuthController::class, 'register'])->name('register');

// Protected routes
Route::middleware('auth:sanctum')->group(function () {
    // Auth
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);
    
    // Users (admin can manage users in their tenant)
    Route::apiResource('users', UserController::class);
    
    // Services
    Route::apiResource('services', ServiceController::class);
    
    // Counters
    Route::apiResource('counters', CounterController::class);
    
    // Queues
    Route::get('/queues/next', [QueueController::class, 'getNext']);
    Route::get('/queues/current', [QueueController::class, 'getCurrent']);
    
    Route::apiResource('queues', QueueController::class);
    Route::post('/queues/{queue}/call', [QueueController::class, 'call']);
    Route::post('/queues/{queue}/complete', [QueueController::class, 'complete']);
    Route::post('/queues/{queue}/skip', [QueueController::class, 'skip']);
    
    // Tenants (super_admin only)
    Route::apiResource('tenants', TenantController::class);
    
    // Settings (super_admin only)
    Route::get('/settings', [SettingController::class, 'index']);
    Route::put('/settings', [SettingController::class, 'update']);
    Route::get('/settings/{key}', [SettingController::class, 'show']);
    Route::put('/settings/{key}', [SettingController::class, 'updateSingle']);
    Route::delete('/settings/{key}', [SettingController::class, 'destroy']);
});

// Public endpoints
Route::post('/queues', [QueueController::class, 'store']); // Public queue creation
Route::get('/services', [ServiceController::class, 'index']); // Public services listing
Route::get('/tenants/{tenant}', [TenantController::class, 'show']); // Public tenant info

