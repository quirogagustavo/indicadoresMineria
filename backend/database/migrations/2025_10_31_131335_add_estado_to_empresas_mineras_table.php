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
        Schema::table('empresas_mineras', function (Blueprint $table) {
            $table->enum('estado', ['pendiente_aprobacion', 'activo', 'rechazado', 'suspendido'])
                  ->default('pendiente_aprobacion')
                  ->after('email');
            $table->text('notas_verificacion')->nullable()->after('estado');
            $table->timestamp('fecha_aprobacion')->nullable()->after('notas_verificacion');
            $table->unsignedBigInteger('aprobado_por')->nullable()->after('fecha_aprobacion');
            
            // Relación con el usuario que aprobó
            $table->foreign('aprobado_por')->references('id')->on('users')->onDelete('set null');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('empresas_mineras', function (Blueprint $table) {
            $table->dropForeign(['aprobado_por']);
            $table->dropColumn(['estado', 'notas_verificacion', 'fecha_aprobacion', 'aprobado_por']);
        });
    }
};
