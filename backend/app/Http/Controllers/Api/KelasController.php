<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Kelas;
use App\Models\Guru;
use App\Models\Siswa;
use Illuminate\Http\Request;

class KelasController extends Controller
{
    // =========================================================
    // SEMUA KELAS
    // =========================================================

    public function index()
    {
        $user = auth()->user();

        // =====================================================
        // ADMIN
        // =====================================================

        if ($user->role === 'admin') {

            $kelas = Kelas::with([
                'jurusan',
                'guru'
            ])
            ->latest()
            ->get();

            return response()->json($kelas);
        }


        // =====================================================
        // GURU
        // =====================================================

        if ($user->role === 'guru') {

            $guru = Guru::where(
                'user_id',
                $user->id
            )->first();

            if (!$guru) {

                return response()->json([
                    'message' => 'Data guru tidak ditemukan.',
                    'data' => []
                ], 404);
            }

            $kelas = Kelas::with([
                'jurusan',
                'guru',
                'siswa'
            ])
            ->where('guru_id', $guru->id)
            ->latest()
            ->get();

            return response()->json($kelas);
        }


        // =====================================================
        // SISWA
        // =====================================================

        if ($user->role === 'siswa') {

            $siswa = Siswa::where(
                'user_id',
                $user->id
            )->first();

            if (!$siswa) {

                return response()->json([
                    'message' => 'Data siswa tidak ditemukan.'
                ], 404);
            }

            $kelas = Kelas::with([
                'jurusan',
                'guru'
            ])
            ->where(
                'id',
                $siswa->kelas_id
            )
            ->first();

            if (!$kelas) {

                return response()->json([
                    'message' => 'Siswa belum memiliki kelas.',
                    'data' => null
                ]);
            }

            return response()->json([
                'message' => 'Data kelas berhasil diambil.',
                'data' => $kelas
            ]);
        }


        // =====================================================
        // ROLE TIDAK DIKENAL
        // =====================================================

        return response()->json([
            'message' => 'Tidak memiliki akses.'
        ], 403);
    }


    // =========================================================
    // DETAIL KELAS
    // =========================================================

    public function show(Kelas $kelas)
    {
        return response()->json(
            $kelas->load([
                'jurusan',
                'guru',
                'siswa'
            ])
        );
    }


    // =========================================================
    // TAMBAH KELAS
    // =========================================================

    public function store(Request $request)
    {
        $validated = $request->validate([
            'guru_id' =>
                'nullable|exists:guru,id',

            'jurusan_id' =>
                'required|exists:jurusan,id',

            'grade' =>
                'required|in:10,11,12',

            'nomor_kelas' =>
                'required|integer|min:1',

            'tahun_ajaran' =>
                'required|string|max:20',

            'status' =>
                'required|in:aktif,nonaktif'
        ]);


        // =====================================================
        // CEK GURU SUDAH MENJADI WALI
        // =====================================================

        if (!empty($validated['guru_id'])) {

            $guruSudahDipakai = Kelas::where(
                'guru_id',
                $validated['guru_id']
            )->exists();

            if ($guruSudahDipakai) {

                return response()->json([
                    'message' =>
                        'Guru tersebut sudah menjadi wali kelas lain.'
                ], 422);
            }
        }


        $kelas = Kelas::create($validated);


        return response()->json([
            'message' =>
                'Kelas berhasil dibuat.',

            'data' =>
                $kelas->fresh()->load([
                    'jurusan',
                    'guru',
                    'siswa'
                ])
        ], 201);
    }


    // =========================================================
    // UPDATE KELAS
    // =========================================================

    public function update(Request $request, $id)
    {
        $kelas = Kelas::find($id);

        if (!$kelas) {

            return response()->json([
                'message' => 'Kelas tidak ditemukan.',
                'id' => $id
            ], 404);
        }


        $validated = $request->validate([
            'guru_id' =>
                'nullable|exists:guru,id',

            'jurusan_id' =>
                'required|exists:jurusan,id',

            'grade' =>
                'required|in:10,11,12',

            'nomor_kelas' =>
                'required|integer|min:1',

            'tahun_ajaran' =>
                'required|string|max:255',

            'status' =>
                'required|in:aktif,nonaktif'
        ]);


        // =====================================================
        // CEK GURU SUDAH DIPAKAI KELAS LAIN
        // =====================================================

        if (!empty($validated['guru_id'])) {

            $guruSudahDipakai = Kelas::where(
                'guru_id',
                $validated['guru_id']
            )
            ->where(
                'id',
                '!=',
                $kelas->id
            )
            ->exists();

            if ($guruSudahDipakai) {

                return response()->json([
                    'message' =>
                        'Guru tersebut sudah menjadi wali kelas lain.'
                ], 422);
            }
        }


        $kelas->update([
            'guru_id' =>
                $validated['guru_id'] ?? null,

            'jurusan_id' =>
                $validated['jurusan_id'],

            'grade' =>
                $validated['grade'],

            'nomor_kelas' =>
                $validated['nomor_kelas'],

            'tahun_ajaran' =>
                $validated['tahun_ajaran'],

            'status' =>
                $validated['status']
        ]);


        return response()->json([
            'message' =>
                'Kelas berhasil diperbarui.',

            'data' =>
                $kelas->fresh()->load([
                    'jurusan',
                    'guru',
                    'siswa'
                ])
        ]);
    }


    // =========================================================
    // HAPUS KELAS
    // =========================================================

    public function destroy(Kelas $kelas)
    {
        $kelas->delete();

        return response()->json([
            'message' =>
                'Kelas berhasil dihapus.'
        ]);
    }


    // =========================================================
    // KELAS TANPA WALI
    // =========================================================

    public function unassigned()
    {
        return response()->json(
            Kelas::with('jurusan')
                ->whereNull('guru_id')
                ->get()
        );
    }


    // =========================================================
    // KELAS SAYA - GURU
    // =========================================================

    public function kelasSaya()
    {
        $user = auth()->user();

        // =====================================================
        // CEK ROLE
        // =====================================================

        if ($user->role !== 'guru') {

            return response()->json([
                'message' =>
                    'Hanya guru yang dapat mengakses halaman ini.',
                'data' => []
            ], 403);
        }


        // =====================================================
        // CARI DATA GURU
        // =====================================================

        $guru = Guru::where(
            'user_id',
            $user->id
        )->first();

        if (!$guru) {

            return response()->json([
                'message' =>
                    'Data guru tidak ditemukan.',
                'data' => []
            ], 404);
        }


        // =====================================================
        // AMBIL SEMUA KELAS YANG DIAMPU
        // =====================================================

        $kelas = Kelas::with([
            'jurusan',
            'guru',
            'siswa'
        ])
        ->where(
            'guru_id',
            $guru->id
        )
        ->latest()
        ->get();


        // =====================================================
        // FORMAT DATA UNTUK FRONTEND
        // =====================================================

        $data = $kelas->map(function ($item) {

            $namaJurusan =
                $item->jurusan?->nama
                ??
                $item->jurusan?->nama_jurusan
                ??
                'Jurusan';

            return [
                'id' =>
                    $item->id,

                'nama_kelas' =>
                    trim(
                        $item->grade .
                        ' ' .
                        $namaJurusan .
                        ' ' .
                        $item->nomor_kelas
                    ),

                'grade' =>
                    $item->grade,

                'nomor_kelas' =>
                    $item->nomor_kelas,

                'tahun_ajaran' =>
                    $item->tahun_ajaran,

                'status' =>
                    $item->status,

                'jumlah_siswa' =>
                    $item->siswa
                        ? $item->siswa->count()
                        : 0,

                'jurusan' =>
                    $item->jurusan,

                'guru' =>
                    $item->guru
            ];
        })->values();


        // =====================================================
        // RESPONSE
        // =====================================================

        return response()->json([
            'message' =>
                'Data kelas guru berhasil diambil.',

            'data' =>
                $data
        ]);
    }


    // =========================================================
    // KELAS SAYA - SISWA
    // =========================================================

    public function kelasSiswa()
    {
        $user = auth()->user();

        if ($user->role !== 'siswa') {

            return response()->json([
                'message' =>
                    'Hanya siswa yang dapat mengakses halaman ini.'
            ], 403);
        }


        $siswa = Siswa::where(
            'user_id',
            $user->id
        )->first();

        if (!$siswa) {

            return response()->json([
                'message' =>
                    'Data siswa tidak ditemukan.',
                'data' => null
            ], 404);
        }


        $kelas = Kelas::with([
            'jurusan',
            'guru',
            'siswa'
        ])
        ->where(
            'id',
            $siswa->kelas_id
        )
        ->first();


        if (!$kelas) {

            return response()->json([
                'message' =>
                    'Siswa belum memiliki kelas.',
                'data' => null
            ]);
        }


        return response()->json([
            'message' =>
                'Data kelas siswa berhasil diambil.',

            'data' =>
                $kelas
        ]);
    }
}