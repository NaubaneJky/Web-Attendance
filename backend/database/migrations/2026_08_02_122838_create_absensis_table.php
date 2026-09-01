<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{

    public function up(): void
    {
        Schema::create('absensi', function (Blueprint $table) {

            $table->id();

            $table->foreignId('siswa_id')
                ->constrained('siswa')
                ->cascadeOnDelete();

            $table->foreignId('semester_id')
                ->constrained('semester');

            $table->date('tanggal');

            // ABSEN MASUK
            $table->datetime('jam_masuk')->nullable();

            $table->decimal('latitude_masuk', 10, 7)
                ->nullable();

            $table->decimal('longitude_masuk', 10, 7)
                ->nullable();

            $table->string('foto_masuk')
                ->nullable();


            // ABSEN PULANG
            $table->datetime('jam_pulang')->nullable();

            $table->decimal('latitude_pulang', 10, 7)
                ->nullable();

            $table->decimal('longitude_pulang', 10, 7)
                ->nullable();

            $table->string('foto_pulang')
                ->nullable();


            $table->enum('status', [
                'hadir',
                'terlambat',
                'izin',
                'sakit',
                'pulang_izin',
                'pulang_sakit',
                'alpa'
            ])->nullable();


            $table->timestamps();


            $table->unique([
                'siswa_id',
                'tanggal'
            ]);

        });
    }


    public function down(): void
    {
        Schema::dropIfExists('absensi');
    }

};