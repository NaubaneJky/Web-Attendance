<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Siswa;
use App\Models\Guru;
use App\Models\Kelas;
use App\Models\Jurusan;
use App\Models\Semester;
use App\Models\HariLibur;
use App\Models\SekolahSetting;
use App\Models\Absensi;
use App\Models\IzinSakit;
use Carbon\Carbon;

class DashboardController extends Controller
{
    public function index()
    {
        try {
            /*
            |--------------------------------------------------------------------------
            | USER LOGIN
            |--------------------------------------------------------------------------
            */

            $user = auth()->user();

            if (!$user) {
                return response()->json([
                    'success' => false,
                    'message' => 'Unauthenticated'
                ], 401);
            }


            /*
            |--------------------------------------------------------------------------
            | STATISTIK
            |--------------------------------------------------------------------------
            */

            $jumlahSiswa = Siswa::count();

            $jumlahGuru = Guru::count();

            $jumlahKelas = Kelas::count();

            $jumlahJurusan = Jurusan::count();

            $jumlahHariLibur = HariLibur::count();


            /*
            |--------------------------------------------------------------------------
            | SEMESTER AKTIF
            |--------------------------------------------------------------------------
            */

            $semesterAktif = Semester::where(
                'aktif',
                true
            )->first();


            /*
            |--------------------------------------------------------------------------
            | SEKOLAH
            |--------------------------------------------------------------------------
            */

            $sekolah = SekolahSetting::first();


            /*
            |--------------------------------------------------------------------------
            | JURUSAN
            |--------------------------------------------------------------------------
            */

            $jurusan = Jurusan::orderBy(
                'id',
                'asc'
            )->get();


            /*
            |--------------------------------------------------------------------------
            | DATA KHUSUS SISWA LOGIN
            |--------------------------------------------------------------------------
            */

            $siswa = null;
            $kelas = null;
            $guru = null;
            $jurusanSiswa = null;
            $absensiHariIni = null;
            $izinHariIni = null;


            if ($user->role === 'siswa') {

                $siswa = Siswa::with([
                    'kelas.jurusan',
                    'kelas.guru'
                ])
                    ->where(
                        'user_id',
                        $user->id
                    )
                    ->first();


                if ($siswa) {

                    $kelas = $siswa->kelas;

                    if ($kelas) {

                        /*
                         * Ambil guru/wali kelas.
                         * Sesuaikan relasi jika nama relasi di model berbeda.
                         */

                        $guru = $kelas->guru;

                        $jurusanSiswa =
                            $kelas->jurusan;
                    }


                    /*
                    |--------------------------------------------------------------------------
                    | ABSENSI HARI INI
                    |--------------------------------------------------------------------------
                    */

                    $absensiHariIni = Absensi::where(
                        'siswa_id',
                        $siswa->id
                    )
                        ->whereDate(
                            'tanggal',
                            today()
                        )
                        ->first();


                    /*
                    |--------------------------------------------------------------------------
                    | IZIN HARI INI
                    |--------------------------------------------------------------------------
                    */

                    $izinHariIni = IzinSakit::where(
                        'siswa_id',
                        $siswa->id
                    )
                        ->whereDate(
                            'created_at',
                            today()
                        )
                        ->latest()
                        ->first();
                }
            }


            /*
            |--------------------------------------------------------------------------
            | STATUS ABSENSI
            |--------------------------------------------------------------------------
            */

            $statusAbsensi = 'belum_absen';

            if ($izinHariIni) {

                if ($izinHariIni->status === 'disetujui') {

                    $statusAbsensi =
                        strtolower(
                            $izinHariIni->jenis
                        );

                } elseif ($izinHariIni->status === 'pending') {

                    $statusAbsensi =
                        'menunggu_persetujuan';
                }
            }

            if ($absensiHariIni) {

                $statusDatabase =
                    strtolower(
                        trim(
                            (string) $absensiHariIni->status
                        )
                    );


                if (
                    $statusDatabase === 'hadir' ||
                    $statusDatabase === 'terlambat'
                ) {

                    $statusAbsensi = 'hadir';

                } elseif (
                    $statusDatabase === 'sakit' ||
                    $statusDatabase === 'pulang_sakit'
                ) {

                    $statusAbsensi = 'sakit';

                } elseif (
                    $statusDatabase === 'izin' ||
                    $statusDatabase === 'pulang_izin'
                ) {

                    $statusAbsensi = 'izin';

                } elseif (
                    $statusDatabase === 'alpa' ||
                    $statusDatabase === 'alpha'
                ) {

                    $statusAbsensi = 'alpa';
                }
            }


            /*
            |--------------------------------------------------------------------------
            | RESPONSE
            |--------------------------------------------------------------------------
            */

            return response()->json([

                'success' => true,

                'statistik' => [

                    'siswa' => $jumlahSiswa,

                    'guru' => $jumlahGuru,

                    'kelas' => $jumlahKelas,

                    'jurusan' => $jumlahJurusan,

                    'hari_libur' => $jumlahHariLibur

                ],


                /*
                |--------------------------------------------------------------------------
                | SEKOLAH
                |--------------------------------------------------------------------------
                */

                'sekolah' => $sekolah,


                /*
                |--------------------------------------------------------------------------
                | SEMESTER
                |--------------------------------------------------------------------------
                */

                'semester' => $semesterAktif,


                /*
                |--------------------------------------------------------------------------
                | SEMUA JURUSAN
                |--------------------------------------------------------------------------
                */

                'jurusan' => $jurusan,


                /*
                |--------------------------------------------------------------------------
                | DATA SISWA
                |--------------------------------------------------------------------------
                */

                'siswa' => $siswa,


                /*
                |--------------------------------------------------------------------------
                | KELAS SISWA
                |--------------------------------------------------------------------------
                */

                'kelas_saya' => $kelas,


                /*
                |--------------------------------------------------------------------------
                | GURU / WALI
                |--------------------------------------------------------------------------
                */

                'guru_saya' => $guru,


                /*
                |--------------------------------------------------------------------------
                | JURUSAN SISWA
                |--------------------------------------------------------------------------
                */

                'jurusan_saya' => $jurusanSiswa,


                /*
                |--------------------------------------------------------------------------
                | ABSENSI HARI INI
                |--------------------------------------------------------------------------
                */

                'absensi_hari_ini' => $absensiHariIni,


                /*
                |--------------------------------------------------------------------------
                | IZIN HARI INI
                |--------------------------------------------------------------------------
                */

                'izin_hari_ini' => $izinHariIni,


                /*
                |--------------------------------------------------------------------------
                | STATUS
                |--------------------------------------------------------------------------
                */

                'status_absensi' => $statusAbsensi

            ]);

        } catch (\Throwable $e) {

            \Log::error(
                'Gagal mengambil dashboard',
                [
                    'user_id' => auth()->id(),
                    'message' => $e->getMessage(),
                    'file' => $e->getFile(),
                    'line' => $e->getLine()
                ]
            );


            return response()->json([

                'success' => false,

                'message' =>
                    'Gagal mengambil data dashboard.',

                'error' =>
                    config('app.debug')
                        ? $e->getMessage()
                        : null

            ], 500);
        }
    }
}