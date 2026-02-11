<?php
require 'vendor/autoload.php';

$app = require_once 'bootstrap/app.php';
$kernel = $app->make('Illuminate\Contracts\Console\Kernel');
$kernel->bootstrap();

use App\Models\User;

$users = User::all();
echo "Total users: " . $users->count() . "\n";
foreach ($users as $user) {
    echo "ID: {$user->id}, Name: {$user->name}, Email: {$user->email}, Role: {$user->role}\n";
}

// Test password
if ($users->count() > 0) {
    $testUser = $users->first();
    echo "\nTesting password hash for {$testUser->email}:\n";
    echo "Password hash: " . $testUser->password . "\n";
    
    // Test if password matches
    $testPassword = 'password';
    $matches = \Illuminate\Support\Facades\Hash::check($testPassword, $testUser->password);
    echo "Does 'password' match? " . ($matches ? "YES" : "NO") . "\n";
}
