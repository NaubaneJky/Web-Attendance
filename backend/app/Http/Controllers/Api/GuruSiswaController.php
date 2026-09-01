<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;

use App\Models\Guru;
use App\Models\Siswa;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;


class GuruSiswaController extends Controller
{

    /*
    |--------------------------------------------------------------------------
    | MENDAPATKAN GURU YANG SEDANG LOGIN
    |--------------------------------------------------------------------------
    */

    private function getGuru(Request $request)
    {
        return Guru::where(
            'user_id',
            $request->user()->id
        )->firstOrFail();
    }


    /*
    |--------------------------------------------------------------------------
    | CEK SISWA MILIK GURU
    |--------------------------------------------------------------------------
    */

    private function getSiswaGuru(
        Request $request,
        Siswa $siswa
    ) {

        $guru = $this->getGuru($request);


        return Siswa::where(
            'id',
            $siswa->id
        )

        ->whereHas(
            'kelas',
            function ($query) use ($guru) {

                $query->where(
                    'guru_id',
                    $guru->id
                );

            }
        )

        ->with([
            'kelas',
            'kelas.jurusan',
            'user'
        ])

        ->firstOrFail();

    }


    /*
    |--------------------------------------------------------------------------
    | INDEX
    |--------------------------------------------------------------------------
    |
    | Menampilkan semua siswa dari kelas yang diajar guru
    |
    */

    public function index(Request $request)
    {

        $guru = $this->getGuru($request);


        $siswa = Siswa::query()

            ->whereHas(
                'kelas',
                function ($query) use ($guru) {

                    $query->where(
                        'guru_id',
                        $guru->id
                    );

                }
            )

            ->with([
                'kelas',
                'kelas.jurusan'
            ])

            ->orderBy(
                'nama_lengkap'
            )

            ->get();


        return response()->json([

            'data' => $siswa

        ]);

    }


    /*
    |--------------------------------------------------------------------------
    | SHOW
    |--------------------------------------------------------------------------
    */

    public function show(
        Request $request,
        Siswa $siswa
    ) {

        $siswa =
            $this->getSiswaGuru(
                $request,
                $siswa
            );


        return response()->json([

            'data' => $siswa

        ]);

    }


    /*
    |--------------------------------------------------------------------------
    | UPDATE
    |--------------------------------------------------------------------------
    |
    | Guru hanya boleh mengubah data siswa
    | dari kelas yang dia ajar.
    |
    */

    public function update(
        Request $request,
        Siswa $siswa
    ) {

        $siswa =
            $this->getSiswaGuru(
                $request,
                $siswa
            );


        $validated =
            $request->validate([

                'nama_lengkap' => [
                    'required',
                    'string',
                    'max:255'
                ],

                'jenis_kelamin' => [
                    'required',
                    'in:L,P'
                ],

                'email' => [
                    'nullable',
                    'email',
                    'max:255'
                ],

                'no_hp' => [
                    'nullable',
                    'string',
                    'max:30'
                ],

                'alamat' => [
                    'nullable',
                    'string'
                ],

                'status' => [
                    'required',
                    'in:aktif,nonaktif'
                ]

            ]);


        $siswa->update(
            $validated
        );


        return response()->json([

            'message' =>
                'Data siswa berhasil diperbarui.',

            'data' =>
                $siswa->load([
                    'kelas',
                    'kelas.jurusan'
                ])

        ]);

    }


    /*
    |--------------------------------------------------------------------------
    | RESET PASSWORD
    |--------------------------------------------------------------------------
    |
    | Guru memberikan password baru.
    |
    */

    public function resetPassword(
        Request $request,
        Siswa $siswa
    ) {

        $siswa =
            $this->getSiswaGuru(
                $request,
                $siswa
            );


        $validated =
            $request->validate([

                'password' => [
                    'required',
                    'string',
                    'min:6',
                    'max:100'
                ]

            ]);


        if (!$siswa->user) {

            return response()->json([

                'message' =>
                    'Siswa belum memiliki akun.'

            ], 422);

        }


        $siswa->user->update([

            'password' =>
                Hash::make(
                    $validated['password']
                )

        ]);


        return response()->json([

            'message' =>
                'Password siswa berhasil direset.'

        ]);

    }

}