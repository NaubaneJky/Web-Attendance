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
        Schema::create('izin_sakit', function (Blueprint $table) {

            $table->id();

            $table->foreignId('siswa_id')
            ->constrained('siswa')
            ->cascadeOnDelete();

            $table->foreignId('absensi_id')
            ->nullable()
            ->constrained('absensi')
            ->cascadeOnDelete();

            $table->enum('jenis', [
                'izin',
                'sakit'
            ]);
    
            $table->string('file_surat');

            $table->text('alasan')->nullable();

            $table->enum('status', [
                'pending',
                'disetujui',
                'ditolak'
            ])->default('pending');

            $table->foreignId('guru_id')
                ->nullable()
                ->constrained('guru')
                ->nullOnDelete();

            $table->datetime('diproses_pada')
                ->nullable();

            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('izin_sakit');
    }
};
