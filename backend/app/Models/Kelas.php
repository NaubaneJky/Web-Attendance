<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Kelas extends Model
{
    protected $table = 'kelas';

    protected $fillable = [
        'guru_id',
        'jurusan_id',
        'grade',
        'nomor_kelas',
        'tahun_ajaran',
        'status'
    ];

    // =====================================================
    // JURUSAN
    // =====================================================

    public function jurusan()
    {
        return $this->belongsTo(
            Jurusan::class,
            'jurusan_id'
        );
    }

    // =====================================================
    // GURU
    // =====================================================

    public function guru()
    {
        return $this->belongsTo(
            Guru::class,
            'guru_id'
        );
    }

    // =====================================================
    // SISWA
    // =====================================================

    public function siswa()
    {
        return $this->hasMany(
            Siswa::class,
            'kelas_id'
        );
    }
}