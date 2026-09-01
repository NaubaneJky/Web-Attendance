<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class IzinSakit extends Model
{
    protected $table = 'izin_sakit';

    protected $fillable = [
        'siswa_id',
        'absensi_id',
        'jenis',
        'file_surat',
        'alasan',
        'status',
        'guru_id',
        'diproses_pada',
    ];

    protected $casts = [
        'diproses_pada' => 'datetime',
    ];

    public function siswa()
    {
        return $this->belongsTo(
            Siswa::class,
            'siswa_id'
        );
    }

    public function absensi()
    {
        return $this->belongsTo(
            Absensi::class,
            'absensi_id'
        );
    }

    public function guru()
    {
        return $this->belongsTo(
            Guru::class,
            'guru_id'
        );
    }
}