<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Service;
use Illuminate\Support\Facades\Auth;

class ServiceController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $query = Service::query();
        
        if (Auth::check() && Auth::user()->tenant_id) {
            $query->where('tenant_id', Auth::user()->tenant_id);
        }
        
        if ($request->has('tenant_id')) {
            $query->where('tenant_id', $request->tenant_id);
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
            'prefix' => 'required|string|max:5',
            'digit_count' => 'required|integer|min:1|max:5',
            'is_active' => 'boolean',
            'tenant_id' => 'nullable|exists:tenants,id',
        ]);

        // Auto-fill tenant_id from authenticated user if not provided
        if (!isset($validated['tenant_id']) && Auth::check()) {
            $validated['tenant_id'] = Auth::user()->tenant_id;
        }

        // Ensure user can only create services for their own tenant
        if (Auth::check() && Auth::user()->tenant_id !== $validated['tenant_id']) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $service = Service::create($validated);

        return response()->json($service, 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(Service $service)
    {
        if (Auth::check() && $service->tenant_id !== Auth::user()->tenant_id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }
        return response()->json($service);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Service $service)
    {
        if (Auth::check() && $service->tenant_id !== Auth::user()->tenant_id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $validated = $request->validate([
            'name' => 'sometimes|string|max:255',
            'prefix' => 'sometimes|string|max:5',
            'digit_count' => 'sometimes|integer|min:1|max:5',
            'is_active' => 'boolean',
        ]);

        $service->update($validated);

        return response()->json($service);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Service $service)
    {
        if (Auth::check() && $service->tenant_id !== Auth::user()->tenant_id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }
        $service->delete();

        return response()->json(['message' => 'Service deleted'], 204);
    }
}
