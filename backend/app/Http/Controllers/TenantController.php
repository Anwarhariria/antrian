<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Tenant;

class TenantController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $user = $request->user();
        
        // Super admin can see all tenants
        if ($user->role === 'super_admin') {
            $query = Tenant::query();
            
            if ($request->has('search')) {
                $search = $request->search;
                $query->where('name', 'like', "%{$search}%")
                      ->orWhere('phone', 'like', "%{$search}%");
            }

            return response()->json($query->paginate(20));
        }
        
        // Admin can only see their own tenant
        if ($user->role === 'admin') {
            $tenant = Tenant::find($user->tenant_id);
            if (!$tenant) {
                return response()->json(['message' => 'Tenant not found'], 404);
            }
            return response()->json(['data' => [$tenant]]);
        }
        
        return response()->json(['message' => 'Unauthorized'], 403);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        // Only super_admin can create tenants
        if ($request->user()->role !== 'super_admin') {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'address' => 'nullable|string',
            'phone' => 'nullable|string',
        ]);

        $tenant = Tenant::create($validated);

        return response()->json($tenant, 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(Tenant $tenant)
    {
        return response()->json($tenant);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Tenant $tenant)
    {
        $user = $request->user();
        
        // Super admin can update any tenant
        // Admin can only update their own tenant
        if ($user->role !== 'super_admin' && $user->tenant_id !== $tenant->id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $validated = $request->validate([
            'name' => 'sometimes|string|max:255',
            'address' => 'nullable|string',
            'phone' => 'nullable|string',
        ]);

        $tenant->update($validated);

        return response()->json($tenant);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Request $request, Tenant $tenant)
    {
        // Only super_admin can delete tenants
        if ($request->user()->role !== 'super_admin') {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $tenant->delete();

        return response()->json(['message' => 'Tenant deleted'], 204);
    }
}
