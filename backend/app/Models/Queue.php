<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use App\Models\Tenant;
use App\Models\Service;
use App\Models\Counter;

class Queue extends Model
{
    use HasFactory;

    protected $fillable = ['tenant_id', 'service_id', 'counter_id', 'number', 'status', 'called_at'];

    protected $casts = [
        'called_at' => 'datetime',
    ];

    public function tenant()
    {
        return $this->belongsTo(Tenant::class);
    }

    public function service()
    {
        return $this->belongsTo(Service::class);
    }

    public function counter()
    {
        return $this->belongsTo(Counter::class);
    }
}
