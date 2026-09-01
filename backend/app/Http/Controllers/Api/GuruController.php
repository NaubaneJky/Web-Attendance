<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Guru;
use App\Models\User;
use App\Models\Kelas;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;

class GuruController extends Controller
{
    // =========================
    // LIST GURU
    // =========================
    public function index()
    {
        return response()->json(
            Guru::with('user')
                ->latest()
                ->get()
        );
    }


    // =========================
    // DETAIL GURU
    // =========================
    public function show(Guru $guru)
    {
        return response()->json(
            $guru->load('user')
        );
    }


    // =========================
    // TAMBAH GURU
    // =========================
    public function store(Request $request)
    {
        $validated = $request->validate([
            'username' => 'required|unique:users,username',
            'password' => 'required|min:6',

            'nip' => 'required|unique:guru,nip',
            'nama_lengkap' => 'required',

            'email' => 'nullable|email',
            'no_hp' => 'nullable',
            'alamat' => 'nullable'
        ]);


        DB::beginTransaction();

        try {

            $user = User::create([
                'username' => $validated['username'],
                'password' => Hash::make($validated['password']),
                'role' => 'guru'
            ]);


            $guru = Guru::create([
                'user_id' => $user->id,
                'nip' => $validated['nip'],
                'nama_lengkap' => $validated['nama_lengkap'],
                'email' => $validated['email'] ?? null,
                'no_hp' => $validated['no_hp'] ?? null,
                'alamat' => $validated['alamat'] ?? null,
                'status' => 'aktif'
            ]);


            DB::commit();


            return response()->json([
                'message' => 'Guru berhasil dibuat',
                'data' => $guru->load('user')
            ], 201);

        } catch (\Exception $e) {

            DB::rollBack();

            return response()->json([
                'message' => $e->getMessage()
            ], 500);
        }
    }


    // =========================
    // UPDATE GURU
    // =========================
    public function update(Request $request, Guru $guru)
    {
        $validated = $request->validate([
            'username' => [
                'required',
                Rule::unique('users', 'username')
                    ->ignore($guru->user_id)
            ],

            'password' => 'nullable|min:6',

            'nip' => [
                'required',
                Rule::unique('guru', 'nip')
                    ->ignore($guru->id)
            ],

            'nama_lengkap' => 'required',

            'email' => 'nullable|email',
            'no_hp' => 'nullable',
            'alamat' => 'nullable',
            'status' => 'required|in:aktif,nonaktif'
        ]);


        DB::beginTransaction();

        try {

            // Update User
            $user = $guru->user;

            $user->username = $validated['username'];

            if (!empty($validated['password'])) {
                $user->password = Hash::make(
                    $validated['password']
                );
            }

            $user->save();


            // Update Guru
            $guru->update([
                'nip' => $validated['nip'],
                'nama_lengkap' => $validated['nama_lengkap'],
                'email' => $validated['email'] ?? null,
                'no_hp' => $validated['no_hp'] ?? null,
                'alamat' => $validated['alamat'] ?? null,
                'status' => $validated['status']
            ]);


            DB::commit();


            return response()->json([
                'message' => 'Guru berhasil diperbarui',
                'data' => $guru->load('user')
            ]);

        } catch (\Exception $e) {

            DB::rollBack();

            return response()->json([
                'message' => $e->getMessage()
            ], 500);
        }
    }


    // =========================
    // HAPUS GURU
    // =========================
    public function destroy(Guru $guru)
    {
        DB::beginTransaction();

        try {

            $user = $guru->user;


            // Hapus guru
            $guru->delete();


            // Hapus akun user
            if ($user) {
                $user->delete();
            }


            DB::commit();


            return response()->json([
                'message' => 'Guru berhasil dihapus'
            ]);

        } catch (\Exception $e) {

            DB::rollBack();

            return response()->json([
                'message' => $e->getMessage()
            ], 500);
        }
    }


    // =========================
    // ASSIGN KELAS
    // =========================
    public function assignKelas(Request $request, Guru $guru)
    {
        $request->validate([
            'kelas_id' => 'required|exists:kelas,id'
        ]);


        $kelas = Kelas::findOrFail(
            $request->kelas_id
        );


        $guruSudahPunyaKelas = Kelas::where(
            'guru_id',
            $guru->id
        )->exists();


        if ($guruSudahPunyaKelas) {

            return response()->json([
                'message' => 'Guru sudah memiliki kelas'
            ], 422);
        }


        if ($kelas->guru_id) {

            return response()->json([
                'message' => 'Kelas sudah memiliki wali kelas'
            ], 422);
        }


        $kelas->update([
            'guru_id' => $guru->id
        ]);


        return response()->json([
            'message' => 'Wali kelas berhasil ditetapkan'
        ]);
    }
}