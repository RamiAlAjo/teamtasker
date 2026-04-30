<?php

use Illuminate\Support\Facades\Route;
use Illuminate\Http\Request;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\TaskController;

/*
|--------------------------------------------------------------------------
| API Routes - TeamTasker Backend API
|--------------------------------------------------------------------------
|
| This file defines all API routes for the TeamTasker application.
| Routes are grouped by functionality: authentication and task management.
| Authentication routes are public, while task routes require Sanctum auth.
|
*/

Route::get('/test', function () {
    return response()->json([
        'message' => 'API is working'
    ]);
});

Route::get('/register', function () {
    return response()->json([
        'error' => 'Method not allowed. Use POST to register.',
        'usage' => 'POST /api/register with JSON body: {"name": "string", "email": "string", "password": "string"}'
    ], 405);
});

Route::post('/register', [AuthController::class, 'register']);
Route::get('/login', function () {
    return response()->json([
        'error' => 'Method not allowed. Use POST to login.',
        'usage' => 'POST /api/login with JSON body: {"email": "string", "password": "string"}'
    ], 405);
});

Route::post('/login', [AuthController::class, 'login']);

Route::middleware('auth:sanctum')->get('/user', function (Request $request) {
    return $request->user();
});

// Protected routes - require authentication via Sanctum token
Route::middleware('auth:sanctum')->group(function () {
    // User profile endpoint
    Route::get('/profile', function (Request $request) {
        return $request->user();
    });

    // Task management endpoints - full CRUD operations
    Route::get('/tasks', [TaskController::class, 'index']);
    Route::post('/tasks', [TaskController::class, 'store']);
    Route::patch('/tasks/{task}', [TaskController::class, 'update']);
    Route::delete('/tasks/{task}', [TaskController::class, 'destroy']);
});