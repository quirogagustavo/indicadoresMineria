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
        Schema::table('users', function (Blueprint $table) {
            $table->foreignId('empresa_minera_id')->nullable()->after('id')->constrained('empresas_mineras')->onDelete('cascade');
            $table->enum('rol', ['super_admin', 'admin_empresa', 'usuario'])->default('usuario')->after('email');
            
            // Índice para mejorar consultas
            $table->index('empresa_minera_id');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropForeign(['empresa_minera_id']);
            $table->dropColumn(['empresa_minera_id', 'rol']);
        });
    }
};
