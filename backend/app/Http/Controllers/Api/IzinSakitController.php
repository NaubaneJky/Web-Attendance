<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\IzinSakit;
use App\Models\Siswa;
use App\Models\Absensi;
use App\Models\TimelineAbsensi;
use App\Models\Semester;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class IzinSakitController extends Controller
{
    /*
    |--------------------------------------------------------------------------
    | ADMIN / GURU - SEMUA DATA
    |--------------------------------------------------------------------------
    */

    public function index()
    {
        $data = IzinSakit::with([
            'siswa.kelas.jurusan',
            'siswa.user',
            'absensi',
            'guru'
        ])
            ->latest()
            ->get();

        return response()->json($data);
    }


    /*
    |--------------------------------------------------------------------------
    | SISWA - AJUKAN IZIN / SAKIT
    |--------------------------------------------------------------------------
    */

    public function store(Request $request)
    {
        $request->validate([

            'jenis' => [
                'required',
                'in:izin,sakit'
            ],

            'file_surat' => [
                'required',
                'image',
                'max:5120'
            ],

            'alasan' => [
                'nullable',
                'string',
                'max:1000'
            ]
        ]);

        /*
        |--------------------------------------------------------------------------
        | SISWA LOGIN
        |--------------------------------------------------------------------------
        */

        $siswa = Siswa::where(
            'user_id',
            Auth::id()
        )->first();

        if (!$siswa) {
            return response()->json([
                'message' =>
                    'Data siswa tidak ditemukan.'
            ], 404);
        }

        /*
        |--------------------------------------------------------------------------
        | CEK PENGAJUAN HARI INI
        |--------------------------------------------------------------------------
        |
        | Tidak bergantung pada absensi_id.
        |
        */

        $pengajuan = IzinSakit::where(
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
            ->latest()
            ->first();

        if ($pengajuan) {

            return response()->json([
                'message' =>
                    'Anda sudah memiliki pengajuan izin/sakit untuk hari ini.'
            ], 400);
        }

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
                'message' =>
                    'Semester aktif belum tersedia.'
            ], 422);
        }

        /*
        |--------------------------------------------------------------------------
        | CARI ABSENSI HARI INI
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
        | CEK SUDAH ABSEN MASUK
        |--------------------------------------------------------------------------
        */

        $sudahMasuk =
            $absensi &&
            $absensi->jam_masuk !== null;

        /*
        |--------------------------------------------------------------------------
        | BUAT ABSENSI JIKA BELUM ADA
        |--------------------------------------------------------------------------
        */

        if (!$absensi) {

            $absensi = Absensi::create([

                'siswa_id' =>
                    $siswa->id,

                'semester_id' =>
                    $semester->id,

                'tanggal' =>
                    today(),

                /*
                | Belum absen masuk
                */

                'jam_masuk' =>
                    null,

                'latitude_masuk' =>
                    null,

                'longitude_masuk' =>
                    null,

                'foto_masuk' =>
                    null,

                'jam_pulang' =>
                    null,

                'latitude_pulang' =>
                    null,

                'longitude_pulang' =>
                    null,

                'foto_pulang' =>
                    null,

                /*
                | PENTING:
                | Jangan isi "hadir".
                */

                'status' =>
                    null
            ]);
        }

        /*
        |--------------------------------------------------------------------------
        | UPLOAD SURAT
        |--------------------------------------------------------------------------
        */

        $file = $request
            ->file('file_surat')
            ->store(
                'surat_izin',
                'public'
            );

        /*
        |--------------------------------------------------------------------------
        | SIMPAN PENGAJUAN
        |--------------------------------------------------------------------------
        */

        $izin = IzinSakit::create([

            'siswa_id' =>
                $siswa->id,

            'absensi_id' =>
                $absensi->id,

            'jenis' =>
                $request->jenis,

            'file_surat' =>
                $file,

            'alasan' =>
                $request->alasan,

            'status' =>
                'pending',

            'guru_id' =>
                null,

            'diproses_pada' =>
                null
        ]);

        /*
        |--------------------------------------------------------------------------
        | TIMELINE
        |--------------------------------------------------------------------------
        */

        if ($sudahMasuk) {

            $keterangan =
                $request->jenis === 'izin'
                    ? 'Mengajukan Izin Pulang'
                    : 'Mengajukan Sakit Pulang';

        } else {

            $keterangan =
                $request->jenis === 'izin'
                    ? 'Mengajukan Izin'
                    : 'Mengajukan Sakit';
        }

        TimelineAbsensi::create([

            'absensi_id' =>
                $absensi->id,

            'waktu' =>
                now(),

            'keterangan' =>
                $keterangan
        ]);

        /*
        |--------------------------------------------------------------------------
        | RESPONSE
        |--------------------------------------------------------------------------
        */

        return response()->json([

            'message' =>
                $sudahMasuk
                    ? 'Pengajuan izin/sakit pulang berhasil dikirim dan menunggu persetujuan guru.'
                    : 'Pengajuan izin/sakit berhasil dikirim dan menunggu persetujuan guru.',

            'data' => [

                'izin' =>
                    $izin,

                'absensi' =>
                    $absensi,

                'tipe' =>
                    $sudahMasuk
                        ? 'pulang'
                        : 'harian'
            ]

        ], 201);
    }


    /*
    |--------------------------------------------------------------------------
    | SISWA - PENGAJUAN SENDIRI
    |--------------------------------------------------------------------------
    */

    public function myRequest()
    {
        $siswa = Siswa::where(
            'user_id',
            Auth::id()
        )->first();

        if (!$siswa) {

            return response()->json([
                'message' =>
                    'Data siswa tidak ditemukan.'
            ], 404);
        }

        $data = IzinSakit::with([
            'absensi',
            'guru'
        ])
            ->where(
                'siswa_id',
                $siswa->id
            )
            ->latest()
            ->get();

        return response()->json([

            'message' =>
                'Data pengajuan izin/sakit.',

            'data' =>
                $data
        ]);
    }


    /*
    |--------------------------------------------------------------------------
    | GURU - PENDING
    |--------------------------------------------------------------------------
    */

    public function pending()
    {
        $data = IzinSakit::with([
            'siswa.kelas.jurusan',
            'siswa.user',
            'absensi',
            'guru'
        ])
            ->where(
                'status',
                'pending'
            )
            ->latest()
            ->get();

        return response()->json($data);
    }


    /*
    |--------------------------------------------------------------------------
    | GURU - APPROVE
    |--------------------------------------------------------------------------
    */

    public function approve($id)
    {
        DB::beginTransaction();

        try {

            /*
            |--------------------------------------------------------------------------
            | AMBIL PENGAJUAN
            |--------------------------------------------------------------------------
            */

            $izin = IzinSakit::with([
                'absensi'
            ])->find($id);

            if (!$izin) {

                DB::rollBack();

                return response()->json([
                    'message' =>
                        'Data izin/sakit tidak ditemukan.'
                ], 404);
            }

            /*
            |--------------------------------------------------------------------------
            | CEK STATUS
            |--------------------------------------------------------------------------
            */

            if ($izin->status !== 'pending') {

                DB::rollBack();

                return response()->json([
                    'message' =>
                        'Pengajuan ini sudah diproses.'
                ], 400);
            }

            /*
            |--------------------------------------------------------------------------
            | GURU LOGIN
            |--------------------------------------------------------------------------
            */

            $guru = auth()->user()->guru;

            if (!$guru) {

                DB::rollBack();

                return response()->json([
                    'message' =>
                        'Data guru tidak ditemukan.'
                ], 403);
            }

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

                DB::rollBack();

                return response()->json([
                    'message' =>
                        'Semester aktif belum tersedia.'
                ], 422);
            }

            /*
            |--------------------------------------------------------------------------
            | ABSENSI DARI PENGAJUAN
            |--------------------------------------------------------------------------
            */

            $absensi = $izin->absensi;

            /*
            |--------------------------------------------------------------------------
            | FALLBACK ABSENSI
            |--------------------------------------------------------------------------
            */

            if (!$absensi) {

                $absensi = Absensi::where(
                    'siswa_id',
                    $izin->siswa_id
                )
                    ->whereDate(
                        'tanggal',
                        today()
                    )
                    ->first();
            }

            /*
            |--------------------------------------------------------------------------
            | BUAT ABSENSI JIKA BELUM ADA
            |--------------------------------------------------------------------------
            */

            if (!$absensi) {

                $absensi = Absensi::create([

                    'siswa_id' =>
                        $izin->siswa_id,

                    'semester_id' =>
                        $semester->id,

                    'tanggal' =>
                        today(),

                    'jam_masuk' =>
                        null,

                    'latitude_masuk' =>
                        null,

                    'longitude_masuk' =>
                        null,

                    'foto_masuk' =>
                        null,

                    'jam_pulang' =>
                        null,

                    'latitude_pulang' =>
                        null,

                    'longitude_pulang' =>
                        null,

                    'foto_pulang' =>
                        null,

                    'status' =>
                        null
                ]);
            }

            /*
            |--------------------------------------------------------------------------
            | CEK SUDAH ABSEN MASUK
            |--------------------------------------------------------------------------
            */

            $sudahMasuk =
                $absensi->jam_masuk !== null;

            /*
            |--------------------------------------------------------------------------
            | PENGAJUAN HARIAN
            |--------------------------------------------------------------------------
            */

            if (!$sudahMasuk) {

                $status =
                    $izin->jenis === 'izin'
                        ? 'izin'
                        : 'sakit';

                $keterangan =
                    $izin->jenis === 'izin'
                        ? 'Izin Disetujui'
                        : 'Sakit Disetujui';

                /*
                |--------------------------------------------------------------------------
                | UPDATE ABSENSI
                |--------------------------------------------------------------------------
                */

                $absensi->update([

                    /*
                    | Tetap null karena siswa
                    | memang tidak melakukan absen masuk.
                    */

                    'jam_masuk' =>
                        null,

                    'status' =>
                        $status
                ]);

                /*
                |--------------------------------------------------------------------------
                | UPDATE PENGAJUAN
                |--------------------------------------------------------------------------
                */

                $izin->update([

                    'absensi_id' =>
                        $absensi->id,

                    'status' =>
                        'disetujui',

                    'guru_id' =>
                        $guru->id,

                    'diproses_pada' =>
                        now()
                ]);

                /*
                |--------------------------------------------------------------------------
                | TIMELINE
                |--------------------------------------------------------------------------
                */

                TimelineAbsensi::create([

                    'absensi_id' =>
                        $absensi->id,

                    'waktu' =>
                        now(),

                    'keterangan' =>
                        $keterangan
                ]);

                DB::commit();

                return response()->json([

                    'message' =>
                        ucfirst(
                            $izin->jenis
                        ) . ' berhasil disetujui.',

                    'tipe' =>
                        'harian'
                ]);
            }

            /*
            |--------------------------------------------------------------------------
            | PENGAJUAN PULANG
            |--------------------------------------------------------------------------
            */

            $status =
                $izin->jenis === 'izin'
                    ? 'pulang_izin'
                    : 'pulang_sakit';

            $keterangan =
                $izin->jenis === 'izin'
                    ? 'Izin Pulang Disetujui'
                    : 'Sakit Pulang Disetujui';

            /*
            |--------------------------------------------------------------------------
            | UPDATE ABSENSI
            |--------------------------------------------------------------------------
            */

            $absensi->update([
                'status' =>
                    $status
            ]);

            /*
            |--------------------------------------------------------------------------
            | UPDATE PENGAJUAN
            |--------------------------------------------------------------------------
            */

            $izin->update([

                'absensi_id' =>
                    $absensi->id,

                'status' =>
                    'disetujui',

                'guru_id' =>
                    $guru->id,

                'diproses_pada' =>
                    now()
            ]);

            /*
            |--------------------------------------------------------------------------
            | TIMELINE
            |--------------------------------------------------------------------------
            */

            TimelineAbsensi::create([

                'absensi_id' =>
                    $absensi->id,

                'waktu' =>
                    now(),

                'keterangan' =>
                    $keterangan
            ]);

            DB::commit();

            return response()->json([

                'message' =>
                    ucfirst(
                        $izin->jenis
                    ) . ' pulang berhasil disetujui.',

                'tipe' =>
                    'pulang'
            ]);

        } catch (\Throwable $e) {

            DB::rollBack();

            return response()->json([

                'message' =>
                    'Gagal memproses pengajuan.',

                'error' =>
                    $e->getMessage()

            ], 500);
        }
    }


    /*
    |--------------------------------------------------------------------------
    | GURU - TOLAK
    |--------------------------------------------------------------------------
    */

    public function tolak($id)
    {
        DB::beginTransaction();

        try {

            $izin = IzinSakit::find($id);

            if (!$izin) {

                DB::rollBack();

                return response()->json([
                    'message' =>
                        'Data izin/sakit tidak ditemukan.'
                ], 404);
            }

            if ($izin->status !== 'pending') {

                DB::rollBack();

                return response()->json([
                    'message' =>
                        'Pengajuan ini sudah diproses.'
                ], 400);
            }

            $guru = auth()->user()->guru;

            if (!$guru) {

                DB::rollBack();

                return response()->json([
                    'message' =>
                        'Data guru tidak ditemukan.'
                ], 403);
            }

            /*
            |--------------------------------------------------------------------------
            | UPDATE PENGAJUAN
            |--------------------------------------------------------------------------
            */

            $izin->update([

                'status' =>
                    'ditolak',

                'guru_id' =>
                    $guru->id,

                'diproses_pada' =>
                    now()
            ]);

            /*
            |--------------------------------------------------------------------------
            | TIMELINE
            |--------------------------------------------------------------------------
            */

            if ($izin->absensi_id) {

                $keterangan =
                    $izin->jenis === 'izin'
                        ? 'Izin Ditolak'
                        : 'Sakit Ditolak';

                TimelineAbsensi::create([

                    'absensi_id' =>
                        $izin->absensi_id,

                    'waktu' =>
                        now(),

                    'keterangan' =>
                        $keterangan
                ]);
            }

            DB::commit();

            return response()->json([

                'message' =>
                    ucfirst(
                        $izin->jenis
                    ) . ' ditolak.'
            ]);

        } catch (\Throwable $e) {

            DB::rollBack();

            return response()->json([

                'message' =>
                    'Gagal menolak pengajuan.',

                'error' =>
                    $e->getMessage()

            ], 500);
        }
    }


    /*
    |--------------------------------------------------------------------------
    | GURU - APPROVE PULANG
    |--------------------------------------------------------------------------
    */

    public function approvePulang($id)
    {
        return $this->approve($id);
    }
}