<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Guru;
use App\Models\Siswa;
use App\Models\Kelas;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class SiswaController extends Controller
{
    // =========================
    // SEMUA DATA SISWA
    // =========================

    public function index()
    {
        $user = auth()->user();

        // ADMIN
        if ($user->role === 'admin') {

            return response()->json(
                Siswa::with([
                    'kelas',
                    'kelas.jurusan'
                ])
                ->orderBy('nama_lengkap')
                ->get()
            );
        }


        // GURU
        if ($user->role === 'guru') {

            $guru = Guru::where(
                'user_id',
                $user->id
            )->first();

            if (!$guru) {

                return response()->json([
                    'message' => 'Data guru tidak ditemukan'
                ], 404);
            }


            $kelas = Kelas::where(
                'guru_id',
                $guru->id
            )->first();

            if (!$kelas) {

                return response()->json([
                    'message' => 'Guru belum memiliki kelas'
                ], 422);
            }


            return response()->json(
                Siswa::with([
                    'kelas',
                    'kelas.jurusan'
                ])
                ->where(
                    'kelas_id',
                    $kelas->id
                )
                ->orderBy('nama_lengkap')
                ->get()
            );
        }


        return response()->json([
            'message' => 'Tidak memiliki akses'
        ], 403);
    }


    // =========================
    // DETAIL SISWA
    // =========================

    public function show(Siswa $siswa)
    {
        return response()->json(
            $siswa->load([
                'kelas',
                'kelas.jurusan',
                'user'
            ])
        );
    }


    // =========================
    // TAMBAH SISWA
    // =========================

    public function store(Request $request)
{
    $user = auth()->user();

    if (!$user) {
        return response()->json([
            'message' => 'Unauthenticated.'
        ], 401);
    }

    if (
        $user->role !== 'admin' &&
        $user->role !== 'guru'
    ) {
        return response()->json([
            'message' => 'Tidak memiliki akses.'
        ], 403);
    }

    /*
    |--------------------------------------------------------------------------
    | CARI KELAS GURU
    |--------------------------------------------------------------------------
    */

    $kelas = null;

    if ($user->role === 'guru') {

        $guru = Guru::where(
            'user_id',
            $user->id
        )->first();

        if (!$guru) {
            return response()->json([
                'message' => 'Data guru tidak ditemukan.'
            ], 404);
        }

        $kelas = Kelas::where(
            'guru_id',
            $guru->id
        )->first();

        if (!$kelas) {
            return response()->json([
                'message' => 'Anda belum memiliki kelas.'
            ], 422);
        }
    }

    /*
    |--------------------------------------------------------------------------
    | VALIDASI
    |--------------------------------------------------------------------------
    */

    $validated = $request->validate([

        'username' =>
            'required|string|max:255|unique:users,username',

        'password' =>
            'required|string|min:6',

        'nis' =>
            'required|string|max:50|unique:siswa,nis',

        'nama_lengkap' =>
            'required|string|max:255',

        'jenis_kelamin' =>
            'required|in:L,P',

        'email' =>
            'nullable|email|max:255',

        'no_hp' =>
            'nullable|string|max:30',

        'alamat' =>
            'nullable|string',

        'status' =>
            'nullable|in:aktif,nonaktif'
    ]);

    /*
    |--------------------------------------------------------------------------
    | TENTUKAN KELAS
    |--------------------------------------------------------------------------
    */

    if ($user->role === 'guru') {

        $kelasId = $kelas->id;

    } else {

        $kelasId = $request->input('kelas_id');

        if (!$kelasId) {
            return response()->json([
                'message' => 'Kelas wajib dipilih.'
            ], 422);
        }

        $kelasExists = Kelas::find($kelasId);

        if (!$kelasExists) {
            return response()->json([
                'message' => 'Kelas tidak ditemukan.'
            ], 404);
        }
    }

    /*
    |--------------------------------------------------------------------------
    | TRANSACTION
    |--------------------------------------------------------------------------
    */

    DB::beginTransaction();

    try {

        /*
        |--------------------------------------------------------------------------
        | BUAT USER
        |--------------------------------------------------------------------------
        */

        $userSiswa = User::create([

            'username' =>
                $validated['username'],

            'password' =>
                Hash::make(
                    $validated['password']
                ),

            'role' =>
                'siswa'
        ]);


        /*
        |--------------------------------------------------------------------------
        | BUAT SISWA
        |--------------------------------------------------------------------------
        */

        $siswa = Siswa::create([

            'user_id' =>
                $userSiswa->id,

            'kelas_id' =>
                $kelasId,

            'nis' =>
                $validated['nis'],

            'nama_lengkap' =>
                $validated['nama_lengkap'],

            'jenis_kelamin' =>
                $validated['jenis_kelamin'],

            'email' =>
                $validated['email'] ?? null,

            'no_hp' =>
                $validated['no_hp'] ?? null,

            'alamat' =>
                $validated['alamat'] ?? null,

            'status' =>
                $validated['status'] ?? 'aktif'
        ]);


        DB::commit();


        /*
        |--------------------------------------------------------------------------
        | RESPONSE
        |--------------------------------------------------------------------------
        */

        return response()->json([

            'message' =>
                'Siswa berhasil ditambahkan.',

            'data' =>
                $siswa->load([
                    'kelas',
                    'kelas.jurusan'
                ])

        ], 201);


    } catch (\Exception $e) {

        DB::rollBack();

        return response()->json([

            'message' =>
                'Gagal menambahkan siswa.',

            'error' =>
                $e->getMessage()

        ], 500);
    }
}


    // =========================
    // UPDATE SISWA
    // =========================

    public function update(
        Request $request,
        Siswa $siswa
    ) {

        $user = auth()->user();


        $validated = $request->validate([

            'nis' =>
                'required|unique:siswa,nis,' . $siswa->id,

            'nama_lengkap' =>
                'required',

            'jenis_kelamin' =>
                'required|in:L,P',

            'kelas_id' =>
                'required|exists:kelas,id',

            'email' =>
                'nullable|email',

            'no_hp' =>
                'nullable',

            'alamat' =>
                'nullable',

            'status' =>
                'required|in:aktif,nonaktif'
        ]);


        // GURU HANYA BOLEH
        // MENGEDIT SISWA DI KELASNYA

        if ($user->role === 'guru') {

            $guru = Guru::where(
                'user_id',
                $user->id
            )->first();


            if (!$guru) {

                return response()->json([
                    'message' =>
                        'Data guru tidak ditemukan'
                ], 404);
            }


            $kelas = Kelas::where(
                'guru_id',
                $guru->id
            )->first();


            if (
                !$kelas ||
                $siswa->kelas_id != $kelas->id ||
                $validated['kelas_id'] != $kelas->id
            ) {

                return response()->json([
                    'message' =>
                        'Anda tidak memiliki akses ke siswa ini'
                ], 403);
            }
        }


        $siswa->update($validated);


        return response()->json([

            'message' =>
                'Data siswa berhasil diperbarui',

            'data' =>
                $siswa->load([
                    'kelas',
                    'kelas.jurusan'
                ])

        ]);
    }


    // =========================
    // HAPUS SISWA
    // =========================

    public function destroy(Siswa $siswa)
    {
        $user = auth()->user();


        // GURU HANYA BOLEH
        // HAPUS SISWA DI KELASNYA

        if ($user->role === 'guru') {

            $guru = Guru::where(
                'user_id',
                $user->id
            )->first();


            if (!$guru) {

                return response()->json([
                    'message' =>
                        'Data guru tidak ditemukan'
                ], 404);
            }


            $kelas = Kelas::where(
                'guru_id',
                $guru->id
            )->first();


            if (
                !$kelas ||
                $siswa->kelas_id != $kelas->id
            ) {

                return response()->json([
                    'message' =>
                        'Anda tidak memiliki akses ke siswa ini'
                ], 403);
            }
        }


        DB::beginTransaction();

        try {

            $userId = $siswa->user_id;

            $siswa->delete();


            if ($userId) {

                User::where(
                    'id',
                    $userId
                )->delete();
            }


            DB::commit();


            return response()->json([

                'message' =>
                    'Siswa berhasil dihapus'

            ]);


        } catch (\Exception $e) {

            DB::rollBack();

            return response()->json([

                'message' =>
                    $e->getMessage()

            ], 500);
        }
    }

    public function resetPassword(
        Request $request,
        Siswa $siswa
    ) {

        $user = auth()->user();


        // =========================
        // HANYA GURU / ADMIN
        // =========================

        if (
            $user->role !== 'admin' &&
            $user->role !== 'guru'
        ) {

            return response()->json([
                'message' =>
                    'Tidak memiliki akses'
            ], 403);
        }


        // =========================
        // JIKA GURU
        // =========================

        if ($user->role === 'guru') {

            $guru = Guru::where(
                'user_id',
                $user->id
            )->first();


            if (!$guru) {

                return response()->json([
                    'message' =>
                        'Data guru tidak ditemukan'
                ], 404);
            }


            $kelas = Kelas::where(
                'guru_id',
                $guru->id
            )->first();


            if (
                !$kelas ||
                $siswa->kelas_id != $kelas->id
            ) {

                return response()->json([
                    'message' =>
                        'Anda tidak memiliki akses ke siswa ini'
                ], 403);
            }
        }


        // =========================
        // VALIDASI PASSWORD
        // =========================

        $validated = $request->validate([
            'password' =>
                'required|string|min:6|confirmed'
        ]);


        // =========================
        // USER SISWA
        // =========================

        if (!$siswa->user_id) {

            return response()->json([
                'message' =>
                    'Siswa tidak memiliki akun.'
            ], 422);
        }


        $siswaUser = User::find(
            $siswa->user_id
        );


        if (!$siswaUser) {

            return response()->json([
                'message' =>
                    'Akun siswa tidak ditemukan.'
            ], 404);
        }


        // =========================
        // RESET PASSWORD
        // =========================

        $siswaUser->password =
            Hash::make(
                $validated['password']
            );

        $siswaUser->save();


        return response()->json([
            'message' =>
                'Password siswa berhasil direset.'
        ]);
    }

    public function kelasSiswa()
{
    $user = auth()->user();

    // =====================================================
    // CEK LOGIN
    // =====================================================

    if (!$user) {
        return response()->json([
            'message' => 'Unauthenticated.'
        ], 401);
    }

    // =====================================================
    // CEK ROLE
    // =====================================================

    if ($user->role !== 'siswa') {
        return response()->json([
            'message' => 'Hanya siswa yang dapat mengakses halaman ini.'
        ], 403);
    }

    // =====================================================
    // CARI DATA SISWA
    // =====================================================

    $siswa = Siswa::where(
        'user_id',
        $user->id
    )->first();

    // =====================================================
    // SISWA TIDAK DITEMUKAN
    // =====================================================

    if (!$siswa) {
        return response()->json([
            'message' => 'Data siswa tidak ditemukan.',
            'data' => null
        ], 404);
    }

    // =====================================================
    // SISWA BELUM MEMILIKI KELAS
    // =====================================================

    if (!$siswa->kelas_id) {
        return response()->json([
            'message' => 'Siswa belum memiliki kelas.',
            'data' => null
        ]);
    }

    // =====================================================
    // AMBIL KELAS
    // =====================================================

    $kelas = $siswa->kelas()
        ->with([
            'jurusan',
            'guru',
            'siswa'
        ])
        ->first();

    // =====================================================
    // KELAS TIDAK DITEMUKAN
    // =====================================================

    if (!$kelas) {
        return response()->json([
            'message' => 'Data kelas tidak ditemukan.',
            'data' => null
        ], 404);
    }

    // =====================================================
    // RESPONSE
    // =====================================================

    return response()->json([
        'message' => 'Data kelas siswa berhasil diambil.',
        'data' => $kelas
    ]);
}
}