import { useEffect, useState } from "react";

import {
    FaEdit,
    FaTrash,
    FaPlus,
    FaTimes
} from "react-icons/fa";

import api from "../../services/api";

import { useAppData } from "../../context/AppDataContext";

import "../../css/admin/kelas.css";


function Kelas() {

    // =====================================================
    // DATA DARI APP DATA CONTEXT
    // =====================================================

    const {
        data: appData
    } = useAppData();


    // =====================================================
    // DATA
    // =====================================================

    const [kelas, setKelas] = useState(
        appData.kelas || []
    );

    const [guru, setGuru] = useState(
        appData.guru || []
    );

    const [jurusan, setJurusan] = useState(
        appData.jurusan || []
    );


    // =====================================================
    // UPDATE DATA DARI CONTEXT
    // =====================================================

    useEffect(() => {

        setKelas(
            appData.kelas || []
        );

    }, [appData.kelas]);


    useEffect(() => {

        setGuru(
            appData.guru || []
        );

    }, [appData.guru]);


    useEffect(() => {

        setJurusan(
            appData.jurusan || []
        );

    }, [appData.jurusan]);


    // =====================================================
    // MODAL
    // =====================================================

    const [modalOpen, setModalOpen] =
        useState(false);


    const [editMode, setEditMode] =
        useState(false);


    const [selectedId, setSelectedId] =
        useState(null);


    // =====================================================
    // FORM
    // =====================================================

    const [form, setForm] = useState({

        guru_id: "",

        jurusan_id: "",

        grade: "10",

        nomor_kelas: "",

        tahun_ajaran: "",

        status: "aktif"

    });


    // =====================================================
    // LOAD DATA TERBARU
    // =====================================================
    //
    // Tidak ada loading.
    //
    // Data lama tetap ditampilkan ketika request
    // berjalan di background.
    // =====================================================

    const refreshData = async () => {

        try {

            const [
                kelasResponse,
                guruResponse,
                jurusanResponse
            ] = await Promise.all([

                api.get("/kelas"),

                api.get("/guru"),

                api.get("/jurusan")

            ]);


            const kelasData =
                Array.isArray(
                    kelasResponse.data
                )
                    ? kelasResponse.data
                    : kelasResponse.data?.data || [];


            const guruData =
                Array.isArray(
                    guruResponse.data
                )
                    ? guruResponse.data
                    : guruResponse.data?.data || [];


            const jurusanData =
                Array.isArray(
                    jurusanResponse.data
                )
                    ? jurusanResponse.data
                    : jurusanResponse.data?.data || [];


            setKelas(kelasData);

            setGuru(guruData);

            setJurusan(jurusanData);


        } catch (error) {

            console.error(
                "Gagal memperbarui data kelas:",
                error
            );

        }

    };


    // =====================================================
    // BUKA TAMBAH
    // =====================================================

    const openTambah = () => {

        setEditMode(false);

        setSelectedId(null);


        setForm({

            guru_id: "",

            jurusan_id: "",

            grade: "10",

            nomor_kelas: "",

            tahun_ajaran: "",

            status: "aktif"

        });


        setModalOpen(true);

    };


    // =====================================================
    // BUKA EDIT
    // =====================================================

    const openEdit = (item) => {

        setEditMode(true);

        setSelectedId(item.id);


        setForm({

            guru_id:
                item.guru_id || "",

            jurusan_id:
                item.jurusan_id || "",

            grade:
                item.grade || "10",

            nomor_kelas:
                item.nomor_kelas || "",

            tahun_ajaran:
                item.tahun_ajaran || "",

            status:
                item.status || "aktif"

        });


        setModalOpen(true);

    };


    // =====================================================
    // CLOSE MODAL
    // =====================================================

    const closeModal = () => {

        setModalOpen(false);

        setEditMode(false);

        setSelectedId(null);

    };


    // =====================================================
    // HANDLE INPUT
    // =====================================================

    const handleChange = (e) => {

        const {
            name,
            value
        } = e.target;


        setForm(prev => ({

            ...prev,

            [name]: value

        }));

    };


    // =====================================================
    // SUBMIT
    // =====================================================

    const handleSubmit = async (e) => {

        e.preventDefault();


        try {

            const payload = {

                guru_id:
                    form.guru_id
                        ? Number(form.guru_id)
                        : null,

                jurusan_id:
                    form.jurusan_id
                        ? Number(form.jurusan_id)
                        : null,

                grade:
                    String(form.grade),

                nomor_kelas:
                    Number(form.nomor_kelas),

                tahun_ajaran:
                    form.tahun_ajaran.trim(),

                status:
                    form.status

            };


            // =================================================
            // EDIT
            // =================================================

            if (editMode) {

                await api.put(

                    `/kelas/${selectedId}`,

                    payload

                );


                alert(
                    "Kelas berhasil diperbarui"
                );

            }


            // =================================================
            // TAMBAH
            // =================================================

            else {

                await api.post(

                    "/kelas",

                    payload

                );


                alert(
                    "Kelas berhasil ditambahkan"
                );

            }


            // =================================================
            // CLOSE
            // =================================================

            closeModal();


            // =================================================
            // UPDATE DATA
            // =================================================

            await refreshData();


        } catch (error) {

            console.error(
                "Gagal menyimpan data kelas:",
                error
            );


            const errors =
                error.response?.data?.errors;


            if (errors) {

                const firstError =
                    Object.values(errors)[0]?.[0];


                alert(

                    firstError ||

                    "Data tidak valid"

                );

            } else {

                alert(

                    error.response?.data?.message ||

                    "Gagal menyimpan data kelas"

                );

            }

        }

    };


    // =====================================================
    // DELETE
    // =====================================================

    const handleDelete = async (id) => {

        const yakin =
            window.confirm(
                "Yakin ingin menghapus kelas ini?"
            );


        if (!yakin) {

            return;

        }


        try {

            await api.delete(
                `/kelas/${id}`
            );


            alert(
                "Kelas berhasil dihapus"
            );


            await refreshData();


        } catch (error) {

            console.error(
                "Gagal menghapus kelas:",
                error
            );


            alert(

                error.response?.data?.message ||

                "Gagal menghapus kelas"

            );

        }

    };


    // =====================================================
    // RENDER
    // =====================================================

    return (

        <div className="kelas-page">


            {/* =================================================
                HEADER
            ================================================= */}

            <div className="kelas-header">

                <div>

                    <h1>
                        Daftar Kelas
                    </h1>


                    <p>
                        Kelola kelas yang tersedia
                        dalam sistem.
                    </p>

                </div>


                <button
                    className="btn-tambah"
                    onClick={openTambah}
                >

                    <FaPlus />

                    Tambah Kelas

                </button>

            </div>


            {/* =================================================
                TABLE
            ================================================= */}

            <div className="kelas-table">

                <table>

                    <thead>

                        <tr>

                            <th>
                                No
                            </th>

                            <th>
                                Kelas
                            </th>

                            <th>
                                Jurusan
                            </th>

                            <th>
                                Tahun Ajaran
                            </th>

                            <th>
                                Wali Kelas
                            </th>

                            <th>
                                Status
                            </th>

                            <th>
                                Aksi
                            </th>

                        </tr>

                    </thead>


                    <tbody>

                        {kelas.length === 0 ? (

                            <tr>

                                <td
                                    colSpan="7"
                                    className="empty"
                                >

                                    Belum ada kelas.

                                </td>

                            </tr>

                        ) : (

                            kelas.map(
                                (item, index) => (

                                    <tr
                                        key={item.id}
                                    >

                                        {/* NO */}

                                        <td>

                                            {index + 1}

                                        </td>


                                        {/* KELAS */}

                                        <td>

                                            <strong>

                                                {item.grade}

                                                {" "}

                                                {
                                                    item.jurusan
                                                        ?.kode_jurusan
                                                }

                                                {" "}

                                                {
                                                    item.nomor_kelas
                                                }

                                            </strong>

                                        </td>


                                        {/* JURUSAN */}

                                        <td>

                                            {
                                                item.jurusan
                                                    ?.nama_jurusan

                                                || "-"

                                            }

                                        </td>


                                        {/* TAHUN AJARAN */}

                                        <td>

                                            {
                                                item.tahun_ajaran
                                            }

                                        </td>


                                        {/* WALI KELAS */}

                                        <td>

                                            {
                                                item.guru
                                                    ?.nama_lengkap

                                                || "-"

                                            }

                                        </td>


                                        {/* STATUS */}

                                        <td>

                                            <span
                                                className={

                                                    item.status ===
                                                    "aktif"

                                                        ? "status aktif"

                                                        : "status nonaktif"

                                                }
                                            >

                                                {
                                                    item.status
                                                }

                                            </span>

                                        </td>


                                        {/* AKSI */}

                                        <td>

                                            <div className="actions">


                                                {/* EDIT */}

                                                <button
                                                    className="btn-edit"
                                                    title="Edit"
                                                    onClick={() =>
                                                        openEdit(
                                                            item
                                                        )
                                                    }
                                                >

                                                    <FaEdit />

                                                </button>


                                                {/* DELETE */}

                                                <button
                                                    className="btn-delete"
                                                    title="Hapus"
                                                    onClick={() =>
                                                        handleDelete(
                                                            item.id
                                                        )
                                                    }
                                                >

                                                    <FaTrash />

                                                </button>


                                            </div>

                                        </td>


                                    </tr>

                                )

                            )

                        )}

                    </tbody>

                </table>

            </div>


            {/* =================================================
                MODAL
            ================================================= */}

            {modalOpen && (

                <div className="modal-overlay">

                    <div className="modal">


                        {/* HEADER */}

                        <div className="modal-header">

                            <div>

                                <h2>

                                    {
                                        editMode

                                            ? "Edit Kelas"

                                            : "Tambah Kelas"

                                    }

                                </h2>


                                <p>

                                    {
                                        editMode

                                            ? "Ubah informasi kelas."

                                            : "Tambahkan kelas baru."

                                    }

                                </p>

                            </div>


                            <button
                                type="button"
                                className="modal-close"
                                onClick={closeModal}
                                title="Tutup"
                            >

                                <FaTimes />

                            </button>

                        </div>


                        {/* FORM */}

                        <form
                            onSubmit={
                                handleSubmit
                            }
                        >


                            {/* JURUSAN */}

                            <div className="form-group">

                                <label>
                                    Jurusan
                                </label>


                                <select
                                    name="jurusan_id"
                                    value={
                                        form.jurusan_id
                                    }
                                    onChange={
                                        handleChange
                                    }
                                    required
                                >

                                    <option value="">
                                        Pilih Jurusan
                                    </option>


                                    {jurusan.map(
                                        item => (

                                            <option
                                                key={
                                                    item.id
                                                }
                                                value={
                                                    item.id
                                                }
                                            >

                                                {
                                                    item.kode_jurusan
                                                }

                                                {" - "}

                                                {
                                                    item.nama_jurusan
                                                }

                                            </option>

                                        )
                                    )}

                                </select>

                            </div>


                            {/* GRADE + NOMOR */}

                            <div className="form-row">


                                {/* GRADE */}

                                <div className="form-group">

                                    <label>
                                        Tingkat
                                    </label>


                                    <select
                                        name="grade"
                                        value={
                                            form.grade
                                        }
                                        onChange={
                                            handleChange
                                        }
                                        required
                                    >

                                        <option value="10">
                                            10
                                        </option>

                                        <option value="11">
                                            11
                                        </option>

                                        <option value="12">
                                            12
                                        </option>

                                    </select>

                                </div>


                                {/* NOMOR */}

                                <div className="form-group">

                                    <label>
                                        Nomor Kelas
                                    </label>


                                    <input
                                        type="number"
                                        name="nomor_kelas"
                                        value={
                                            form.nomor_kelas
                                        }
                                        onChange={
                                            handleChange
                                        }
                                        min="1"
                                        required
                                    />

                                </div>

                            </div>


                            {/* TAHUN AJARAN */}

                            <div className="form-group">

                                <label>
                                    Tahun Ajaran
                                </label>


                                <input
                                    type="text"
                                    name="tahun_ajaran"
                                    value={
                                        form.tahun_ajaran
                                    }
                                    onChange={
                                        handleChange
                                    }
                                    placeholder="Contoh: 2026/2027"
                                    required
                                />

                            </div>


                            {/* WALI KELAS */}

                            <div className="form-group">

                                <label>
                                    Wali Kelas
                                </label>


                                <select
                                    name="guru_id"
                                    value={
                                        form.guru_id
                                    }
                                    onChange={
                                        handleChange
                                    }
                                >

                                    <option value="">
                                        -- Tidak ada wali kelas --
                                    </option>


                                    {guru.map(
                                        item => (

                                            <option
                                                key={
                                                    item.id
                                                }
                                                value={
                                                    item.id
                                                }
                                            >

                                                {
                                                    item.nama_lengkap
                                                }

                                                {" - "}

                                                {
                                                    item.nip
                                                }

                                            </option>

                                        )
                                    )}

                                </select>

                            </div>


                            {/* STATUS */}

                            <div className="form-group">

                                <label>
                                    Status
                                </label>


                                <select
                                    name="status"
                                    value={
                                        form.status
                                    }
                                    onChange={
                                        handleChange
                                    }
                                    required
                                >

                                    <option value="aktif">
                                        Aktif
                                    </option>

                                    <option value="nonaktif">
                                        Nonaktif
                                    </option>

                                </select>

                            </div>


                            {/* BUTTON */}

                            <div className="modal-actions">

                                <button
                                    type="button"
                                    className="btn-batal"
                                    onClick={closeModal}
                                >

                                    Batal

                                </button>


                                <button
                                    type="submit"
                                    className="btn-simpan"
                                >

                                    {
                                        editMode

                                            ? "Simpan Perubahan"

                                            : "Tambah Kelas"

                                    }

                                </button>

                            </div>


                        </form>

                    </div>

                </div>

            )}

        </div>

    );

}


export default Kelas;