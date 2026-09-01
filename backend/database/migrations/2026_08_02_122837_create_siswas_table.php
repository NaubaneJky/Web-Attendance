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
        Schema::create('siswa', function (Blueprint $table) {

            $table->id();

            $table->foreignId('user_id')
                ->constrained()
                ->cascadeOnDelete();

            $table->foreignId('kelas_id')
                ->constrained('kelas');

            $table->string('nis',20)->unique();

            $table->string('nama_lengkap',100);

            $table->enum('jenis_kelamin',['L','P']);

            $table->string('email')->nullable();

            $table->string('no_hp',15)->nullable();

            $table->text('alamat')->nullable();

            $table->string('foto')->nullable();

            $table->enum('status',[
                'aktif',
                'lulus'
            ])->default('aktif');

            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('siswa');
    }
};
