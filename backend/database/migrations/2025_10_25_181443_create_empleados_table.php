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
        Schema::create('empleados', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->string('nombre_completo');
            $table->string('cuit', 13)->unique();
            $table->enum('origen_empleado', [
                'Empleado Local de la Comunidad',
                'Empleado Local de la Provincia de San Juan',
                'Empleado del Resto de Argentina',
                'Empleado Extranjero'
            ]);
            $table->string('codigo_postal', 10)->nullable();
            $table->integer('anio_nacimiento');
            $table->enum('genero', ['Femenino', 'Masculino', 'Otro']);
            $table->enum('nivel_educativo', [
                'Sin instrucción formal - Primaria incompleta',
                'Primaria completa',
                'Secundaria incompleta',
                'Secundaria completa',
                'Terciario incompleto',
                'Terciario completo',
                'Universitario incompleto',
                'Universitario completo (grado)',
                'Posgrado incompleto (especialización, maestría, doctorado)',
                'Posgrado completo (especialización, maestría, doctorado)'
            ]);
            $table->enum('jerarquia_empresa', [
                'Operarias',
                'Personal técnico - profesional no jerárquico',
                'Administrativo',
                'Personal jerárquico'
            ]);
            $table->timestamps();
            $table->softDeletes();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('empleados');
    }
};
