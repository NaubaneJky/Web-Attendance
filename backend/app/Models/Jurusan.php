<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Jurusan extends Model
{
    protected $table = 'jurusan';

    protected $fillable = [
        'kode_jurusan',
        'nama_jurusan',
        'jumlah_kelas',
        'status'
    ];

    public function kelas()
    {
        return $this->hasMany(Kelas::class);
    }
}