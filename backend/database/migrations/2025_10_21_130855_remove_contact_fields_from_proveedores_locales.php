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
            $table->dropColumn(['telefono', 'email', 'contacto']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('proveedores_locales', function (Blueprint $table) {
            $table->string('telefono', 50)->nullable();
            $table->string('email', 255)->nullable();
            $table->string('contacto', 255)->nullable();
        });
    }
};
