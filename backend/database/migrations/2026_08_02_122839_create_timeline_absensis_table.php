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
        Schema::create('timeline_absensi', function (Blueprint $table) {

            $table->id();

            $table->foreignId('absensi_id')
                ->constrained('absensi')
                ->cascadeOnDelete();

            $table->datetime('waktu');

            $table->string('keterangan',100);

            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('timeline_absensi');
    }
};
