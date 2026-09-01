<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class SekolahSetting extends Model
{
    protected $table = 'sekolah_settings';

    protected $fillable = [
        'nama_sekolah',
        'latitude',
        'longitude',
        'radius_meter',
        'jam_masuk',
        'batas_terlambat',
        'jam_pulang',
        'senin',
        'selasa',
        'rabu',
        'kamis',
        'jumat',
        'sabtu',
        'minggu'
    ];
}