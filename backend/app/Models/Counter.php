<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use App\Models\Tenant;
use App\Models\Service;
use App\Models\Queue;

class Counter extends Model
{
    use HasFactory;

    protected $fillable = ['tenant_id', 'service_id', 'name', 'is_active', 'is_open'];

    public function tenant()
    {
        return $this->belongsTo(Tenant::class);
    }

    public function service()
    {
        return $this->belongsTo(Service::class);
    }

    public function queues()
    {
        return $this->hasMany(Queue::class);
    }
}
