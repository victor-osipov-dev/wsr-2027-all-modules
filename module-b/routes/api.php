<?php

use App\Http\Controllers\ApiController;
use Illuminate\Support\Facades\Route;
Route::post('/register', [ApiController::class, 'register']);
Route::post('/auth', [ApiController::class, 'login']);
Route::post('/webhook', [ApiController::class, 'webhook'])->name('api.webhook');
Route::middleware(['auth:sanctum', 'user'])->group(function () {
    Route::get('/recipes', [ApiController::class, 'recipes']);
    Route::get('/recipes/{id}', [ApiController::class, 'recipe']);
    Route::post('/favorites', [ApiController::class, 'favoriteStore']);
    Route::get('/favorites', [ApiController::class, 'favoriteIndex']);
    Route::delete('/favorites/{recipeId}', [ApiController::class, 'favoriteDestroy']);
    Route::post('/purchase', [ApiController::class, 'purchaseStore']);
    Route::get('/purchases', [ApiController::class, 'purchases']);
    Route::get('/purchase/{id}', [ApiController::class, 'purchaseShow']);
});
