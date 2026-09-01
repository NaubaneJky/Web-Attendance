<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\SekolahSetting;
use Illuminate\Http\Request;

class SekolahSettingController extends Controller
{
    // =====================================================
    // TAMPILKAN SETTING SEKOLAH
    // =====================================================

    public function index()
    {
        $setting = SekolahSetting::first();

        if (!$setting) {
            return response()->json([
                'message' => 'Pengaturan sekolah belum tersedia.',
                'data' => null
            ], 404);
        }

        return response()->json([
            'data' => $setting
        ]);
    }


    // =====================================================
    // SIMPAN / UPDATE SETTING
    // =====================================================

    public function update(Request $request)
    {
        $validated = $request->validate([

            'nama_sekolah' => 'required|string|max:255',

            'latitude' => 'required|numeric',
            'longitude' => 'required|numeric',
            'radius_meter' => 'required|integer|min:1',

            'jam_masuk' => 'required|date_format:H:i',

            // FIX: batas_terlambat wajib SETELAH jam_masuk.
            // Kalau tidak divalidasi, admin bisa memasukkan
            // batas_terlambat <= jam_masuk, yang akan membuat
            // status "hadir" vs "terlambat" di AbsensiController
            // jadi tidak masuk akal (semua siswa langsung
            // dianggap terlambat, atau sebaliknya).
            'batas_terlambat' => [
                'required',
                'date_format:H:i',
                'after:jam_masuk'
            ],

            // FIX: jam_pulang wajib SETELAH batas_terlambat.
            // Ini yang menjamin logika "belum_absen" (sebelum
            // jam_pulang) baru berubah otomatis menjadi "alpa"
            // (sesudah jam_pulang) di AbsensiController benar-
            // benar berjalan sesuai urutan waktu yang masuk akal.
            // Tanpa validasi ini, kalau jam_pulang <= jam_masuk,
            // sistem bisa langsung menandai semua siswa alpa
            // sebelum mereka sempat absen masuk.
            'jam_pulang' => [
                'required',
                'date_format:H:i',
                'after:batas_terlambat'
            ],

            'senin' => 'sometimes|boolean',
            'selasa' => 'sometimes|boolean',
            'rabu' => 'sometimes|boolean',
            'kamis' => 'sometimes|boolean',
            'jumat' => 'sometimes|boolean',
            'sabtu' => 'sometimes|boolean',
            'minggu' => 'sometimes|boolean',

        ], [

            'batas_terlambat.after' =>
                'Batas terlambat harus lebih besar dari jam masuk.',

            'jam_pulang.after' =>
                'Jam pulang harus lebih besar dari batas terlambat.',

        ]);


        $setting = SekolahSetting::first();


        if (!$setting) {

            $setting = SekolahSetting::create(
                $validated
            );

        } else {

            $setting->update(
                $validated
            );

        }


        return response()->json([
            'message' => 'Pengaturan sekolah berhasil disimpan',
            'data' => $setting->fresh()
        ]);
    }
}