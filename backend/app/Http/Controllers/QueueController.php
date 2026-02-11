<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Queue;
use App\Models\Service;
use Illuminate\Support\Facades\Auth;
use Carbon\Carbon;

class QueueController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $query = Queue::with(['service', 'counter', 'tenant']);
        
        if (Auth::check() && Auth::user()->tenant_id) {
            $query->where('tenant_id', Auth::user()->tenant_id);
        }
        
        if ($request->has('tenant_id')) {
            $query->where('tenant_id', $request->tenant_id);
        }

        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        if ($request->has('service_id')) {
            $query->where('service_id', $request->service_id);
        }

        return response()->json($query->orderByDesc('created_at')->paginate(50));
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'service_id' => 'required|exists:services,id',
            'tenant_id' => 'nullable|exists:tenants,id',
        ]);

        $service = Service::findOrFail($validated['service_id']);

        $tenantId = Auth::check() ? Auth::user()->tenant_id : ($request->tenant_id ?? $service->tenant_id);

        // Generate Queue Number
        $count = Queue::where('service_id', $service->id)
            ->whereDate('created_at', Carbon::today())
            ->count();

        $numberSequence = $count + 1;
        $queueNumber = $service->prefix . str_pad($numberSequence, $service->digit_count, '0', STR_PAD_LEFT);

        $queue = Queue::create([
            'tenant_id' => $tenantId,
            'service_id' => $service->id,
            'number' => $queueNumber,
            'status' => 'waiting',
        ]);

        return response()->json($queue->load(['service', 'counter']), 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(Queue $queue)
    {
        if (Auth::check() && $queue->tenant_id !== Auth::user()->tenant_id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }
        return response()->json($queue->load(['service', 'counter', 'tenant']));
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Queue $queue)
    {
        if (Auth::check() && $queue->tenant_id !== Auth::user()->tenant_id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $validated = $request->validate([
            'status' => 'required|in:waiting,called,completed,skipped',
            'counter_id' => 'nullable|exists:counters,id',
        ]);

        if ($validated['status'] === 'called') {
            $queue->called_at = now();
        }

        $queue->update($validated);

        return response()->json($queue->load(['service', 'counter']));
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Queue $queue)
    {
        if (Auth::check() && $queue->tenant_id !== Auth::user()->tenant_id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }
        $queue->delete();

        return response()->json(['message' => 'Queue deleted'], 204);
    }

    /**
     * Get next queue to be called
     */
    public function getNext(Request $request)
    {
        $query = Queue::where('status', 'waiting')
            ->orderBy('created_at');

        \Log::info('getNext Params', $request->all());
        
        if (Auth::check()) {
             \Log::info('User Tenant', ['id' => Auth::user()->tenant_id]);
             if (Auth::user()->tenant_id) {
                $query->where('tenant_id', Auth::user()->tenant_id);
             }
        } else {
             \Log::info('User not authenticated');
        }

        if ($request->has('tenant_id')) {
            $query->where('tenant_id', $request->tenant_id);
        }

        if ($request->has('service_id')) {
            $query->where('service_id', $request->service_id);
        }

        \Log::info('Wait Query', ['sql' => $query->toSql(), 'bindings' => $query->getBindings()]);

        $queue = $query->first();

        if (!$queue) {
            \Log::info('No queue found');
            return response()->json(['message' => 'No queue available'], 404);
        }

        return response()->json($queue->load(['service', 'counter']));
    }

    /**
     * Get current called queues
     */
    public function getCurrent(Request $request)
    {
        $query = Queue::where('status', 'called');

        if (Auth::check() && Auth::user()->tenant_id) {
            $query->where('tenant_id', Auth::user()->tenant_id);
        }

        if ($request->has('tenant_id')) {
            $query->where('tenant_id', $request->tenant_id);
        }

        return response()->json($query->with(['service', 'counter'])->get());
    }

    /**
     * Call a queue (change status to called)
     */
    public function call(Request $request, Queue $queue)
    {
        if (Auth::check() && $queue->tenant_id !== Auth::user()->tenant_id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $validated = $request->validate([
            'counter_id' => 'required|exists:counters,id',
        ]);

        $queue->update([
            'status' => 'called',
            'counter_id' => $validated['counter_id'],
            'called_at' => now(),
        ]);

        return response()->json($queue->load(['service', 'counter']));
    }

    /**
     * Complete a queue
     */
    public function complete(Queue $queue)
    {
        if (Auth::check() && $queue->tenant_id !== Auth::user()->tenant_id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $queue->update(['status' => 'completed']);
        return response()->json($queue->load(['service', 'counter']));
    }

    /**
     * Skip a queue
     */
    public function skip(Queue $queue)
    {
        if (Auth::check() && $queue->tenant_id !== Auth::user()->tenant_id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $queue->update(['status' => 'skipped']);
        return response()->json($queue->load(['service', 'counter']));
    }
}
