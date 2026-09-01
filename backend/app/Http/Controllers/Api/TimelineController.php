<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\TimelineAbsensi;
use App\Models\Absensi;
use App\Models\Siswa;
use App\Models\Semester;
use App\Models\SekolahSetting;
use App\Models\IzinSakit;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class TimelineController extends Controller
{
    /**
     * Timeline seluruh aktivitas siswa yang sedang login
     */
    public function index(Request $request)
    {
        try {

            // =====================================================
            // USER LOGIN
            // =====================================================

            $user = Auth::user();

            if (!$user) {
                return response()->json([
                    'message' => 'Unauthenticated.'
                ], 401);
            }


            // =====================================================
            // CARI SISWA
            // =====================================================

            $siswa = Siswa::where(
                'user_id',
                $user->id
            )->first();

            if (!$siswa) {
                return response()->json([
                    'message' => 'Data siswa tidak ditemukan.'
                ], 404);
            }


            // =====================================================
            // AUTO GENERATE ALPA (JIKA LEWAT JAM PULANG)
            // =====================================================

            $setting = SekolahSetting::first();
            $now = Carbon::now();

            if ($setting && $setting->jam_pulang) {
                $jamPulang = Carbon::today()->setTimeFromTimeString($setting->jam_pulang);

                // Cek jika saat ini sudah melewati jam pulang sekolah
                if ($now->greaterThan($jamPulang)) {
                    $this->buatAlpaJikaBelumAbsen($siswa);
                }
            }


            // =====================================================
            // QUERY TIMELINE
            // =====================================================

            $query = TimelineAbsensi::query()
                ->whereHas(
                    'absensi',
                    function ($query) use ($siswa) {
                        $query->where(
                            'siswa_id',
                            $siswa->id
                        );
                    }
                )
                ->with('absensi')
                ->orderBy(
                    'waktu',
                    'asc'
                );


            // =====================================================
            // FILTER TANGGAL
            // =====================================================

            if ($request->filled('tanggal')) {
                $query->whereDate(
                    'waktu',
                    $request->tanggal
                );
            }


            // =====================================================
            // AMBIL DATA
            // =====================================================

            $timeline = $query->get();


            // =====================================================
            // FORMAT DATA UNTUK REACT
            // =====================================================

            $data = $timeline->map(
                function ($item) {

                    // ---------------------------------------------
                    // WAKTU TIMELINE
                    // ---------------------------------------------

                    $tanggal = null;
                    $waktu = null;

                    if ($item->waktu) {
                        $carbonWaktu = Carbon::parse($item->waktu);
                        $tanggal = $carbonWaktu->format('Y-m-d');
                        $waktu = $carbonWaktu->format('Y-m-d H:i:s');
                    }


                    // ---------------------------------------------
                    // JAM MASUK
                    // ---------------------------------------------

                    $jamMasuk = null;

                    if ($item->absensi && $item->absensi->jam_masuk) {
                        $jamMasuk = Carbon::parse($item->absensi->jam_masuk)->format('Y-m-d H:i:s');
                    }


                    // ---------------------------------------------
                    // JAM PULANG
                    // ---------------------------------------------

                    $jamPulang = null;

                    if ($item->absensi && $item->absensi->jam_pulang) {
                        $jamPulang = Carbon::parse($item->absensi->jam_pulang)->format('Y-m-d H:i:s');
                    }


                    // ---------------------------------------------
                    // STATUS ABSENSI
                    // ---------------------------------------------

                    $status = null;

                    if ($item->absensi) {
                        $status = $item->absensi->status;
                    }


                    // ---------------------------------------------
                    // RETURN
                    // ---------------------------------------------

                    return [
                        'id' => $item->id,
                        'absensi_id' => $item->absensi_id,
                        'tanggal' => $tanggal,
                        'waktu' => $waktu,
                        'keterangan' => $item->keterangan,
                        'jam_masuk' => $jamMasuk,
                        'jam_pulang' => $jamPulang,
                        'status' => $status,
                    ];
                }
            );


            // =====================================================
            // RESPONSE
            // =====================================================

            return response()->json([
                'message' => 'Timeline berhasil diambil.',
                'data' => $data
            ]);

        } catch (\Throwable $e) {

            // =====================================================
            // ERROR
            // =====================================================

            return response()->json([
                'message' => 'Gagal mengambil timeline.',
                'error' => $e->getMessage(),
                'file' => $e->getFile(),
                'line' => $e->getLine(),
            ], 500);

        }
    }


    /*
    |--------------------------------------------------------------------------
    | HELPER: BUAT ALPA JIKA BELUM ABSEN
    |--------------------------------------------------------------------------
    */

    private function buatAlpaJikaBelumAbsen($siswa)
    {
        $absensi = Absensi::where('siswa_id', $siswa->id)
            ->whereDate('tanggal', today())
            ->first();

        // Jika sudah absen masuk, lewati
        if ($absensi && $absensi->jam_masuk !== null) {
            return;
        }

        // Jika ada izin/sakit hari ini (pending/disetujui), lewati
        $izin = IzinSakit::where('siswa_id', $siswa->id)
            ->whereDate('created_at', today())
            ->whereIn('status', ['pending', 'disetujui'])
            ->exists();

        if ($izin) {
            return;
        }

        $semester = Semester::where('aktif', true)->first();
        if (!$semester) {
            return;
        }

        // Buat record absensi Alpa jika belum ada
        if (!$absensi) {
            DB::transaction(function () use ($siswa, $semester) {
                $absensi = Absensi::create([
                    'siswa_id' => $siswa->id,
                    'semester_id' => $semester->id,
                    'tanggal' => today(),
                    'jam_masuk' => null,
                    'jam_pulang' => null,
                    'status' => 'alpa'
                ]);

                TimelineAbsensi::create([
                    'absensi_id' => $absensi->id,
                    'waktu' => Carbon::now(),
                    'keterangan' => 'Alpa - Tidak melakukan absensi'
                ]);
            });
            return;
        }

        // Update ke status Alpa jika record ada tetapi belum absen masuk
        if ($absensi->jam_masuk === null && !in_array(strtolower(trim((string) $absensi->status)), ['alpa', 'alpha', 'izin', 'sakit'])) {
            DB::transaction(function () use ($absensi) {
                $absensi->update([
                    'status' => 'alpa'
                ]);

                $sudahAdaTimeline = TimelineAbsensi::where('absensi_id', $absensi->id)
                    ->where('keterangan', 'Alpa - Tidak melakukan absensi')
                    ->exists();

                if (!$sudahAdaTimeline) {
                    TimelineAbsensi::create([
                        'absensi_id' => $absensi->id,
                        'waktu' => Carbon::now(),
                        'keterangan' => 'Alpa - Tidak melakukan absensi'
                    ]);
                }
            });
        }
    }
}