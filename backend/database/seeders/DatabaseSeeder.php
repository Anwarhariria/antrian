<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // Create Tenants
        $tenant1 = \App\Models\Tenant::create([
            'name' => 'RS Sehat Selalu',
            'address' => 'Jl. Kesehatan No. 1',
            'phone' => '081234567890',
        ]);

        $tenant2 = \App\Models\Tenant::create([
            'name' => 'Bank Jaya Abadi',
            'address' => 'Jl. Keuangan No. 88',
            'phone' => '02198765432',
        ]);

        // Super Admin
        \App\Models\User::create([
            'name' => 'Super Admin',
            'email' => 'superadmin@example.com',
            'password' => bcrypt('password'), // password
            'role' => 'super_admin',
        ]);

        // Admin Tenant 1
        \App\Models\User::create([
            'name' => 'Admin RS',
            'email' => 'admin@example.com',
            'password' => bcrypt('password'),
            'role' => 'admin',
            'tenant_id' => $tenant1->id,
        ]);

        // Operator Tenant 1
        \App\Models\User::create([
            'name' => 'Operator Loket 1',
            'email' => 'operator@example.com',
            'password' => bcrypt('password'),
            'role' => 'operator',
            'tenant_id' => $tenant1->id,
        ]);
        // Create Services for RS Sehat Selalu
        $service1 = \App\Models\Service::create([
            'tenant_id' => $tenant1->id,
            'name' => 'Poli Umum',
            'prefix' => 'A',
            'digit_count' => 3,
            'is_active' => true,
        ]);

        $service2 = \App\Models\Service::create([
            'tenant_id' => $tenant1->id,
            'name' => 'Poli Gigi',
            'prefix' => 'B',
            'digit_count' => 3,
            'is_active' => true,
        ]);

        $service3 = \App\Models\Service::create([
            'tenant_id' => $tenant1->id,
            'name' => 'Laboratorium',
            'prefix' => 'C',
            'digit_count' => 3,
            'is_active' => true,
        ]);
        
        // Counter for Bank (Example)
        $serviceBank = \App\Models\Service::create([
            'tenant_id' => $tenant2->id,
            'name' => 'Teller',
            'prefix' => 'A',
            'digit_count' => 3,
            'is_active' => true,
        ]);

        // Create Counters for RS Sehat Selalu
        \App\Models\Counter::create([
            'tenant_id' => $tenant1->id,
            'service_id' => $service1->id,
            'name' => 'Ruang 1',
            'is_active' => true,
            'is_open' => true,
        ]);

        \App\Models\Counter::create([
            'tenant_id' => $tenant1->id,
            'service_id' => $service2->id, // Poli Gigi
            'name' => 'Ruang 2',
            'is_active' => true,
            'is_open' => true,
        ]);

        \App\Models\Counter::create([
            'tenant_id' => $tenant1->id,
            'service_id' => $service3->id, // Lab
            'name' => 'Ruang 3',
            'is_active' => true,
            'is_open' => true,
        ]);

        \App\Models\Counter::create([
            'tenant_id' => $tenant1->id,
            'service_id' => $service1->id, // Poli Umum again
            'name' => 'Ruang 4',
            'is_active' => true,
            'is_open' => false,
        ]);
        
         // Counter for Bank
         \App\Models\Counter::create([
             'tenant_id' => $tenant2->id,
             'service_id' => $serviceBank->id,
             'name' => 'Teller 1',
             'is_active' => true,
             'is_open' => true,
         ]);
    }
}
