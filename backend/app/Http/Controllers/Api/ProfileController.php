<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Siswa;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;

class ProfileController extends Controller
{
    // =====================================================
    // GET PROFILE SISWA
    // =====================================================

    public function show(Request $request)
    {
        $user = $request->user();

        // -------------------------------------------------
        // AMBIL DATA SISWA
        // -------------------------------------------------

        $siswa = Siswa::with('kelas')
            ->where('user_id', $user->id)
            ->first();

        // -------------------------------------------------
        // URL FOTO
        // -------------------------------------------------

        $fotoUrl = null;

        if ($siswa && $siswa->foto) {

            $fotoUrl = asset(
                'storage/' . ltrim($siswa->foto, '/')
            );

        }

        // -------------------------------------------------
        // RESPONSE
        // -------------------------------------------------

        return response()->json([

            'message' =>
                'Data profil berhasil diambil.',

            'data' => [

                // =================================================
                // USER
                // =================================================

                'id' =>
                    $user->id,

                'username' =>
                    $user->username,

                'role' =>
                    $user->role,


                // =================================================
                // SISWA
                // =================================================

                'siswa' => $siswa ? [

                    'id' =>
                        $siswa->id,

                    'user_id' =>
                        $siswa->user_id,

                    'kelas_id' =>
                        $siswa->kelas_id,

                    'nis' =>
                        $siswa->nis,

                    'nama_lengkap' =>
                        $siswa->nama_lengkap,

                    'jenis_kelamin' =>
                        $siswa->jenis_kelamin,

                    'email' =>
                        $siswa->email,

                    'no_hp' =>
                        $siswa->no_hp,

                    'alamat' =>
                        $siswa->alamat,

                    'foto' =>
                        $siswa->foto,

                    'foto_url' =>
                        $fotoUrl,

                    'status' =>
                        $siswa->status,

                    // -----------------------------------------
                    // DATA KELAS
                    // -----------------------------------------

                    'kelas' => $siswa->kelas ? [

                        'id' =>
                            $siswa->kelas->id,

                        'nama_kelas' =>
                            $siswa->kelas->nama_kelas,

                    ] : null,

                ] : null,

            ]

        ]);
    }


    // =====================================================
    // UPDATE PROFILE SISWA
    // =====================================================

    public function update(Request $request)
    {
        $user = $request->user();

        // -------------------------------------------------
        // AMBIL SISWA
        // -------------------------------------------------

        $siswa = Siswa::where(
            'user_id',
            $user->id
        )->first();

        if (!$siswa) {

            return response()->json([

                'message' =>
                    'Data siswa tidak ditemukan.'

            ], 404);

        }


        // =================================================
        // VALIDASI
        // =================================================

        $validated = $request->validate([

            // -------------------------------------------------
            // USER
            // -------------------------------------------------

            'username' => [
                'required',
                'string',
                'max:30',
                'unique:users,username,' . $user->id,
            ],


            // -------------------------------------------------
            // SISWA
            // -------------------------------------------------

            'nis' => [
                'required',
                'string',
                'max:20',
                'unique:siswa,nis,' . $siswa->id,
            ],

            'nama_lengkap' => [
                'required',
                'string',
                'max:100',
            ],

            'jenis_kelamin' => [
                'required',
                'in:L,P',
            ],

            'email' => [
                'nullable',
                'email',
                'max:255',
            ],

            'no_hp' => [
                'nullable',
                'string',
                'max:15',
            ],

            'alamat' => [
                'nullable',
                'string',
            ],


            // -------------------------------------------------
            // PASSWORD
            // -------------------------------------------------

            'password_lama' => [
                'nullable',
                'string',
            ],

            'password_baru' => [
                'nullable',
                'string',
                'min:6',
                'confirmed',
            ],


            // -------------------------------------------------
            // FOTO
            // -------------------------------------------------

            'foto' => [
                'nullable',
                'image',
                'mimes:jpg,jpeg,png,webp',
                'max:2048',
            ],


            // -------------------------------------------------
            // HAPUS FOTO
            // -------------------------------------------------

            'hapus_foto' => [
                'nullable',
                'boolean',
            ],

        ]);


        // =====================================================
        // UPDATE USERNAME
        // =====================================================

        $user->username =
            $validated['username'];


        // =====================================================
        // UPDATE PASSWORD
        // =====================================================

        if (
            !empty(
                $validated['password_baru']
            )
        ) {

            // -------------------------------------------------
            // PASSWORD LAMA WAJIB
            // -------------------------------------------------

            if (
                empty(
                    $validated['password_lama']
                )
            ) {

                throw ValidationException::withMessages([

                    'password_lama' =>
                        'Password lama wajib diisi.'

                ]);

            }


            // -------------------------------------------------
            // CEK PASSWORD LAMA
            // -------------------------------------------------

            if (
                !Hash::check(
                    $validated['password_lama'],
                    $user->password
                )
            ) {

                throw ValidationException::withMessages([

                    'password_lama' =>
                        'Password lama tidak benar.'

                ]);

            }


            // -------------------------------------------------
            // SIMPAN PASSWORD BARU
            // -------------------------------------------------

            $user->password =
                Hash::make(
                    $validated['password_baru']
                );

        }


        // =====================================================
        // SIMPAN USER
        // =====================================================

        $user->save();


        // =====================================================
        // UPDATE DATA SISWA
        // =====================================================

        $siswa->nis =
            $validated['nis'];

        $siswa->nama_lengkap =
            $validated['nama_lengkap'];

        $siswa->jenis_kelamin =
            $validated['jenis_kelamin'];

        $siswa->email =
            $validated['email'] ?? null;

        $siswa->no_hp =
            $validated['no_hp'] ?? null;

        $siswa->alamat =
            $validated['alamat'] ?? null;


        // =====================================================
        // HAPUS FOTO
        // =====================================================

        if (
            !empty(
                $validated['hapus_foto']
            ) &&
            $validated['hapus_foto'] == true
        ) {

            if (
                $siswa->foto &&
                Storage::disk('public')->exists(
                    $siswa->foto
                )
            ) {

                Storage::disk('public')->delete(
                    $siswa->foto
                );

            }

            $siswa->foto = null;

        }


        // =====================================================
        // UPLOAD FOTO BARU
        // =====================================================

        if ($request->hasFile('foto')) {

            // -------------------------------------------------
            // HAPUS FOTO LAMA
            // -------------------------------------------------

            if (
                $siswa->foto &&
                Storage::disk('public')->exists(
                    $siswa->foto
                )
            ) {

                Storage::disk('public')->delete(
                    $siswa->foto
                );

            }


            // -------------------------------------------------
            // SIMPAN FOTO BARU
            // -------------------------------------------------

            $path =
                $request->file('foto')
                    ->store(
                        'foto/siswa',
                        'public'
                    );


            $siswa->foto =
                $path;

        }


        // =====================================================
        // SIMPAN SISWA
        // =====================================================

        $siswa->save();


        // =====================================================
        // LOAD ULANG DATA
        // =====================================================

        $siswa->load('kelas');


        // =====================================================
        // URL FOTO
        // =====================================================

        $fotoUrl = null;

        if ($siswa->foto) {

            $fotoUrl = asset(
                'storage/' . ltrim(
                    $siswa->foto,
                    '/'
                )
            );

        }


        // =====================================================
        // RESPONSE
        // =====================================================

        return response()->json([

            'message' =>
                'Profil berhasil diperbarui.',

            'data' => [

                // =================================================
                // USER
                // =================================================

                'id' =>
                    $user->id,

                'username' =>
                    $user->username,

                'role' =>
                    $user->role,


                // =================================================
                // SISWA
                // =================================================

                'siswa' => [

                    'id' =>
                        $siswa->id,

                    'user_id' =>
                        $siswa->user_id,

                    'kelas_id' =>
                        $siswa->kelas_id,

                    'nis' =>
                        $siswa->nis,

                    'nama_lengkap' =>
                        $siswa->nama_lengkap,

                    'jenis_kelamin' =>
                        $siswa->jenis_kelamin,

                    'email' =>
                        $siswa->email,

                    'no_hp' =>
                        $siswa->no_hp,

                    'alamat' =>
                        $siswa->alamat,

                    'foto' =>
                        $siswa->foto,

                    'foto_url' =>
                        $fotoUrl,

                    'status' =>
                        $siswa->status,


                    // =================================================
                    // KELAS
                    // =================================================

                    'kelas' =>
                        $siswa->kelas ? [

                            'id' =>
                                $siswa->kelas->id,

                            'nama_kelas' =>
                                $siswa->kelas->nama_kelas,

                        ] : null,

                ],

            ]

        ]);

    }
}