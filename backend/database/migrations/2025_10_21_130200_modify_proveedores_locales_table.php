<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('proveedores_locales', function (Blueprint $table) {
            // Eliminar columnas
            $table->dropColumn(['domicilio', 'provincia']);
            
            // Modificar la columna localidad para que sea más grande
            $table->string('localidad', 255)->change();
        });
        
        // Eliminar índice de provincia (ya no existe)
        DB::statement('DROP INDEX IF EXISTS proveedores_locales_provincia_index');
        
        // Agregar constraint para las opciones de localidad
        DB::statement("ALTER TABLE proveedores_locales ADD CONSTRAINT check_localidad_proveedores CHECK (localidad IN ('Proveedores Locales de la Comunidad', 'Proveedores Locales Provinciales', 'Proveedores del Resto de Argentina', 'Proveedores Extranjeros'))");
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // Eliminar constraint
        DB::statement('ALTER TABLE proveedores_locales DROP CONSTRAINT IF EXISTS check_localidad_proveedores');
        
        Schema::table('proveedores_locales', function (Blueprint $table) {
            // Restaurar columnas
            $table->string('domicilio', 255)->nullable();
            $table->string('provincia', 100)->nullable();
            
            // Volver localidad a su tamaño original
            $table->string('localidad', 100)->change();
            
            // Restaurar índice
            $table->index('provincia');
        });
    }
};
