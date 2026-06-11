<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return response()->json([
        'message' => 'Welcome to LADOR Luxury Store REST API backend',
        'status' => 'online',
        'version' => '1.0'
    ]);
});
