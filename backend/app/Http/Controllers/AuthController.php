<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\User;
use App\Models\Role;
use App\Models\LoyaltyPoint;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;
use PHPOpenSourceSaver\JWTAuth\Facades\JWTAuth;

class AuthController extends Controller
{
    /**
     * Register a new User
     */
    public function register(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users',
            'phone' => 'nullable|string|unique:users',
            'password' => 'required|string|min:6|confirmed',
        ]);

        if ($validator->fails()) {
            return response()->json(['status' => 'error', 'errors' => $validator->errors()], 422);
        }

        // Get default customer role
        $customerRole = Role::firstOrCreate(
            ['name' => 'customer'],
            ['display_name' => 'Customer']
        );

        $user = User::create([
            'name' => $request->name,
            'email' => $request->email,
            'phone' => $request->phone,
            'password' => Hash::make($request->password),
            'role_id' => $customerRole->id,
        ]);

        // Create loyalty point account
        LoyaltyPoint::create([
            'user_id' => $user->id,
            'points_balance' => 0,
            'tier' => 'Silver'
        ]);

        $token = JWTAuth::fromUser($user);

        return response()->json([
            'status' => 'success',
            'message' => 'User successfully registered',
            'user' => $user,
            'token' => $token
        ], 201);
    }

    /**
     * User Login
     */
    public function login(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'email' => 'required|email',
            'password' => 'required|string|min:6',
        ]);

        if ($validator->fails()) {
            return response()->json(['status' => 'error', 'errors' => $validator->errors()], 422);
        }

        $credentials = $request->only('email', 'password');

        if (!$token = JWTAuth::attempt($credentials)) {
            return response()->json(['status' => 'error', 'message' => 'Unauthorized: Invalid email or password.'], 401);
        }

        $user = auth()->user();
        if (!$user->is_active) {
            return response()->json(['status' => 'error', 'message' => 'Your account has been deactivated.'], 403);
        }

        // Optional 2FA simulation
        $twoFactorEnabled = \App\Models\Setting::getValue('enable_2fa', 'false') === 'true';
        if ($twoFactorEnabled) {
            $code = rand(100000, 999999);
            $user->update([
                'two_factor_code' => $code,
                'two_factor_expires_at' => now()->addMinutes(10)
            ]);

            // In production, send SMS/WhatsApp. We will log it here.
            \Illuminate\Support\Facades\Log::info("2FA Code for {$user->email}: {$code}");

            return response()->json([
                'status' => '2fa_required',
                'message' => 'A verification code has been sent to your email/phone.',
                'email' => $user->email
            ]);
        }

        return $this->respondWithToken($token);
    }

    /**
     * Verify 2FA code
     */
    public function verify2FA(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'email' => 'required|email',
            'code' => 'required|string',
        ]);

        if ($validator->fails()) {
            return response()->json(['status' => 'error', 'errors' => $validator->errors()], 422);
        }

        $user = User::where('email', $request->email)->first();

        if (!$user || !$user->two_factor_code || $user->two_factor_code !== $request->code) {
            return response()->json(['status' => 'error', 'message' => 'Invalid verification code.'], 401);
        }

        if (now()->gt($user->two_factor_expires_at)) {
            return response()->json(['status' => 'error', 'message' => 'Verification code has expired.'], 401);
        }

        // Code matches and is valid
        $user->update([
            'two_factor_code' => null,
            'two_factor_expires_at' => null
        ]);

        $token = JWTAuth::fromUser($user);
        return $this->respondWithToken($token);
    }

    /**
     * Get Authenticated User profile
     */
    public function profile()
    {
        $user = auth()->user();
        $user->load(['role', 'loyaltyPoints', 'addresses']);

        return response()->json([
            'status' => 'success',
            'user' => $user
        ]);
    }

    /**
     * Logout user
     */
    public function logout()
    {
        auth()->logout();

        return response()->json([
            'status' => 'success',
            'message' => 'Successfully logged out'
        ]);
    }

    /**
     * Helper to return token format
     */
    protected function respondWithToken($token)
    {
        return response()->json([
            'status' => 'success',
            'access_token' => $token,
            'token_type' => 'bearer',
            'expires_in' => config('jwt.ttl') * 60,
            'user' => auth()->user()
        ]);
    }
}
