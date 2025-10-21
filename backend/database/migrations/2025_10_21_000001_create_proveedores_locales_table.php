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
        Schema::create('proveedores_locales', function (Blueprint $table) {
            $table->id();
            $table->string('razon_social', 255);
            $table->string('cuit', 13)->unique();
            $table->string('domicilio', 255);
            $table->string('localidad', 100);
            $table->string('provincia', 100);
            $table->string('telefono', 50)->nullable();
            $table->string('email', 255)->nullable();
            $table->string('contacto', 255)->nullable();
            $table->text('rubro');
            $table->text('productos_servicios');
            // PostgreSQL no soporta ENUM nativo de la misma forma, usamos string con check constraint
            $table->string('certificacion_calidad', 10)->default('no');
            $table->string('tipo_certificacion', 255)->nullable();
            $table->decimal('facturacion_anual', 15, 2)->nullable();
            $table->integer('cantidad_empleados')->nullable();
            $table->text('experiencia_previa')->nullable();
            $table->string('estado', 20)->default('pendiente');
            $table->text('observaciones')->nullable();
            $table->timestamps();
            $table->softDeletes();
            
            // Índices
            $table->index('cuit');
            $table->index('localidad');
            $table->index('provincia');
            $table->index('estado');
        });
        
        // Check constraints para simular ENUM en PostgreSQL
        // Estos se ejecutan DESPUÉS de crear la tabla
        DB::statement("ALTER TABLE proveedores_locales ADD CONSTRAINT check_certificacion_calidad CHECK (certificacion_calidad IN ('si', 'no'))");
        DB::statement("ALTER TABLE proveedores_locales ADD CONSTRAINT check_estado CHECK (estado IN ('activo', 'inactivo', 'pendiente'))");
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('proveedores_locales');
    }
};
