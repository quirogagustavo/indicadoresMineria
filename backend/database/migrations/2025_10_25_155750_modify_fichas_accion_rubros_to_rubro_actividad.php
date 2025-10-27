<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('fichas_accion', function (Blueprint $table) {
            // Eliminar el campo rubros_economicos (JSON)
            $table->dropColumn('rubros_economicos');
            
            // Agregar campos rubro y actividad
            $table->string('rubro')->after('titulo');
            $table->string('actividad')->after('rubro');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('fichas_accion', function (Blueprint $table) {
            // Revertir: eliminar rubro y actividad
            $table->dropColumn(['rubro', 'actividad']);
            
            // Restaurar rubros_economicos
            $table->json('rubros_economicos')->after('titulo');
        });
    }
};
