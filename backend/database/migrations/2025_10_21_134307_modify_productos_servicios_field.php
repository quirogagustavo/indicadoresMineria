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
            // Renombrar productos_servicios a categoria
            $table->renameColumn('productos_servicios', 'categoria');
            
            // Cambiar de text a varchar(255)
            $table->string('categoria', 255)->change();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('proveedores_locales', function (Blueprint $table) {
            // Volver a renombrar
            $table->renameColumn('categoria', 'productos_servicios');
            
            // Volver a text
            $table->text('productos_servicios')->change();
        });
    }
};
