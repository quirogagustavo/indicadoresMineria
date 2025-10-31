#!/usr/bin/env php
<?php

/**
 * Script para vincular usuarios con empresas mineras
 * Uso: php vincular-usuario.php
 */

// Cargar autoload de Laravel
require __DIR__ . '/backend/vendor/autoload.php';

$app = require_once __DIR__ . '/backend/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\User;
use App\Models\EmpresaMinera;

echo "\n";
echo "🔗 VINCULAR USUARIO CON EMPRESA MINERA\n";
echo "======================================\n\n";

// Listar empresas
echo "📋 Empresas Mineras Disponibles:\n";
echo "--------------------------------\n";
$empresas = EmpresaMinera::all();
if ($empresas->isEmpty()) {
    echo "❌ No hay empresas creadas.\n";
    echo "💡 Primero debes crear una empresa usando el script setup-super-admin.sh\n\n";
    exit(1);
}

foreach ($empresas as $empresa) {
    echo sprintf("[%d] %s (CUIT: %s) - %s\n", 
        $empresa->id, 
        $empresa->nombre, 
        $empresa->cuit,
        $empresa->localidad
    );
}

// Listar usuarios
echo "\n👥 Usuarios Existentes:\n";
echo "----------------------\n";
$users = User::all();
if ($users->isEmpty()) {
    echo "❌ No hay usuarios creados.\n\n";
    exit(1);
}

foreach ($users as $user) {
    $empresaInfo = $user->empresaMinera ? 
        " → Empresa: {$user->empresaMinera->nombre}" : 
        " → Sin empresa";
    echo sprintf("[%d] %s (%s) - Rol: %s%s\n", 
        $user->id,
        $user->name,
        $user->email,
        $user->rol ?? 'usuario',
        $empresaInfo
    );
}

echo "\n";
echo "Ingrese el ID del usuario a vincular (o 'n' para crear nuevo): ";
$userIdInput = trim(fgets(STDIN));

if (strtolower($userIdInput) === 'n') {
    // Crear nuevo usuario
    echo "\n📝 CREAR NUEVO USUARIO\n";
    echo "---------------------\n";
    
    echo "Nombre completo: ";
    $name = trim(fgets(STDIN));
    
    echo "Email: ";
    $email = trim(fgets(STDIN));
    
    echo "Contraseña: ";
    $password = trim(fgets(STDIN));
    
    echo "ID de la empresa: ";
    $empresaId = trim(fgets(STDIN));
    
    echo "Rol (super_admin/admin_empresa/usuario) [usuario]: ";
    $rol = trim(fgets(STDIN));
    if (empty($rol)) {
        $rol = 'usuario';
    }
    
    try {
        $user = User::create([
            'name' => $name,
            'email' => $email,
            'password' => bcrypt($password),
            'empresa_minera_id' => $empresaId,
            'rol' => $rol
        ]);
        
        echo "\n✅ Usuario creado exitosamente!\n";
        echo "   ID: {$user->id}\n";
        echo "   Nombre: {$user->name}\n";
        echo "   Email: {$user->email}\n";
        echo "   Rol: {$user->rol}\n";
        echo "   Empresa: {$user->empresaMinera->nombre}\n\n";
    } catch (\Exception $e) {
        echo "\n❌ Error al crear usuario: {$e->getMessage()}\n\n";
        exit(1);
    }
} else {
    // Actualizar usuario existente
    $userId = intval($userIdInput);
    $user = User::find($userId);
    
    if (!$user) {
        echo "❌ Usuario no encontrado.\n\n";
        exit(1);
    }
    
    echo "\n📝 Actualizando: {$user->name} ({$user->email})\n";
    echo "---------------------------------------------\n";
    
    echo "ID de la empresa: ";
    $empresaId = trim(fgets(STDIN));
    
    echo "Rol (super_admin/admin_empresa/usuario) [{$user->rol}]: ";
    $rol = trim(fgets(STDIN));
    if (empty($rol)) {
        $rol = $user->rol ?? 'usuario';
    }
    
    try {
        $user->empresa_minera_id = $empresaId;
        $user->rol = $rol;
        $user->save();
        
        echo "\n✅ Usuario actualizado exitosamente!\n";
        echo "   Nombre: {$user->name}\n";
        echo "   Email: {$user->email}\n";
        echo "   Rol: {$user->rol}\n";
        echo "   Empresa: {$user->empresaMinera->nombre}\n\n";
    } catch (\Exception $e) {
        echo "\n❌ Error al actualizar usuario: {$e->getMessage()}\n\n";
        exit(1);
    }
}

echo "✨ Proceso completado!\n\n";
