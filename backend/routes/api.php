<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\ProveedorLocalController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\ImportController;
use App\Http\Controllers\FichaAccionController;
use App\Http\Controllers\PoliticaContratacionController;
use App\Http\Controllers\CapacitacionController;
use App\Http\Controllers\EmpleadoController;
use App\Http\Controllers\EmpresaMineraController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\VerificacionEmpresaController;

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
Route::post('/register-with-company', [AuthController::class, 'registerWithCompany']);
Route::post('/login', [AuthController::class, 'login']);

// Rutas protegidas con autenticación
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);
});

// Rutas de verificación de empresas (solo super_admin)
Route::middleware('auth:sanctum')->prefix('verificacion')->group(function () {
    Route::get('/pendientes', [VerificacionEmpresaController::class, 'pendientes']);
    Route::get('/empresas', [VerificacionEmpresaController::class, 'index']);
    Route::post('/{id}/aprobar', [VerificacionEmpresaController::class, 'aprobar']);
    Route::post('/{id}/rechazar', [VerificacionEmpresaController::class, 'rechazar']);
    Route::post('/{id}/suspender', [VerificacionEmpresaController::class, 'suspender']);
    Route::post('/{id}/reactivar', [VerificacionEmpresaController::class, 'reactivar']);
});

// Rutas de empresas mineras (requieren autenticación)
Route::middleware('auth:sanctum')->prefix('empresas-mineras')->group(function () {
    Route::get('/', [EmpresaMineraController::class, 'index']);
    Route::get('/{id}', [EmpresaMineraController::class, 'show'])->where('id', '[0-9]+');
    Route::get('/{id}/estadisticas', [EmpresaMineraController::class, 'estadisticas']);
    Route::get('/{id}/usuarios', [UserController::class, 'porEmpresa']);
    
    // Operaciones de escritura requieren empresa activa
    Route::middleware('empresa.activa')->group(function () {
        Route::post('/', [EmpresaMineraController::class, 'store']);
        Route::put('/{id}', [EmpresaMineraController::class, 'update']);
        Route::delete('/{id}', [EmpresaMineraController::class, 'destroy']);
    });
});

// Rutas de gestión de usuarios (requieren autenticación)
Route::middleware('auth:sanctum')->prefix('usuarios')->group(function () {
    Route::get('/', [UserController::class, 'index']);
    Route::get('/{id}', [UserController::class, 'show'])->where('id', '[0-9]+');
    
    // Operaciones de escritura requieren empresa activa
    Route::middleware('empresa.activa')->group(function () {
        Route::post('/', [UserController::class, 'store']);
        Route::put('/{id}', [UserController::class, 'update']);
        Route::delete('/{id}', [UserController::class, 'destroy']);
        Route::post('/{id}/vincular-empresa', [UserController::class, 'vincularEmpresa']);
    });
});

// Rutas públicas de proveedores locales (solo lectura de opciones)
Route::prefix('proveedores-locales')->group(function () {
    Route::get('/localidades', [ProveedorLocalController::class, 'localidades']);
    Route::get('/rubros', [ProveedorLocalController::class, 'rubros']);
    Route::get('/categorias-bienes', [ProveedorLocalController::class, 'getCategoriasBienes']);
    Route::get('/categorias-servicios', [ProveedorLocalController::class, 'getCategoriasServicios']);
    Route::get('/categorias-arca', [ProveedorLocalController::class, 'categoriasArca']);
});

// Rutas protegidas de proveedores locales (requieren autenticación y empresa activa)
Route::middleware(['auth:sanctum', 'empresa.activa'])->prefix('proveedores-locales')->group(function () {
    // Rutas de listado y detalle
    Route::get('/', [ProveedorLocalController::class, 'index']);
    Route::get('/estadisticas', [ProveedorLocalController::class, 'estadisticas']);
    Route::get('/{id}', [ProveedorLocalController::class, 'show'])->where('id', '[0-9]+');
    
    // Rutas de importación
    Route::get('/csv-formato', [ImportController::class, 'formatoCsv']);
    Route::post('/importar', [ImportController::class, 'importarProveedores']);
    
    // Rutas CRUD
    Route::post('/', [ProveedorLocalController::class, 'store']);
    Route::put('/{id}', [ProveedorLocalController::class, 'update']);
    Route::delete('/{id}', [ProveedorLocalController::class, 'destroy']);
});

// Rutas públicas de fichas de acción (solo opciones)
Route::prefix('fichas-accion')->group(function () {
    Route::get('/rubros-economicos', [FichaAccionController::class, 'rubrosEconomicos']);
});

// Rutas protegidas de fichas de acción (requieren autenticación y empresa activa)
Route::middleware(['auth:sanctum', 'empresa.activa'])->prefix('fichas-accion')->group(function () {
    Route::get('/', [FichaAccionController::class, 'index']);
    Route::get('/{id}', [FichaAccionController::class, 'show'])->where('id', '[0-9]+');
    Route::post('/', [FichaAccionController::class, 'store']);
    Route::put('/{id}', [FichaAccionController::class, 'update']);
    Route::delete('/{id}', [FichaAccionController::class, 'destroy']);
    Route::post('/importar', [FichaAccionController::class, 'importarCSV']);
});

// Rutas protegidas de políticas de contratación (requieren autenticación y empresa activa)
Route::middleware(['auth:sanctum', 'empresa.activa'])->prefix('politicas-contratacion')->group(function () {
    Route::get('/', [PoliticaContratacionController::class, 'index']);
    Route::get('/{id}', [PoliticaContratacionController::class, 'show'])->where('id', '[0-9]+');
    Route::post('/', [PoliticaContratacionController::class, 'store']);
    Route::put('/{id}', [PoliticaContratacionController::class, 'update']);
    Route::delete('/{id}', [PoliticaContratacionController::class, 'destroy']);
});

// Rutas protegidas de capacitaciones (requieren autenticación y empresa activa)
Route::middleware(['auth:sanctum', 'empresa.activa'])->prefix('capacitaciones')->group(function () {
    Route::get('/', [CapacitacionController::class, 'index']);
    Route::get('/{id}', [CapacitacionController::class, 'show'])->where('id', '[0-9]+');
    Route::post('/', [CapacitacionController::class, 'store']);
    Route::put('/{id}', [CapacitacionController::class, 'update']);
    Route::delete('/{id}', [CapacitacionController::class, 'destroy']);
    Route::get('/{id}/descargar', [CapacitacionController::class, 'descargarArchivo']);
});

// Rutas protegidas de empleados (requieren autenticación y empresa activa)
Route::middleware(['auth:sanctum', 'empresa.activa'])->prefix('empleados')->group(function () {
    Route::get('/', [EmpleadoController::class, 'index']);
    Route::get('/{id}', [EmpleadoController::class, 'show'])->where('id', '[0-9]+');
    Route::post('/', [EmpleadoController::class, 'store']);
    Route::put('/{id}', [EmpleadoController::class, 'update']);
    Route::delete('/{id}', [EmpleadoController::class, 'destroy']);
});

// Si necesitas proteger las rutas con autenticación, descomenta:
// Route::middleware(['auth:sanctum'])->prefix('proveedores-locales')->group(function () {
//     Route::post('/', [ProveedorLocalController::class, 'store']);
//     Route::put('/{id}', [ProveedorLocalController::class, 'update']);
//     Route::delete('/{id}', [ProveedorLocalController::class, 'destroy']);
// });
