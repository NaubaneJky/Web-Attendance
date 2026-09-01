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
        Schema::create('kelas', function (Blueprint $table) {

            $table->id();

            $table->foreignId('guru_id')
                ->nullable()
                ->constrained('guru')
                ->nullOnDelete();

            $table->foreignId('jurusan_id')
                ->constrained('jurusan');

            $table->enum('grade',[
                '10',
                '11',
                '12'
            ]);

            $table->unsignedTinyInteger('nomor_kelas');

            $table->string('tahun_ajaran',20);

            $table->enum('status',[
                'aktif',
                'lulus'
            ]);

            $table->timestamps();

            $table->unique([
                'jurusan_id',
                'grade',
                'nomor_kelas',
                'tahun_ajaran'
            ]);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('kelas');
    }
};
