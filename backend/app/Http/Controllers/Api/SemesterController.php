<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Semester;

class SemesterController extends Controller
{
    // =========================
    // SEMUA SEMESTER
    // =========================

    public function index()
    {
        return response()->json(
            Semester::latest()->get()
        );
    }


    // =========================
    // TAMBAH SEMESTER
    // =========================

    public function store(Request $request)
    {
        $validated = $request->validate([
            'nama_semester' => 'required|string|max:100',
            'tanggal_mulai' => 'required|date',
            'tanggal_selesai' => 'required|date|after:tanggal_mulai',
        ]);

        // Matikan semua semester sebelumnya
        Semester::query()->update([
            'aktif' => false
        ]);

        // Semester baru otomatis aktif
        $semester = Semester::create([
            'nama_semester' => $validated['nama_semester'],
            'tanggal_mulai' => $validated['tanggal_mulai'],
            'tanggal_selesai' => $validated['tanggal_selesai'],
            'aktif' => true
        ]);

        return response()->json([
            'message' => 'Semester berhasil dibuat',
            'data' => $semester
        ], 201);
    }


    // =========================
    // DETAIL SEMESTER
    // =========================

    public function show(Semester $semester)
    {
        return response()->json($semester);
    }


    // =========================
    // UPDATE SEMESTER
    // =========================

    public function update(Request $request, Semester $semester)
{
    $validated = $request->validate([
        'nama_semester' => 'required|string|max:100',
        'tanggal_mulai' => 'required|date',
        'tanggal_selesai' => 'required|date|after:tanggal_mulai',
        'aktif' => 'required|boolean',
    ]);


    // =========================================
    // AKTIFKAN SEMESTER INI
    // =========================================

    if ($validated['aktif']) {

        Semester::where(
            'id',
            '!=',
            $semester->id
        )->update([
            'aktif' => false
        ]);

    }


    // =========================================
    // UPDATE
    // =========================================

    $semester->update($validated);


    return response()->json([

        'message' =>
            'Semester berhasil diperbarui',

        'data' => $semester

    ]);
}


    // =========================
    // HAPUS SEMESTER
    // =========================

    public function destroy(Semester $semester)
    {
        $semester->delete();

        return response()->json([
            'message' => 'Semester berhasil dihapus'
        ]);
    }
}