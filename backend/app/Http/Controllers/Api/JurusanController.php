<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Jurusan;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class JurusanController extends Controller
{
    // =========================
    // GET SEMUA JURUSAN
    // =========================

    public function index()
    {
        return response()->json(
            Jurusan::latest()->get()
        );
    }


    // =========================
    // TAMBAH JURUSAN
    // =========================

    public function store(Request $request)
    {
        $validated = $request->validate([
            'kode_jurusan' => 'required|unique:jurusan,kode_jurusan',
            'nama_jurusan' => 'required',
            'jumlah_kelas' => 'required|integer|min:1',
        ]);


        $jurusan = Jurusan::create([
            'kode_jurusan' => $validated['kode_jurusan'],
            'nama_jurusan' => $validated['nama_jurusan'],
            'jumlah_kelas' => $validated['jumlah_kelas'],
            'status' => 'aktif'
        ]);


        return response()->json([
            'message' => 'Jurusan berhasil dibuat',
            'data' => $jurusan
        ], 201);
    }


    // =========================
    // DETAIL
    // =========================

    public function show(Jurusan $jurusan)
    {
        return response()->json($jurusan);
    }


    // =========================
    // UPDATE
    // =========================

    public function update(
        Request $request,
        Jurusan $jurusan
    ) {

        $validated = $request->validate([
            'kode_jurusan' => [
                'required',
                Rule::unique(
                    'jurusan',
                    'kode_jurusan'
                )->ignore($jurusan->id)
            ],

            'nama_jurusan' => 'required',

            'jumlah_kelas' =>
                'required|integer|min:1',

            'status' =>
                'required|in:aktif,nonaktif'
        ]);


        $jurusan->update($validated);


        return response()->json([
            'message' =>
                'Jurusan berhasil diperbarui',
            'data' => $jurusan
        ]);
    }


    // =========================
    // HAPUS
    // =========================

    public function destroy(Jurusan $jurusan)
    {
        $jurusan->delete();


        return response()->json([
            'message' =>
                'Jurusan berhasil dihapus'
        ]);
    }


    // =========================
    // GENERATE KELAS
    // =========================

    public function generateKelas(
        Jurusan $jurusan
    ) {

        $tahunAjaran =
            date('Y') .
            '/' .
            (date('Y') + 1);


        foreach (
            ['10', '11', '12']
            as $grade
        ) {

            for (
                $i = 1;
                $i <= $jurusan->jumlah_kelas;
                $i++
            ) {

                \App\Models\Kelas::firstOrCreate(

                    [
                        'jurusan_id' =>
                            $jurusan->id,

                        'grade' =>
                            $grade,

                        'nomor_kelas' =>
                            $i,

                        'tahun_ajaran' =>
                            $tahunAjaran
                    ],

                    [
                        'status' =>
                            'aktif'
                    ]

                );

            }

        }


        return response()->json([
            'message' =>
                'Kelas berhasil dibuat'
        ]);
    }
}