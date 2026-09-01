<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Semester extends Model
{
    protected $table = 'semester';

    protected $fillable = [
        'nama_semester',
        'tanggal_mulai',
        'tanggal_selesai',
        'aktif'
    ];
}
