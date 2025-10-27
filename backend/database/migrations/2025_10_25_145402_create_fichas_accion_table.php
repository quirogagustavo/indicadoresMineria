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
        Schema::create('fichas_accion', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->string('titulo');
            $table->json('rubros_economicos'); // Array de rubros seleccionados
            $table->string('area_responsable');
            $table->string('responsable_nombre');
            $table->string('responsable_cargo');
            $table->string('responsable_email');
            $table->string('responsable_telefono');
            $table->text('descripcion');
            $table->integer('tiempo_ejecucion_meses');
            $table->date('fecha_inicio')->nullable();
            $table->date('fecha_fin')->nullable();
            $table->text('metas_resultados');
            $table->decimal('presupuesto_estimado', 15, 2);
            $table->text('riesgos')->nullable();
            $table->timestamps();
            $table->softDeletes();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('fichas_accion');
    }
};
