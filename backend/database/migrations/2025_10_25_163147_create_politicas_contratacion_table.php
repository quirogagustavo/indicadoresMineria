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
        Schema::create('politicas_contratacion', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->boolean('igualdad_genero')->default(false);
            $table->boolean('conciliacion_trabajo_familia')->default(false);
            $table->boolean('lucha_discriminacion')->default(false);
            $table->boolean('profesionalizacion_capacitacion')->default(false);
            $table->boolean('gestion_compliance')->default(false);
            $table->boolean('inclusion_zona_influencia')->default(false);
            $table->text('observaciones')->nullable();
            $table->timestamps();
            $table->softDeletes();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('politicas_contratacion');
    }
};
