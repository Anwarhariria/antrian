<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class UserController extends Controller
{
    /**
     * Display a listing of users for a tenant.
     */
    public function index(Request $request)
    {
        $query = User::query();
        
        // If user is super admin, show all users
        // If user is admin, show only users in their tenant
        if ($request->user()->role !== 'super_admin') {
            $query->where('tenant_id', $request->user()->tenant_id);
        }

        if ($request->has('search')) {
            $search = $request->search;
            $query->where('name', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%");
        }

        return response()->json($query->paginate(20));
    }

    /**
     * Store a newly created user.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email',
            'password' => 'required|string|min:6',
            'role' => 'required|in:super_admin,admin,operator',
            'tenant_id' => 'nullable|uuid|exists:tenants,id',
        ]);

        // Hash password
        $validated['password'] = Hash::make($validated['password']);

        // If user is not super_admin, force tenant_id to be their own
        if ($request->user()->role !== 'super_admin') {
            $validated['tenant_id'] = $request->user()->tenant_id;
        }

        $user = User::create($validated);
        $user->load('tenant');

        return response()->json($user, 201);
    }

    /**
     * Display the specified user.
     */
    public function show(User $user, Request $request)
    {
        // Authorization check
        if ($request->user()->role !== 'super_admin' && 
            $user->tenant_id !== $request->user()->tenant_id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        return response()->json($user->load('tenant'));
    }

    /**
     * Update the specified user.
     */
    public function update(Request $request, User $user)
    {
        // Authorization check
        if ($request->user()->role !== 'super_admin' && 
            $user->tenant_id !== $request->user()->tenant_id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $validated = $request->validate([
            'name' => 'sometimes|string|max:255',
            'email' => 'sometimes|email|unique:users,email,' . $user->id,
            'password' => 'sometimes|string|min:6',
            'role' => 'sometimes|in:super_admin,admin,operator',
        ]);

        // Hash password if provided
        if (isset($validated['password'])) {
            $validated['password'] = Hash::make($validated['password']);
        }

        // Don't allow changing tenant_id if not super_admin
        if ($request->user()->role !== 'super_admin') {
            unset($validated['tenant_id']);
        }

        $user->update($validated);
        $user->load('tenant');

        return response()->json($user);
    }

    /**
     * Delete the specified user.
     */
    public function destroy(User $user, Request $request)
    {
        // Authorization check
        if ($request->user()->role !== 'super_admin' && 
            $user->tenant_id !== $request->user()->tenant_id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        // Prevent deleting the last super admin
        if ($user->role === 'super_admin' && User::where('role', 'super_admin')->count() === 1) {
            return response()->json([
                'message' => 'Tidak dapat menghapus super admin terakhir'
            ], 422);
        }

        $user->delete();

        return response()->json(['message' => 'User berhasil dihapus']);
    }
}
