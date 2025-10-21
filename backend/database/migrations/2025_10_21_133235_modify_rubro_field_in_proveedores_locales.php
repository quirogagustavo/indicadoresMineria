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
            // Cambiar tipo de rubro de text a varchar
            $table->string('rubro', 50)->change();
        });
        
        // Agregar constraint para rubro
        DB::statement("ALTER TABLE proveedores_locales ADD CONSTRAINT check_rubro CHECK (rubro IN ('Servicios', 'Bienes'))");
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // Eliminar constraint
        DB::statement('ALTER TABLE proveedores_locales DROP CONSTRAINT IF EXISTS check_rubro');
        
        Schema::table('proveedores_locales', function (Blueprint $table) {
            // Volver a text
            $table->text('rubro')->change();
        });
    }
};
