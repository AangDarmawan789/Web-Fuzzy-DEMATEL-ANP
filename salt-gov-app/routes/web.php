<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\FuzzyDematelAnpController;

Route::get('/', function () {
    return view('welcome');
});

Route::get('/dashboard', [FuzzyDematelAnpController::class, 'index']);

Route::post('/api/dematel-anp/calculate', [FuzzyDematelAnpController::class, 'calculate'])
    ->withoutMiddleware([\Illuminate\Foundation\Http\Middleware\VerifyCsrfToken::class]);

