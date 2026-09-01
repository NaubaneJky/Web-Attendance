<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Siswa extends Model
{
    protected $table = 'siswa';

    protected $fillable = [
        'user_id',
        'kelas_id',
        'nis',
        'nama_lengkap',
        'jenis_kelamin',
        'email',
        'no_hp',
        'alamat',
        'foto',
        'status'
    ];

    // =====================================================
    // USER
    // =====================================================

    public function user()
    {
        return $this->belongsTo(
            User::class,
            'user_id'
        );
    }

    // =====================================================
    // KELAS
    // =====================================================

    public function kelas()
    {
        return $this->belongsTo(
            Kelas::class,
            'kelas_id'
        );
    }

    
}