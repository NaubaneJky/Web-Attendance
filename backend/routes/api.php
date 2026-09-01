<?php

use Illuminate\Support\Facades\Route;

// Controllers
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\JurusanController;
use App\Http\Controllers\Api\GuruController;
use App\Http\Controllers\Api\GuruSiswaController;
use App\Http\Controllers\Api\KelasController;
use App\Http\Controllers\Api\SiswaController;
use App\Http\Controllers\Api\AbsensiController;
use App\Http\Controllers\Api\IzinSakitController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\SemesterController;
use App\Http\Controllers\Api\HariLiburController;
use App\Http\Controllers\Api\SekolahSettingController;
use App\Http\Controllers\Api\ProfileController;
use App\Http\Controllers\Api\TimelineController;


/*
|--------------------------------------------------------------------------
| AUTHENTICATION
|--------------------------------------------------------------------------
*/

Route::post(
    '/login',
    [AuthController::class, 'login']
);


/*
|--------------------------------------------------------------------------
| AUTHENTICATED ROUTES
|--------------------------------------------------------------------------
*/

Route::middleware('auth:sanctum')->group(function () {

    /*
    |--------------------------------------------------------------------------
    | AUTH / LOGOUT
    |--------------------------------------------------------------------------
    */

    Route::post(
        '/logout',
        [AuthController::class, 'logout']
    );


    /*
    |--------------------------------------------------------------------------
    | PROFILE
    |--------------------------------------------------------------------------
    */

    Route::get(
        '/profile',
        [ProfileController::class, 'show']
    );

    Route::put(
        '/profile',
        [ProfileController::class, 'update']
    );


    /*
    |--------------------------------------------------------------------------
    | JURUSAN
    |--------------------------------------------------------------------------
    */

    Route::apiResource(
        'jurusan',
        JurusanController::class
    );

    Route::post(
        '/jurusan/{jurusan}/generate-kelas',
        [JurusanController::class, 'generateKelas']
    );


    /*
    |--------------------------------------------------------------------------
    | GURU - SISWA
    |--------------------------------------------------------------------------
    */

    Route::prefix('guru')->group(function () {

        Route::get(
            '/siswa',
            [GuruSiswaController::class, 'index']
        );

        Route::get(
            '/siswa/{siswa}',
            [GuruSiswaController::class, 'show']
        );

        Route::put(
            '/siswa/{siswa}',
            [GuruSiswaController::class, 'update']
        );

        Route::post(
            '/siswa/{siswa}/reset-password',
            [GuruSiswaController::class, 'resetPassword']
        );

        Route::put(
            '/siswa/{siswa}/reset-password',
            [SiswaController::class, 'resetPassword']
        );
    });


    /*
    |--------------------------------------------------------------------------
    | GURU
    |--------------------------------------------------------------------------
    */

    Route::apiResource(
        'guru',
        GuruController::class
    );

    Route::post(
        '/guru/{guru}/assign-kelas',
        [GuruController::class, 'assignKelas']
    );


    /*
    |--------------------------------------------------------------------------
    | KELAS
    |--------------------------------------------------------------------------
    */

    Route::apiResource(
        'kelas',
        KelasController::class
    );

    Route::get(
        '/kelas-unassigned',
        [KelasController::class, 'unassigned']
    );

    // Kelas yang diampu guru yang sedang login
    Route::get(
        '/kelas-saya',
        [KelasController::class, 'kelasSaya']
    );

    // Kelas siswa yang sedang login
    Route::get(
        '/kelas-siswa',
        [KelasController::class, 'kelasSiswa']
    );


    /*
    |--------------------------------------------------------------------------
    | SISWA
    |--------------------------------------------------------------------------
    */

    Route::apiResource(
        'siswa',
        SiswaController::class
    );


    /*
    |--------------------------------------------------------------------------
    | ABSENSI
    |--------------------------------------------------------------------------
    */

    Route::post(
        '/absensi/masuk',
        [AbsensiController::class, 'masuk']
    );

    Route::post(
        '/absensi/pulang',
        [AbsensiController::class, 'pulang']
    );

    Route::get(
        '/absensi/detail-hari-ini',
        [AbsensiController::class, 'detailHariIni']
    );

    Route::get(
        '/timeline-hari-ini',
        [AbsensiController::class, 'timelineHariIni']
    );

    Route::get(
        '/absensi/histori',
        [AbsensiController::class, 'histori']
    );

    Route::get(
        '/absensi/guru',
        [AbsensiController::class, 'absensiGuru']
    );

    /*
    |--------------------------------------------------------------------------
    | Timeline
    |--------------------------------------------------------------------------
    */

    Route::get(
        '/timeline',
        [TimelineController::class, 'index']
    );


    /*
    |--------------------------------------------------------------------------
    | IZIN SAKIT
    |--------------------------------------------------------------------------
    */

    Route::post(
        '/izin-sakit',
        [IzinSakitController::class, 'store']
    );

    Route::get(
        '/izin-sakit-saya',
        [IzinSakitController::class, 'myRequest']
    );

    Route::get(
        '/izin-sakit',
        [IzinSakitController::class, 'index']
    );

    Route::get(
        '/izin-sakit-pending',
        [IzinSakitController::class, 'pending']
    );

    Route::put(
        '/izin-sakit/{id}/approve',
        [IzinSakitController::class, 'approve']
    );

    Route::put(
        '/izin-sakit/{id}/tolak',
        [IzinSakitController::class, 'tolak']
    );

    Route::put(
        '/izin-sakit/{id}/pulang',
        [IzinSakitController::class, 'approvePulang']
    );


    /*
    |--------------------------------------------------------------------------
    | SEMESTER
    |--------------------------------------------------------------------------
    */

    Route::apiResource(
        'semester',
        SemesterController::class
    );


    /*
    |--------------------------------------------------------------------------
    | HARI LIBUR
    |--------------------------------------------------------------------------
    */

    Route::apiResource(
        'hari-libur',
        HariLiburController::class
    );


    /*
    |--------------------------------------------------------------------------
    | DASHBOARD
    |--------------------------------------------------------------------------
    */

    Route::get(
        '/dashboard',
        [DashboardController::class, 'index']
    );


    /*
    |--------------------------------------------------------------------------
    | SEKOLAH SETTING
    |--------------------------------------------------------------------------
    */

    Route::get(
        '/sekolah-setting',
        [SekolahSettingController::class, 'index']
    );

    Route::put(
        '/sekolah-setting',
        [SekolahSettingController::class, 'update']
    );
});