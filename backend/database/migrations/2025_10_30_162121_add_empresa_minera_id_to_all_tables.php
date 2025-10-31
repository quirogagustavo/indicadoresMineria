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
        // Agregar empresa_minera_id a proveedores_locales
        Schema::table('proveedores_locales', function (Blueprint $table) {
            $table->foreignId('empresa_minera_id')->nullable()->after('id')->constrained('empresas_mineras')->onDelete('cascade');
            $table->index('empresa_minera_id');
        });

        // Agregar empresa_minera_id a fichas_accion
        Schema::table('fichas_accion', function (Blueprint $table) {
            $table->foreignId('empresa_minera_id')->nullable()->after('id')->constrained('empresas_mineras')->onDelete('cascade');
            $table->index('empresa_minera_id');
        });

        // Agregar empresa_minera_id a politicas_contratacion
        Schema::table('politicas_contratacion', function (Blueprint $table) {
            $table->foreignId('empresa_minera_id')->nullable()->after('id')->constrained('empresas_mineras')->onDelete('cascade');
            $table->index('empresa_minera_id');
        });

        // Agregar empresa_minera_id a capacitaciones
        Schema::table('capacitaciones', function (Blueprint $table) {
            $table->foreignId('empresa_minera_id')->nullable()->after('id')->constrained('empresas_mineras')->onDelete('cascade');
            $table->index('empresa_minera_id');
        });

        // Agregar empresa_minera_id a empleados
        Schema::table('empleados', function (Blueprint $table) {
            $table->foreignId('empresa_minera_id')->nullable()->after('id')->constrained('empresas_mineras')->onDelete('cascade');
            $table->index('empresa_minera_id');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // Eliminar empresa_minera_id de proveedores_locales
        Schema::table('proveedores_locales', function (Blueprint $table) {
            $table->dropForeign(['empresa_minera_id']);
            $table->dropColumn('empresa_minera_id');
        });

        // Eliminar empresa_minera_id de fichas_accion
        Schema::table('fichas_accion', function (Blueprint $table) {
            $table->dropForeign(['empresa_minera_id']);
            $table->dropColumn('empresa_minera_id');
        });

        // Eliminar empresa_minera_id de politicas_contratacion
        Schema::table('politicas_contratacion', function (Blueprint $table) {
            $table->dropForeign(['empresa_minera_id']);
            $table->dropColumn('empresa_minera_id');
        });

        // Eliminar empresa_minera_id de capacitaciones
        Schema::table('capacitaciones', function (Blueprint $table) {
            $table->dropForeign(['empresa_minera_id']);
            $table->dropColumn('empresa_minera_id');
        });

        // Eliminar empresa_minera_id de empleados
        Schema::table('empleados', function (Blueprint $table) {
            $table->dropForeign(['empresa_minera_id']);
            $table->dropColumn('empresa_minera_id');
        });
    }
};
