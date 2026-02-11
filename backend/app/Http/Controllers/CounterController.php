<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Counter;
use Illuminate\Support\Facades\Auth;

class CounterController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $query = Counter::with('service');
        
        if (Auth::check() && Auth::user()->tenant_id) {
            $query->where('tenant_id', Auth::user()->tenant_id);
        }
        
        if ($request->has('tenant_id')) {
            $query->where('tenant_id', $request->tenant_id);
        }
        
        if ($request->has('service_id')) {
            $query->where('service_id', $request->service_id);
        }
        
        if ($request->has('is_active')) {
            $query->where('is_active', $request->is_active);
        }

        return response()->json($query->get());
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'service_id' => 'required|exists:services,id',
            'is_active' => 'boolean',
            'is_open' => 'boolean',
            'tenant_id' => 'nullable|exists:tenants,id',
        ]);

        // Auto-fill tenant_id from authenticated user if not provided
        if (!isset($validated['tenant_id']) && Auth::check()) {
            $validated['tenant_id'] = Auth::user()->tenant_id;
        }

        // Ensure user can only create counters for their own tenant
        if (Auth::check() && Auth::user()->tenant_id !== $validated['tenant_id']) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $counter = Counter::create($validated);

        return response()->json($counter->load('service'), 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(Counter $counter)
    {
        if (Auth::check() && $counter->tenant_id !== Auth::user()->tenant_id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }
        return response()->json($counter->load('service'));
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Counter $counter)
    {
        if (Auth::check() && $counter->tenant_id !== Auth::user()->tenant_id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $validated = $request->validate([
            'name' => 'sometimes|string|max:255',
            'service_id' => 'nullable|exists:services,id',
            'is_active' => 'boolean',
            'is_open' => 'boolean',
        ]);

        $counter->update($validated);

        return response()->json($counter->load('service'));
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Counter $counter)
    {
        if (Auth::check() && $counter->tenant_id !== Auth::user()->tenant_id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }
        $counter->delete();

        return response()->json(['message' => 'Counter deleted'], 204);
    }
}
