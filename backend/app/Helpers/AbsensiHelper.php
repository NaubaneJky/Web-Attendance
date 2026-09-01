<?php

namespace App\Helpers;

use App\Models\SekolahSetting;
use Carbon\Carbon;

class AbsensiHelper
{

    public static function cekHariAktif()
    {
        $setting = SekolahSetting::first();

        $hari = Carbon::now()->dayOfWeek;

        $hariAktif = [
            1 => 'senin',
            2 => 'selasa',
            3 => 'rabu',
            4 => 'kamis',
            5 => 'jumat',
            6 => 'sabtu',
            0 => 'minggu',
        ];

        return $setting->{$hariAktif[$hari]};
    }



    public static function cekJamMasuk()
    {

        $setting = SekolahSetting::first();

        $sekarang = Carbon::now()->format('H:i:s');


        if($sekarang < $setting->jam_masuk){

            return [
                'boleh'=>false,
                'message'=>'Belum masuk jam absensi'
            ];

        }


        return [
            'boleh'=>true
        ];

    }



    public static function cekJamPulang()
    {

        $setting = SekolahSetting::first();

        $sekarang = Carbon::now()->format('H:i:s');


        if($sekarang < $setting->jam_pulang){

            return [
                'boleh'=>false,
                'message'=>'Belum waktunya pulang'
            ];

        }


        return [
            'boleh'=>true
        ];

    }

}