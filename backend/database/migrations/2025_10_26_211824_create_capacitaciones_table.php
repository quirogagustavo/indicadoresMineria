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
        Schema::create('capacitaciones', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->string('tematica');
            $table->integer('cantidad_asistentes');
            $table->decimal('horas_capacitacion', 8, 2);
            $table->enum('tipo_capacitacion', ['Obligatoria por norma', 'Mejora de capacidades']);
            $table->enum('impartida_por', ['Personal interno', 'Instituciones educativas', 'Consultores independientes']);
            $table->boolean('genera_certificacion');
            $table->string('archivo_adjunto')->nullable();
            $table->boolean('plan_12_meses');
            $table->boolean('acreditacion_oficial');
            $table->timestamps();
            $table->softDeletes();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('capacitaciones');
    }
};
