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
            $table->enum('categoria_arca', ['A', 'B', 'C', 'D', 'E', 'F'])->nullable()->after('proveedor_principal');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('proveedores_locales', function (Blueprint $table) {
            $table->dropColumn('categoria_arca');
        });
    }
};
