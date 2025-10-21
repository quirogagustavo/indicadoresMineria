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
        Schema::table('proveedores_locales', function (Blueprint $table) {
            // Eliminar campos
            $table->dropColumn([
                'certificacion_calidad',
                'tipo_certificacion',
                'cantidad_empleados',
                'experiencia_previa',
                'observaciones'
            ]);
            
            // Agregar campo proveedor_principal
            $table->enum('proveedor_principal', ['si', 'no'])->default('no')->after('categoria');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('proveedores_locales', function (Blueprint $table) {
            // Restaurar campos eliminados
            $table->enum('certificacion_calidad', ['si', 'no'])->default('no');
            $table->string('tipo_certificacion')->nullable();
            $table->integer('cantidad_empleados')->nullable();
            $table->text('experiencia_previa')->nullable();
            $table->text('observaciones')->nullable();
            
            // Eliminar campo proveedor_principal
            $table->dropColumn('proveedor_principal');
        });
    }
};
