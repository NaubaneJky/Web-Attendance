<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Absensi extends Model
{
    protected $table = 'absensi';

    protected $fillable = [
        'siswa_id',
        'semester_id',
        'tanggal',
        'jam_masuk',
        'jam_pulang',
        'status',

        'latitude_masuk',
        'longitude_masuk',
        'foto_masuk',

        'latitude_pulang',
        'longitude_pulang',
        'foto_pulang'
    ];

    public function siswa()
    {
        return $this->belongsTo(Siswa::class);
    }

    public function timeline()
    {
        return $this->hasMany(
            TimelineAbsensi::class,
            'absensi_id'
        );
    }
}