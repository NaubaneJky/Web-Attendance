<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\HariLibur;
use Illuminate\Http\Request;

class HariLiburController extends Controller
{
    // =========================
    // SEMUA HARI LIBUR
    // =========================

    public function index()
    {
        return response()->json(
            HariLibur::latest('tanggal')->get()
        );
    }


    // =========================
    // TAMBAH HARI LIBUR
    // =========================

    public function store(Request $request)
    {
        $validated = $request->validate([
            'nama_libur' => 'required|string|max:255',
            'tanggal' => 'required|date'
        ]);

        $hariLibur = HariLibur::create($validated);

        return response()->json([
            'message' => 'Hari libur berhasil ditambahkan',
            'data' => $hariLibur
        ], 201);
    }


    // =========================
    // DETAIL HARI LIBUR
    // =========================

    public function show(HariLibur $hariLibur)
    {
        return response()->json($hariLibur);
    }


    // =========================
    // UPDATE HARI LIBUR
    // =========================

    public function update(
        Request $request,
        HariLibur $hariLibur
    ) {
        $validated = $request->validate([
            'nama_libur' => 'required|string|max:255',
            'tanggal' => 'required|date'
        ]);

        $hariLibur->update($validated);

        return response()->json([
            'message' => 'Hari libur berhasil diperbarui',
            'data' => $hariLibur
        ]);
    }


    // =========================
    // HAPUS HARI LIBUR
    // =========================

    public function destroy(HariLibur $hariLibur)
    {
        $hariLibur->delete();

        return response()->json([
            'message' => 'Hari libur berhasil dihapus'
        ]);
    }
}