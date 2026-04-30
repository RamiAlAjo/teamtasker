<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\User;
use Illuminate\Support\Facades\Hash;

/**
 * AuthController - Handles user authentication for TeamTasker
 *
 * This controller provides API endpoints for:
 * - User registration (register)
 * - User login (login)
 *
 * Uses Laravel Sanctum for token-based authentication.
 */
class AuthController extends Controller
{
    /**
     * Register a new user
     *
     * Creates a new user account and generates an authentication token.
     * Password is automatically hashed by the User model mutator.
     *
     * @param \Illuminate\Http\Request $request
     * @return \Illuminate\Http\JsonResponse User data with authentication token
     */
    public function register(Request $request)
    {
        $user = User::create([
            'name' => $request->name,
            'email' => $request->email,
            'password' => $request->password,
        ]);

        $token = $user->createToken('api-token')->plainTextToken;

        return response()->json([
            'token' => $token,
            'user' => $user
        ]);
    }

    /**
     * Authenticate an existing user
     *
     * Validates user credentials and returns an authentication token
     * if the email and password are correct.
     *
     * @param \Illuminate\Http\Request $request
     * @return \Illuminate\Http\JsonResponse User data with authentication token or error
     */
    public function login(Request $request)
    {
        $user = User::where('email', $request->email)->first();

        if (!$user || !Hash::check($request->password, $user->password)) {
            return response()->json(['message' => 'Invalid credentials'], 401);
        }

        $token = $user->createToken('api-token')->plainTextToken;

        return response()->json([
            'token' => $token,
            'user' => $user
        ]);
    }
}