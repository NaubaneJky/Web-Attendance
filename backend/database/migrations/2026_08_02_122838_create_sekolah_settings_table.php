<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{

    public function up(): void
    {
        Schema::create('sekolah_settings', function (Blueprint $table) {

            $table->id();

            $table->string('nama_sekolah',100);

            // lokasi sekolah
            $table->decimal('latitude',11,8);

            $table->decimal('longitude',11,8);

            $table->unsignedInteger('radius_meter');


            // waktu absensi
            $table->time('jam_masuk');

            $table->time('batas_terlambat');

            $table->time('jam_pulang');


            // hari aktif sekolah
            $table->boolean('senin')->default(true);

            $table->boolean('selasa')->default(true);

            $table->boolean('rabu')->default(true);

            $table->boolean('kamis')->default(true);

            $table->boolean('jumat')->default(true);

            $table->boolean('sabtu')->default(false);

            $table->boolean('minggu')->default(false);


            $table->timestamps();

        });
    }


    public function down(): void
    {
        Schema::dropIfExists('sekolah_settings');
    }

};