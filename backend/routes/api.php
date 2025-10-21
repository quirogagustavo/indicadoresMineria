<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\ProveedorLocalController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\ImportController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Here is where you can register API routes for your application. These
| routes are loaded by the RouteServiceProvider and all of them will
| be assigned to the "api" middleware group. Make something great!
|
*/

// Rutas de autenticación públicas
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

// Rutas protegidas con autenticación
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);
});

// Rutas públicas de proveedores locales (solo lectura)
Route::prefix('proveedores-locales')->group(function () {
    Route::get('/', [ProveedorLocalController::class, 'index']);
    Route::get('/estadisticas', [ProveedorLocalController::class, 'estadisticas']);
    Route::get('/localidades', [ProveedorLocalController::class, 'localidades']);
    Route::get('/rubros', [ProveedorLocalController::class, 'rubros']);
    Route::get('/categorias-bienes', [ProveedorLocalController::class, 'getCategoriasBienes']);
    Route::get('/categorias-servicios', [ProveedorLocalController::class, 'getCategoriasServicios']);
    Route::get('/categorias-arca', [ProveedorLocalController::class, 'categoriasArca']);
    Route::get('/{id}', [ProveedorLocalController::class, 'show'])->where('id', '[0-9]+');
});

// Rutas protegidas de proveedores locales (requieren autenticación)
Route::middleware('auth:sanctum')->prefix('proveedores-locales')->group(function () {
    // Rutas de importación (deben ir antes de las rutas con parámetros)
    Route::get('/csv-formato', [ImportController::class, 'formatoCsv']);
    Route::post('/importar', [ImportController::class, 'importarProveedores']);
    
    // Rutas CRUD
    Route::post('/', [ProveedorLocalController::class, 'store']);
    Route::put('/{id}', [ProveedorLocalController::class, 'update']);
    Route::delete('/{id}', [ProveedorLocalController::class, 'destroy']);
});

// Si necesitas proteger las rutas con autenticación, descomenta:
// Route::middleware(['auth:sanctum'])->prefix('proveedores-locales')->group(function () {
//     Route::post('/', [ProveedorLocalController::class, 'store']);
//     Route::put('/{id}', [ProveedorLocalController::class, 'update']);
//     Route::delete('/{id}', [ProveedorLocalController::class, 'destroy']);
// });
