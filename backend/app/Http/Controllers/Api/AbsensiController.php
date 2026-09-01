<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Absensi;
use App\Models\Siswa;
use App\Models\Semester;
use App\Models\SekolahSetting;
use App\Models\TimelineAbsensi;
use App\Models\HariLibur;
use App\Models\IzinSakit;
use App\Helpers\AbsensiHelper;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class AbsensiController extends Controller
{
    /*
    |--------------------------------------------------------------------------
    | ABSEN MASUK
    |--------------------------------------------------------------------------
    */

    public function masuk(Request $request)
    {
        try {

            /*
            |--------------------------------------------------------------------------
            | CEK HARI AKTIF
            |--------------------------------------------------------------------------
            */

            if (!AbsensiHelper::cekHariAktif()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Hari ini sekolah libur'
                ], 400);
            }

            /*
            |--------------------------------------------------------------------------
            | CEK JAM ABSEN
            |--------------------------------------------------------------------------
            */

            $jam = AbsensiHelper::cekJamMasuk();

            if (!$jam['boleh']) {
                return response()->json([
                    'success' => false,
                    'message' => $jam['message']
                ], 400);
            }

            /*
            |--------------------------------------------------------------------------
            | DATA SISWA
            |--------------------------------------------------------------------------
            */

            $siswa = Siswa::where(
                'user_id',
                auth()->id()
            )->first();

            if (!$siswa) {
                return response()->json([
                    'success' => false,
                    'message' => 'Data siswa tidak ditemukan'
                ], 404);
            }

            /*
            |--------------------------------------------------------------------------
            | CEK IZIN / SAKIT
            |--------------------------------------------------------------------------
            */

            $izin = IzinSakit::where(
                'siswa_id',
                $siswa->id
            )
                ->whereDate('created_at', today())
                ->whereIn('status', [
                    'pending',
                    'disetujui'
                ])
                ->latest()
                ->first();

            if ($izin) {

                $jenis = ucfirst($izin->jenis);

                return response()->json([
                    'success' => false,
                    'message' => $izin->status === 'pending'
                        ? "Pengajuan {$jenis} Anda masih menunggu persetujuan guru."
                        : "Anda sudah mendapat persetujuan {$jenis} hari ini. Absensi masuk tidak dapat dilakukan."
                ], 403);
            }

            /*
            |--------------------------------------------------------------------------
            | SETTING SEKOLAH
            |--------------------------------------------------------------------------
            */

            $setting = SekolahSetting::first();

            if (!$setting) {
                return response()->json([
                    'success' => false,
                    'message' => 'Pengaturan sekolah belum tersedia.'
                ], 422);
            }

            /*
            |--------------------------------------------------------------------------
            | VALIDASI HARI SEKOLAH
            |--------------------------------------------------------------------------
            */

            $hariMap = [
                0 => 'minggu',
                1 => 'senin',
                2 => 'selasa',
                3 => 'rabu',
                4 => 'kamis',
                5 => 'jumat',
                6 => 'sabtu'
            ];

            $hariIni = $hariMap[now()->dayOfWeek];

            if (!$setting->{$hariIni}) {
                return response()->json([
                    'success' => false,
                    'message' => 'Hari ini bukan hari sekolah'
                ], 422);
            }

            /*
            |--------------------------------------------------------------------------
            | CEK HARI LIBUR
            |--------------------------------------------------------------------------
            */

            $libur = HariLibur::whereDate(
                'tanggal',
                today()
            )->exists();

            if ($libur) {
                return response()->json([
                    'success' => false,
                    'message' => 'Hari ini hari libur'
                ], 422);
            }

            /*
            |--------------------------------------------------------------------------
            | JAM MASUK DAN PULANG
            |--------------------------------------------------------------------------
            */

            $now = Carbon::now();

            $jamMasuk = Carbon::today()->setTimeFromTimeString(
                $setting->jam_masuk
            );

            $jamPulang = Carbon::today()->setTimeFromTimeString(
                $setting->jam_pulang
            );

            if ($now->lessThan($jamMasuk)) {
                return response()->json([
                    'success' => false,
                    'message' => 'Belum waktunya absen masuk'
                ], 403);
            }

            if ($now->greaterThan($jamPulang)) {
                return response()->json([
                    'success' => false,
                    'message' => 'Waktu absensi masuk sudah selesai'
                ], 403);
            }

            /*
            |--------------------------------------------------------------------------
            | VALIDASI REQUEST
            |--------------------------------------------------------------------------
            */

            $validated = $request->validate([
                'latitude' => [
                    'required',
                    'numeric',
                    'between:-90,90'
                ],

                'longitude' => [
                    'required',
                    'numeric',
                    'between:-180,180'
                ],

                'foto' => [
                    'required',
                    'image',
                    'max:2048'
                ]
            ]);

            /*
            |--------------------------------------------------------------------------
            | SEMESTER AKTIF
            |--------------------------------------------------------------------------
            */

            $semester = Semester::where(
                'aktif',
                true
            )->first();

            if (!$semester) {
                return response()->json([
                    'success' => false,
                    'message' => 'Semester aktif tidak ditemukan'
                ], 422);
            }

            /*
            |--------------------------------------------------------------------------
            | CEK ABSENSI HARI INI
            |--------------------------------------------------------------------------
            */

            $sudahAbsen = Absensi::where(
                'siswa_id',
                $siswa->id
            )
                ->whereDate(
                    'tanggal',
                    today()
                )
                ->whereNotNull('jam_masuk')
                ->exists();

            if ($sudahAbsen) {
                return response()->json([
                    'success' => false,
                    'message' => 'Sudah absen masuk hari ini'
                ], 422);
            }

            /*
            |--------------------------------------------------------------------------
            | VALIDASI GPS
            |--------------------------------------------------------------------------
            */

            if (
                $setting->latitude === null ||
                $setting->longitude === null ||
                $setting->radius_meter === null
            ) {
                return response()->json([
                    'success' => false,
                    'message' => 'Lokasi dan radius sekolah belum dikonfigurasi.'
                ], 422);
            }

            $distance = $this->calculateDistance(
                $validated['latitude'],
                $validated['longitude'],
                $setting->latitude,
                $setting->longitude
            );

            if ($distance > (float) $setting->radius_meter) {
                return response()->json([
                    'success' => false,
                    'message' => 'Anda berada di luar radius sekolah',
                    'jarak_meter' => round($distance, 2),
                    'radius_meter' => (float) $setting->radius_meter
                ], 422);
            }

            /*
            |--------------------------------------------------------------------------
            | FOTO MASUK
            |--------------------------------------------------------------------------
            */

            $fotoPath = $request
                ->file('foto')
                ->store(
                    'absensi/masuk',
                    'public'
                );

            /*
            |--------------------------------------------------------------------------
            | STATUS ABSENSI
            |--------------------------------------------------------------------------
            */

            $batasTerlambat = Carbon::today()->setTimeFromTimeString(
                $setting->batas_terlambat
            );

            $status = $now->lessThanOrEqualTo($batasTerlambat)
                ? 'hadir'
                : 'terlambat';

            /*
            |--------------------------------------------------------------------------
            | SIMPAN ABSENSI
            |--------------------------------------------------------------------------
            */

            $absensi = DB::transaction(function () use (
                $siswa,
                $semester,
                $now,
                $status,
                $validated,
                $fotoPath
            ) {

                $absensi = Absensi::create([
                    'siswa_id' => $siswa->id,
                    'semester_id' => $semester->id,
                    'tanggal' => today(),

                    'jam_masuk' => $now,
                    'status' => $status,

                    'latitude_masuk' =>
                        $validated['latitude'],

                    'longitude_masuk' =>
                        $validated['longitude'],

                    'foto_masuk' =>
                        $fotoPath
                ]);

                TimelineAbsensi::create([
                    'absensi_id' => $absensi->id,
                    'waktu' => $now,

                    'keterangan' =>
                        $status === 'hadir'
                            ? 'Masuk Tepat Waktu'
                            : 'Masuk Terlambat'
                ]);

                return $absensi;
            });

            return response()->json([
                'success' => true,
                'message' => 'Absen masuk berhasil',
                'jarak_meter' => round($distance, 2),
                'status' => $status,
                'data' => $absensi
            ], 201);

        } catch (\Throwable $e) {

            Log::error(
                'Gagal melakukan absen masuk',
                [
                    'user_id' => auth()->id(),
                    'message' => $e->getMessage(),
                    'file' => $e->getFile(),
                    'line' => $e->getLine()
                ]
            );

            return response()->json([
                'success' => false,
                'message' => 'Gagal melakukan absen masuk.',
                'error' => config('app.debug')
                    ? $e->getMessage()
                    : null
            ], 500);
        }
    }


    /*
    |--------------------------------------------------------------------------
    | ABSEN PULANG
    |--------------------------------------------------------------------------
    */

    public function pulang(Request $request)
    {
        try {

            $siswa = Siswa::where(
                'user_id',
                auth()->id()
            )->first();

            if (!$siswa) {
                return response()->json([
                    'success' => false,
                    'message' => 'Data siswa tidak ditemukan'
                ], 404);
            }

            /*
            |--------------------------------------------------------------------------
            | CEK IZIN / SAKIT
            |--------------------------------------------------------------------------
            */

            $izin = IzinSakit::where(
                'siswa_id',
                $siswa->id
            )
                ->whereDate('created_at', today())
                ->whereIn('status', [
                    'pending',
                    'disetujui'
                ])
                ->latest()
                ->first();

            if ($izin) {

                return response()->json([
                    'success' => false,
                    'message' =>
                        $izin->status === 'pending'
                            ? 'Anda sedang menunggu persetujuan izin/sakit pulang dari guru.'
                            : 'Izin/sakit pulang Anda sudah disetujui. Absen pulang tidak dapat dilakukan.'
                ], 403);
            }

            /*
            |--------------------------------------------------------------------------
            | SETTING
            |--------------------------------------------------------------------------
            */

            $setting = SekolahSetting::first();

            if (!$setting) {
                return response()->json([
                    'success' => false,
                    'message' => 'Pengaturan sekolah belum tersedia.'
                ], 422);
            }

            /*
            |--------------------------------------------------------------------------
            | HARI SEKOLAH
            |--------------------------------------------------------------------------
            */

            $hariMap = [
                0 => 'minggu',
                1 => 'senin',
                2 => 'selasa',
                3 => 'rabu',
                4 => 'kamis',
                5 => 'jumat',
                6 => 'sabtu'
            ];

            $hariIni = $hariMap[now()->dayOfWeek];

            if (!$setting->{$hariIni}) {
                return response()->json([
                    'success' => false,
                    'message' => 'Hari ini bukan hari sekolah'
                ], 422);
            }

            /*
            |--------------------------------------------------------------------------
            | HARI LIBUR
            |--------------------------------------------------------------------------
            */

            $libur = HariLibur::whereDate(
                'tanggal',
                today()
            )->exists();

            if ($libur) {
                return response()->json([
                    'success' => false,
                    'message' => 'Hari ini hari libur'
                ], 422);
            }

            /*
            |--------------------------------------------------------------------------
            | CEK JAM PULANG
            |--------------------------------------------------------------------------
            */

            $now = Carbon::now();

            $jamPulang = Carbon::today()->setTimeFromTimeString(
                $setting->jam_pulang
            );

            if ($now->lessThan($jamPulang)) {
                return response()->json([
                    'success' => false,
                    'message' => 'Belum waktunya absen pulang'
                ], 403);
            }

            /*
            |--------------------------------------------------------------------------
            | VALIDASI REQUEST
            |--------------------------------------------------------------------------
            */

            $validated = $request->validate([
                'latitude' => [
                    'required',
                    'numeric',
                    'between:-90,90'
                ],

                'longitude' => [
                    'required',
                    'numeric',
                    'between:-180,180'
                ],

                'foto' => [
                    'required',
                    'image',
                    'max:2048'
                ]
            ]);

            /*
            |--------------------------------------------------------------------------
            | ABSENSI HARI INI
            |--------------------------------------------------------------------------
            */

            $absensi = Absensi::where(
                'siswa_id',
                $siswa->id
            )
                ->whereDate(
                    'tanggal',
                    today()
                )
                ->first();

            if (!$absensi) {
                return response()->json([
                    'success' => false,
                    'message' => 'Anda belum absen masuk'
                ], 422);
            }

            /*
            |--------------------------------------------------------------------------
            | WAJIB ABSEN MASUK
            |--------------------------------------------------------------------------
            */

            if ($absensi->jam_masuk === null) {
                return response()->json([
                    'success' => false,
                    'message' => 'Anda belum melakukan absen masuk.'
                ], 422);
            }

            /*
            |--------------------------------------------------------------------------
            | CEK SUDAH PULANG
            |--------------------------------------------------------------------------
            */

            if ($absensi->jam_pulang) {
                return response()->json([
                    'success' => false,
                    'message' => 'Anda sudah absen pulang'
                ], 422);
            }

            /*
            |--------------------------------------------------------------------------
            | VALIDASI GPS
            |--------------------------------------------------------------------------
            */

            if (
                $setting->latitude === null ||
                $setting->longitude === null ||
                $setting->radius_meter === null
            ) {
                return response()->json([
                    'success' => false,
                    'message' => 'Lokasi dan radius sekolah belum dikonfigurasi.'
                ], 422);
            }

            $distance = $this->calculateDistance(
                $validated['latitude'],
                $validated['longitude'],
                $setting->latitude,
                $setting->longitude
            );

            if ($distance > (float) $setting->radius_meter) {
                return response()->json([
                    'success' => false,
                    'message' => 'Anda berada di luar radius sekolah',
                    'jarak_meter' => round($distance, 2),
                    'radius_meter' => (float) $setting->radius_meter
                ], 422);
            }

            /*
            |--------------------------------------------------------------------------
            | FOTO PULANG
            |--------------------------------------------------------------------------
            */

            $fotoPath = $request
                ->file('foto')
                ->store(
                    'absensi/pulang',
                    'public'
                );

            /*
            |--------------------------------------------------------------------------
            | UPDATE ABSENSI
            |--------------------------------------------------------------------------
            */

            DB::transaction(function () use (
                $absensi,
                $now,
                $validated,
                $fotoPath
            ) {

                $absensi->update([
                    'jam_pulang' => $now,

                    'latitude_pulang' =>
                        $validated['latitude'],

                    'longitude_pulang' =>
                        $validated['longitude'],

                    'foto_pulang' =>
                        $fotoPath
                ]);

                TimelineAbsensi::create([
                    'absensi_id' => $absensi->id,
                    'waktu' => $now,
                    'keterangan' => 'Pulang'
                ]);
            });

            $absensi->refresh();

            return response()->json([
                'success' => true,
                'message' => 'Absen pulang berhasil',
                'jarak_meter' => round($distance, 2),
                'data' => $absensi
            ]);

        } catch (\Throwable $e) {

            Log::error(
                'Gagal melakukan absen pulang',
                [
                    'user_id' => auth()->id(),
                    'message' => $e->getMessage(),
                    'file' => $e->getFile(),
                    'line' => $e->getLine()
                ]
            );

            return response()->json([
                'success' => false,
                'message' => 'Gagal melakukan absen pulang.',
                'error' => config('app.debug')
                    ? $e->getMessage()
                    : null
            ], 500);
        }
    }


    /*
    |--------------------------------------------------------------------------
    | DETAIL ABSENSI HARI INI
    |--------------------------------------------------------------------------
    */

    public function detailHariIni()
    {
        try {

            $user = auth()->user();

            if (!$user) {
                return response()->json([
                    'success' => false,
                    'message' => 'Unauthenticated'
                ], 401);
            }

            /*
            |--------------------------------------------------------------------------
            | SISWA
            |--------------------------------------------------------------------------
            */

            $siswa = Siswa::where(
                'user_id',
                $user->id
            )->first();

            if (!$siswa) {
                return response()->json([
                    'success' => false,
                    'message' => 'Data siswa tidak ditemukan'
                ], 404);
            }

            /*
            |--------------------------------------------------------------------------
            | SETTING SEKOLAH
            |--------------------------------------------------------------------------
            */

            $setting = SekolahSetting::first();

            /*
            |--------------------------------------------------------------------------
            | ABSENSI HARI INI
            |--------------------------------------------------------------------------
            */

            $absensi = Absensi::where(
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
            | IZIN
            |--------------------------------------------------------------------------
            */

            $izin = IzinSakit::where(
                'siswa_id',
                $siswa->id
            )
                ->whereDate(
                    'created_at',
                    today()
                )
                ->latest()
                ->first();

            /*
            |--------------------------------------------------------------------------
            | JAM SEKARANG
            |--------------------------------------------------------------------------
            */

            $now = Carbon::now();

            $jamPulang = null;

            if ($setting && $setting->jam_pulang) {
                $jamPulang = Carbon::today()->setTimeFromTimeString(
                    $setting->jam_pulang
                );
            }

            /*
            |--------------------------------------------------------------------------
            | BUAT ALPA JIKA SUDAH LEWAT JAM PULANG
            |--------------------------------------------------------------------------
            */

            if (
                $setting &&
                $jamPulang &&
                $now->greaterThan($jamPulang) &&
                !$izin
            ) {
                $absensi = $this->buatAlpaJikaBelumAbsen(
                    $siswa,
                    $absensi
                );
            }

            /*
            |--------------------------------------------------------------------------
            | DEFAULT
            |--------------------------------------------------------------------------
            */

            $status = 'belum_absen';

            /*
            |--------------------------------------------------------------------------
            | CEK IZIN
            |--------------------------------------------------------------------------
            */

            if ($izin) {

                if ($izin->status === 'pending') {

                    $status = 'menunggu_persetujuan';

                } elseif ($izin->status === 'disetujui') {

                    $status = strtolower(
                        $izin->jenis
                    );
                }
            }

            /*
            |--------------------------------------------------------------------------
            | CEK ABSENSI
            |--------------------------------------------------------------------------
            */

            if ($absensi) {

                $dbStatus = strtolower(
                    trim(
                        (string) $absensi->status
                    )
                );

                /*
                |--------------------------------------------------------------------------
                | HADIR / TERLAMBAT
                |--------------------------------------------------------------------------
                */

                if (
                    $absensi->jam_masuk !== null &&
                    in_array(
                        $dbStatus,
                        [
                            'hadir',
                            'terlambat'
                        ]
                    )
                ) {
                    $status = $dbStatus === 'terlambat'
                        ? 'terlambat'
                        : 'hadir';
                }

                /*
                |--------------------------------------------------------------------------
                | SAKIT
                |--------------------------------------------------------------------------
                */

                elseif (
                    in_array(
                        $dbStatus,
                        [
                            'sakit',
                            'pulang_sakit'
                        ]
                    )
                ) {
                    $status = 'sakit';
                }

                /*
                |--------------------------------------------------------------------------
                | IZIN
                |--------------------------------------------------------------------------
                */

                elseif (
                    in_array(
                        $dbStatus,
                        [
                            'izin',
                            'pulang_izin'
                        ]
                    )
                ) {
                    $status = 'izin';
                }

                /*
                |--------------------------------------------------------------------------
                | ALPA
                |--------------------------------------------------------------------------
                */

                elseif (
                    in_array(
                        $dbStatus,
                        [
                            'alpa',
                            'alpha'
                        ]
                    )
                ) {
                    $status = 'alpa';
                }

                /*
                |--------------------------------------------------------------------------
                | BELUM ABSEN
                |--------------------------------------------------------------------------
                */

                elseif (
                    $absensi->jam_masuk === null
                ) {
                    $status = 'belum_absen';
                }
            }

            /*
            |--------------------------------------------------------------------------
            | RESPONSE
            |--------------------------------------------------------------------------
            */

            return response()->json([

                'success' => true,

                'status' => $status,

                'absensi' => $absensi,

                'izin' => $izin,

                'jadwal' => [

                    'jam_masuk' =>
                        $setting?->jam_masuk,

                    'batas_terlambat' =>
                        $setting?->batas_terlambat,

                    'jam_pulang' =>
                        $setting?->jam_pulang
                ]

            ]);

        } catch (\Throwable $e) {

            Log::error(
                'Gagal mengambil detail absensi hari ini',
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
                    'Gagal mengambil detail absensi hari ini.',

                'error' =>
                    config('app.debug')
                        ? $e->getMessage()
                        : null

            ], 500);
        }
    }


    /*
    |--------------------------------------------------------------------------
    | TIMELINE HARI INI
    |--------------------------------------------------------------------------
    */

    public function timelineHariIni()
    {
        try {

            $siswa = Siswa::where(
                'user_id',
                auth()->id()
            )->first();

            if (!$siswa) {
                return response()->json([
                    'success' => false,
                    'message' => 'Data siswa tidak ditemukan'
                ], 404);
            }

            /*
            |--------------------------------------------------------------------------
            | SETTING
            |--------------------------------------------------------------------------
            */

            $setting = SekolahSetting::first();

            /*
            |--------------------------------------------------------------------------
            | ABSENSI
            |--------------------------------------------------------------------------
            */

            $absensi = Absensi::where(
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
            | IZIN
            |--------------------------------------------------------------------------
            */

            $izin = IzinSakit::where(
                'siswa_id',
                $siswa->id
            )
                ->whereDate(
                    'created_at',
                    today()
                )
                ->latest()
                ->first();

            /*
            |--------------------------------------------------------------------------
            | BUAT ALPA SETELAH JAM PULANG
            |--------------------------------------------------------------------------
            */

            $now = Carbon::now();

            $jamPulang = null;

            if ($setting && $setting->jam_pulang) {
                $jamPulang = Carbon::today()->setTimeFromTimeString(
                    $setting->jam_pulang
                );
            }

            if (
                $setting &&
                $jamPulang &&
                $now->greaterThan($jamPulang) &&
                !$izin
            ) {
                $absensi = $this->buatAlpaJikaBelumAbsen(
                    $siswa,
                    $absensi
                );
            }

            /*
            |--------------------------------------------------------------------------
            | TIMELINE
            |--------------------------------------------------------------------------
            */

            $timeline = collect();

            if ($absensi) {

                $timeline = TimelineAbsensi::where(
                    'absensi_id',
                    $absensi->id
                )
                    ->orderBy('waktu', 'asc')
                    ->get();
            }

            /*
            |--------------------------------------------------------------------------
            | TIMELINE PENGAJUAN
            |--------------------------------------------------------------------------
            */

            if ($izin && !$izin->absensi_id) {

                $pengajuan = TimelineAbsensi::whereNull(
                    'absensi_id'
                )
                    ->where(
                        'waktu',
                        '>=',
                        $izin->created_at
                            ->copy()
                            ->subSeconds(2)
                    )
                    ->where(
                        'waktu',
                        '<=',
                        $izin->created_at
                            ->copy()
                            ->addSeconds(2)
                    )
                    ->get();

                $timeline = $timeline->merge(
                    $pengajuan
                );
            }

            /*
            |--------------------------------------------------------------------------
            | URUTKAN
            |--------------------------------------------------------------------------
            */

            $timeline = $timeline
                ->sortBy('waktu')
                ->values();

            /*
            |--------------------------------------------------------------------------
            | DATA IZIN
            |--------------------------------------------------------------------------
            */

            $izinData = null;

            if ($izin) {

                $izinData = [
                    'id' =>
                        $izin->id,

                    'jenis' =>
                        $izin->jenis,

                    'alasan' =>
                        $izin->alasan,

                    'status' =>
                        $izin->status,

                    'file_surat' =>
                        $izin->file_surat,

                    'absensi_id' =>
                        $izin->absensi_id,

                    'created_at' =>
                        $izin->created_at,

                    'disetujui_pada' =>
                        $izin->disetujui_pada
                ];
            }

            /*
            |--------------------------------------------------------------------------
            | RESPONSE
            |--------------------------------------------------------------------------
            */

            return response()->json([

                'success' => true,

                'absensi' =>
                    $absensi,

                'izin' =>
                    $izinData,

                'timeline' =>
                    $timeline,

                'jadwal' => [

                    'jam_masuk' =>
                        $setting?->jam_masuk,

                    'batas_terlambat' =>
                        $setting?->batas_terlambat,

                    'jam_pulang' =>
                        $setting?->jam_pulang
                ]

            ]);

        } catch (\Throwable $e) {

            Log::error(
                'Gagal mengambil timeline absensi',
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
                    'Gagal mengambil timeline absensi.',

                'error' =>
                    config('app.debug')
                        ? $e->getMessage()
                        : null

            ], 500);
        }
    }


    /*
    |--------------------------------------------------------------------------
    | HISTORI SISWA
    |--------------------------------------------------------------------------
    */

    public function histori(Request $request)
    {
        try {

            $user = auth()->user();

            if (!$user) {
                return response()->json([
                    'success' => false,
                    'message' => 'Unauthenticated'
                ], 401);
            }

            $siswa = Siswa::where(
                'user_id',
                $user->id
            )->first();

            if (!$siswa) {
                return response()->json([
                    'success' => false,
                    'message' => 'Data siswa tidak ditemukan'
                ], 404);
            }

            $bulan = (int) $request->query(
                'bulan',
                now()->month
            );

            $tahun = (int) $request->query(
                'tahun',
                now()->year
            );

            if ($bulan < 1 || $bulan > 12) {
                return response()->json([
                    'success' => false,
                    'message' => 'Bulan tidak valid.'
                ], 422);
            }

            if ($tahun < 2000 || $tahun > 2100) {
                return response()->json([
                    'success' => false,
                    'message' => 'Tahun tidak valid.'
                ], 422);
            }

            $data = Absensi::where(
                'siswa_id',
                $siswa->id
            )
                ->whereYear(
                    'tanggal',
                    $tahun
                )
                ->whereMonth(
                    'tanggal',
                    $bulan
                )
                ->orderBy(
                    'tanggal',
                    'asc'
                )
                ->get([
                    'id',
                    'tanggal',
                    'jam_masuk',
                    'jam_pulang',
                    'status'
                ]);

            return response()->json([
                'success' => true,
                'bulan' => $bulan,
                'tahun' => $tahun,
                'data' => $data
            ]);

        } catch (\Throwable $e) {

            Log::error(
                'Gagal mengambil histori absensi',
                [
                    'user_id' => auth()->id(),
                    'message' => $e->getMessage(),
                    'file' => $e->getFile(),
                    'line' => $e->getLine()
                ]
            );

            return response()->json([
                'success' => false,
                'message' => 'Terjadi kesalahan pada server.',
                'error' => config('app.debug')
                    ? $e->getMessage()
                    : null
            ], 500);
        }
    }


    /*
    |--------------------------------------------------------------------------
    | GURU - DATA ABSENSI
    |--------------------------------------------------------------------------
    */

    public function absensiGuru(Request $request)
    {
        try {

            /*
            |--------------------------------------------------------------------------
            | USER
            |--------------------------------------------------------------------------
            */

            $user = auth()->user();

            if (!$user) {
                return response()->json([
                    'success' => false,
                    'message' => 'Unauthenticated.'
                ], 401);
            }

            /*
            |--------------------------------------------------------------------------
            | ROLE
            |--------------------------------------------------------------------------
            */

            if ($user->role !== 'guru') {
                return response()->json([
                    'success' => false,
                    'message' => 'Akses hanya untuk guru.'
                ], 403);
            }

            /*
            |--------------------------------------------------------------------------
            | GURU
            |--------------------------------------------------------------------------
            */

            $guru = $user->guru;

            if (!$guru) {
                return response()->json([
                    'success' => false,
                    'message' => 'Data guru tidak ditemukan.'
                ], 403);
            }

            /*
            |--------------------------------------------------------------------------
            | TANGGAL
            |--------------------------------------------------------------------------
            */

            $tanggalInput = $request->query(
                'tanggal',
                now()->toDateString()
            );

            try {

                $tanggal = Carbon::createFromFormat(
                    'Y-m-d',
                    $tanggalInput
                )->format('Y-m-d');

            } catch (\Throwable $e) {

                return response()->json([
                    'success' => false,
                    'message' =>
                        'Format tanggal tidak valid. Gunakan YYYY-MM-DD.'
                ], 422);
            }

            /*
            |--------------------------------------------------------------------------
            | SETTING SEKOLAH
            |--------------------------------------------------------------------------
            */

            $setting = SekolahSetting::first();

            if (!$setting) {
                return response()->json([
                    'success' => false,
                    'message' => 'Pengaturan sekolah belum tersedia.'
                ], 422);
            }

            /*
            |--------------------------------------------------------------------------
            | JAM PULANG
            |--------------------------------------------------------------------------
            */

            $sekarang = Carbon::now();

            /*
            | Kalau melihat tanggal hari ini,
            | tentukan apakah sudah lewat jam pulang.
            */

            $sudahLewatJamPulang = false;

            if ($tanggal === now()->toDateString()) {

                $jamPulang = Carbon::today()->setTimeFromTimeString(
                    $setting->jam_pulang
                );

                $sudahLewatJamPulang =
                    $sekarang->greaterThan($jamPulang);
            }

            /*
            |--------------------------------------------------------------------------
            | KELAS YANG DIAMPU
            |--------------------------------------------------------------------------
            */

            $kelas = $guru->kelas()
                ->with([
                    'siswa.user',
                    'siswa.kelas.jurusan'
                ])
                ->get();

            /*
            |--------------------------------------------------------------------------
            | SEMUA SISWA
            |--------------------------------------------------------------------------
            */

            $siswa = $kelas
                ->flatMap(
                    function ($kelasItem) {
                        return $kelasItem->siswa;
                    }
                )
                ->unique('id')
                ->values();

            if ($siswa->isEmpty()) {

                return response()->json([
                    'success' => true,
                    'tanggal' => $tanggal,

                    'summary' => [
                        'hadir' => 0,
                        'sakit' => 0,
                        'izin' => 0,
                        'alpa' => 0,
                        'belum_absen' => 0
                    ],

                    'data' => []
                ]);
            }

            /*
            |--------------------------------------------------------------------------
            | ID SISWA
            |--------------------------------------------------------------------------
            */

            $siswaIds = $siswa
                ->pluck('id')
                ->values();

            /*
            |--------------------------------------------------------------------------
            | ABSENSI
            |--------------------------------------------------------------------------
            */

            $absensi = Absensi::whereDate(
                'tanggal',
                $tanggal
            )
                ->whereIn(
                    'siswa_id',
                    $siswaIds
                )
                ->get()
                ->keyBy('siswa_id');

            /*
            |--------------------------------------------------------------------------
            | IZIN DISETUJUI
            |--------------------------------------------------------------------------
            */

            $pengajuan = IzinSakit::whereIn(
                'siswa_id',
                $siswaIds
            )
                ->whereDate(
                    'created_at',
                    $tanggal
                )
                ->where(
                    'status',
                    'disetujui'
                )
                ->latest()
                ->get()
                ->unique('siswa_id')
                ->keyBy('siswa_id');

            /*
            |--------------------------------------------------------------------------
            | BENTUK DATA
            |--------------------------------------------------------------------------
            */

            $data = $siswa->map(
                function ($siswaItem) use (
                    &$absensi,
                    $pengajuan,
                    $tanggal,
                    $sudahLewatJamPulang
                ) {

                    /*
                    |--------------------------------------------------------------------------
                    | ABSEN
                    |--------------------------------------------------------------------------
                    */

                    $absen = $absensi->get(
                        $siswaItem->id
                    );

                    /*
                    |--------------------------------------------------------------------------
                    | IZIN
                    |--------------------------------------------------------------------------
                    */

                    $izin = $pengajuan->get(
                        $siswaItem->id
                    );

                    /*
                    |--------------------------------------------------------------------------
                    | DEFAULT
                    |--------------------------------------------------------------------------
                    |
                    | SEBELUM JAM PULANG:
                    | BELUM ABSEN
                    |
                    | SETELAH JAM PULANG:
                    | ALPA
                    |
                    */

                    $status =
                        $sudahLewatJamPulang
                            ? 'alpa'
                            : 'belum_absen';

                    /*
                    |--------------------------------------------------------------------------
                    | JIKA SUDAH ADA ABSENSI
                    |--------------------------------------------------------------------------
                    */

                    if ($absen) {

                        /*
                        |--------------------------------------------------------------------------
                        | SUDAH HADIR
                        |--------------------------------------------------------------------------
                        */

                        if (
                            $absen->jam_masuk !== null &&
                            in_array(
                                strtolower(
                                    trim(
                                        (string) $absen->status
                                    )
                                ),
                                [
                                    'hadir',
                                    'terlambat'
                                ]
                            )
                        ) {

                            $status =
                                strtolower(
                                    trim(
                                        (string) $absen->status
                                    )
                                );
                        }

                        /*
                        |--------------------------------------------------------------------------
                        | SAKIT
                        |--------------------------------------------------------------------------
                        */

                        elseif (
                            in_array(
                                strtolower(
                                    trim(
                                        (string) $absen->status
                                    )
                                ),
                                [
                                    'sakit',
                                    'pulang_sakit'
                                ]
                            )
                        ) {

                            $status = 'sakit';
                        }

                        /*
                        |--------------------------------------------------------------------------
                        | IZIN
                        |--------------------------------------------------------------------------
                        */

                        elseif (
                            in_array(
                                strtolower(
                                    trim(
                                        (string) $absen->status
                                    )
                                ),
                                [
                                    'izin',
                                    'pulang_izin'
                                ]
                            )
                        ) {

                            $status = 'izin';
                        }

                        /*
                        |--------------------------------------------------------------------------
                        | ALPA
                        |--------------------------------------------------------------------------
                        */

                        elseif (
                            in_array(
                                strtolower(
                                    trim(
                                        (string) $absen->status
                                    )
                                ),
                                [
                                    'alpa',
                                    'alpha'
                                ]
                            )
                        ) {

                            $status = 'alpa';
                        }

                        /*
                        |--------------------------------------------------------------------------
                        | RECORD ADA TAPI JAM MASUK NULL
                        |--------------------------------------------------------------------------
                        */

                        elseif (
                            $absen->jam_masuk === null
                        ) {

                            $status =
                                $sudahLewatJamPulang
                                    ? 'alpa'
                                    : 'belum_absen';
                        }
                    }

                    /*
                    |--------------------------------------------------------------------------
                    | TIDAK ADA ABSENSI TAPI ADA IZIN
                    |--------------------------------------------------------------------------
                    */

                    elseif ($izin) {

                        $jenisIzin = strtolower(
                            trim(
                                (string) $izin->jenis
                            )
                        );

                        $status =
                            $jenisIzin === 'sakit'
                                ? 'sakit'
                                : 'izin';
                    }

                    /*
                    |--------------------------------------------------------------------------
                    | SETELAH JAM PULANG:
                    | BUAT ALPA KE DATABASE
                    |--------------------------------------------------------------------------
                    */

                    if (
                        $sudahLewatJamPulang &&
                        !$izin &&
                        (
                            !$absen ||
                            $absen->jam_masuk === null
                        )
                    ) {

                        $absen = $this->buatAlpaUntukSiswa(
                            $siswaItem,
                            $absen,
                            $tanggal
                        );

                        /*
                        | Masukkan juga ke collection
                        | supaya response langsung alpa.
                        */

                        $absensi->put(
                            $siswaItem->id,
                            $absen
                        );

                        $status = 'alpa';
                    }

                    /*
                    |--------------------------------------------------------------------------
                    | NAMA
                    |--------------------------------------------------------------------------
                    */

                    $nama =
                        $siswaItem->nama
                        ?? $siswaItem->nama_lengkap
                        ?? $siswaItem->nama_siswa
                        ?? $siswaItem->user?->name
                        ?? $siswaItem->user?->nama_lengkap
                        ?? '-';

                    /*
                    |--------------------------------------------------------------------------
                    | NIS
                    |--------------------------------------------------------------------------
                    */

                    $nis =
                        $siswaItem->nis
                        ?? $siswaItem->NIS
                        ?? '-';

                    /*
                    |--------------------------------------------------------------------------
                    | KELAS
                    |--------------------------------------------------------------------------
                    */

                    $kelasSiswa =
                        $siswaItem->kelas;

                    $namaKelas = null;

                    if ($kelasSiswa) {

                        $namaKelas =
                            $kelasSiswa->nama_kelas
                            ?? $kelasSiswa->nama
                            ?? $kelasSiswa->name;

                        if (!$namaKelas) {

                            $grade =
                                $kelasSiswa->grade
                                ?? $kelasSiswa->tingkat
                                ?? '';

                            $jurusan =
                                $kelasSiswa->jurusan?->kode_jurusan
                                ?? $kelasSiswa->jurusan?->kode
                                ?? $kelasSiswa->jurusan?->nama_jurusan
                                ?? '';

                            $nomor =
                                $kelasSiswa->nomor_kelas
                                ?? $kelasSiswa->nomor
                                ?? $kelasSiswa->no_kelas
                                ?? '';

                            $namaKelas = collect([
                                $grade,
                                $jurusan,
                                $nomor
                            ])
                                ->filter(
                                    fn ($value) =>
                                        $value !== null &&
                                        $value !== ''
                                )
                                ->implode(' ');
                        }
                    }

                    $namaKelas =
                        $namaKelas ?: '-';

                    /*
                    |--------------------------------------------------------------------------
                    | FOTO
                    |--------------------------------------------------------------------------
                    */

                    $foto =
                        $siswaItem->foto_profil
                        ?? $siswaItem->foto_siswa
                        ?? $siswaItem->foto
                        ?? $siswaItem->profile_photo
                        ?? $siswaItem->avatar
                        ?? $siswaItem->user?->foto_profil
                        ?? $siswaItem->user?->foto
                        ?? $siswaItem->user?->avatar;

                    /*
                    |--------------------------------------------------------------------------
                    | RETURN
                    |--------------------------------------------------------------------------
                    */

                    return [

                        'siswa_id' =>
                            $siswaItem->id,

                        'nama' =>
                            $nama,

                        'nis' =>
                            $nis,

                        'kelas' =>
                            $namaKelas,

                        'foto' =>
                            $foto,

                        'status' =>
                            $status,

                        'tanggal' =>
                            $tanggal,

                        'jam_masuk' =>
                            $absen?->jam_masuk,

                        'jam_pulang' =>
                            $absen?->jam_pulang
                    ];
                }
            );

            /*
            |--------------------------------------------------------------------------
            | SUMMARY
            |--------------------------------------------------------------------------
            */

            $summary = [

                'hadir' =>
                    $data
                        ->where(
                            'status',
                            'hadir'
                        )
                        ->count(),

                'terlambat' =>
                    $data
                        ->where(
                            'status',
                            'terlambat'
                        )
                        ->count(),

                'sakit' =>
                    $data
                        ->where(
                            'status',
                            'sakit'
                        )
                        ->count(),

                'izin' =>
                    $data
                        ->where(
                            'status',
                            'izin'
                        )
                        ->count(),

                'alpa' =>
                    $data
                        ->where(
                            'status',
                            'alpa'
                        )
                        ->count(),

                'belum_absen' =>
                    $data
                        ->where(
                            'status',
                            'belum_absen'
                        )
                        ->count()
            ];

            /*
            |--------------------------------------------------------------------------
            | RESPONSE
            |--------------------------------------------------------------------------
            */

            return response()->json([

                'success' => true,

                'tanggal' =>
                    $tanggal,

                'summary' =>
                    $summary,

                'data' =>
                    $data->values()

            ]);

        } catch (\Throwable $e) {

            Log::error(
                'Gagal mengambil data absensi guru',
                [
                    'user_id' =>
                        auth()->id(),

                    'message' =>
                        $e->getMessage(),

                    'file' =>
                        $e->getFile(),

                    'line' =>
                        $e->getLine(),

                    'trace' =>
                        $e->getTraceAsString()
                ]
            );

            return response()->json([

                'success' => false,

                'message' =>
                    'Gagal mengambil data absensi guru.',

                'error' =>
                    config('app.debug')
                        ? $e->getMessage()
                        : null

            ], 500);
        }
    }


    /*
    |--------------------------------------------------------------------------
    | BUAT ALPA SISWA
    |--------------------------------------------------------------------------
    |
    | Digunakan ketika guru membuka data absensi setelah jam pulang.
    |
    */

    private function buatAlpaUntukSiswa(
        $siswa,
        $absensi,
        $tanggal
    ) {

        /*
        |--------------------------------------------------------------------------
        | CARI SEMESTER AKTIF
        |--------------------------------------------------------------------------
        */

        $semester = Semester::where(
            'aktif',
            true
        )->first();

        if (!$semester) {
            return $absensi;
        }

        /*
        |--------------------------------------------------------------------------
        | JIKA BELUM ADA RECORD
        |--------------------------------------------------------------------------
        */

        if (!$absensi) {

            $absensi = DB::transaction(
                function () use (
                    $siswa,
                    $semester,
                    $tanggal
                ) {

                    $absensi = Absensi::create([
                        'siswa_id' =>
                            $siswa->id,

                        'semester_id' =>
                            $semester->id,

                        'tanggal' =>
                            $tanggal,

                        'jam_masuk' =>
                            null,

                        'jam_pulang' =>
                            null,

                        'status' =>
                            'alpa'
                    ]);

                    TimelineAbsensi::create([
                        'absensi_id' =>
                            $absensi->id,

                        'waktu' =>
                            Carbon::now(),

                        'keterangan' =>
                            'Alpa - Tidak melakukan absensi'
                    ]);

                    return $absensi;
                }
            );

            return $absensi;
        }

        /*
        |--------------------------------------------------------------------------
        | JIKA SUDAH ADA RECORD TAPI BELUM ABSEN
        |--------------------------------------------------------------------------
        */

        if (
            $absensi->jam_masuk === null &&
            !in_array(
                strtolower(
                    trim(
                        (string) $absensi->status
                    )
                ),
                [
                    'alpa',
                    'alpha',
                    'izin',
                    'sakit',
                    'pulang_izin',
                    'pulang_sakit'
                ]
            )
        ) {

            DB::transaction(
                function () use ($absensi) {

                    $absensi->update([
                        'status' => 'alpa'
                    ]);

                    /*
                    |--------------------------------------------------------------------------
                    | CEGAH TIMELINE ALPA DUPLIKAT
                    |--------------------------------------------------------------------------
                    */

                    $sudahAdaTimeline =
                        TimelineAbsensi::where(
                            'absensi_id',
                            $absensi->id
                        )
                            ->where(
                                'keterangan',
                                'Alpa - Tidak melakukan absensi'
                            )
                            ->exists();

                    if (!$sudahAdaTimeline) {

                        TimelineAbsensi::create([
                            'absensi_id' =>
                                $absensi->id,

                            'waktu' =>
                                Carbon::now(),

                            'keterangan' =>
                                'Alpa - Tidak melakukan absensi'
                        ]);
                    }
                }
            );

            $absensi->refresh();
        }

        return $absensi;
    }


    /*
    |--------------------------------------------------------------------------
    | BUAT ALPA SISWA LOGIN
    |--------------------------------------------------------------------------
    |
    | Dipakai untuk halaman siswa:
    | sebelum pulang  = belum_absen
    | setelah pulang  = alpa
    |
    */

    private function buatAlpaJikaBelumAbsen(
        $siswa,
        $absensi
    ) {

        /*
        |--------------------------------------------------------------------------
        | JIKA SUDAH ADA ABSEN MASUK
        |--------------------------------------------------------------------------
        */

        if (
            $absensi &&
            $absensi->jam_masuk !== null
        ) {
            return $absensi;
        }

        /*
        |--------------------------------------------------------------------------
        | CEK IZIN
        |--------------------------------------------------------------------------
        */

        $izin = IzinSakit::where(
            'siswa_id',
            $siswa->id
        )
            ->whereDate(
                'created_at',
                today()
            )
            ->whereIn(
                'status',
                [
                    'pending',
                    'disetujui'
                ]
            )
            ->exists();

        if ($izin) {
            return $absensi;
        }

        /*
        |--------------------------------------------------------------------------
        | BUAT / UPDATE ALPA
        |--------------------------------------------------------------------------
        */

        return $this->buatAlpaUntukSiswa(
            $siswa,
            $absensi,
            today()->toDateString()
        );
    }


    /*
    |--------------------------------------------------------------------------
    | HITUNG JARAK GPS
    |--------------------------------------------------------------------------
    */

    private function calculateDistance(
        $lat1,
        $lon1,
        $lat2,
        $lon2
    ) {

        $earthRadius = 6371000;

        $dLat = deg2rad(
            $lat2 - $lat1
        );

        $dLon = deg2rad(
            $lon2 - $lon1
        );

        $a =
            sin($dLat / 2) *
            sin($dLat / 2) +

            cos(
                deg2rad($lat1)
            ) *

            cos(
                deg2rad($lat2)
            ) *

            sin($dLon / 2) *
            sin($dLon / 2);

        $a = min(
            1,
            max(0, $a)
        );

        $c =
            2 *
            atan2(
                sqrt($a),
                sqrt(1 - $a)
            );

        return $earthRadius * $c;
    }
}