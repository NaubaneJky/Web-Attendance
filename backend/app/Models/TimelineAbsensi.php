<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class TimelineAbsensi extends Model
{
    protected $table = 'timeline_absensi';

    protected $fillable = [
        'absensi_id',
        'waktu',
        'keterangan',
    ];

    protected $casts = [
        'waktu' => 'datetime',
    ];

    public function absensi()
    {
        return $this->belongsTo(
            Absensi::class,
            'absensi_id'
        );
    }
}