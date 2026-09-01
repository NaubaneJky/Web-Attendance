import { useEffect, useState } from "react";

import {
    FaEdit,
    FaTrash,
    FaPlus
} from "react-icons/fa";

import api from "../../services/api";

import { useAppData } from "../../context/AppDataContext";

import "../../css/admin/semester.css";


function Semester() {

    // =====================================================
    // APP DATA CONTEXT
    // =====================================================

    const {
        data,
        loading: appLoading,
        refreshSemester
    } = useAppData();


    // =====================================================
    // STATE SEMESTER
    // =====================================================

    const [semester, setSemester] = useState(
        data?.semester || []
    );


    // =====================================================
    // MODAL
    // =====================================================

    const [showModal, setShowModal] =
        useState(false);


    const [editData, setEditData] =
        useState(null);


    const [saving, setSaving] =
        useState(false);


    // =====================================================
    // FORM
    // =====================================================

    const [form, setForm] = useState({

        nama_semester: "",

        tanggal_mulai: "",

        tanggal_selesai: "",

        aktif: true

    });


    // =====================================================
    // SINKRONISASI DATA CONTEXT
    // =====================================================

    useEffect(() => {

        if (Array.isArray(data?.semester)) {

            setSemester(data.semester);

        }

    }, [data?.semester]);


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
    // TAMBAH
    // =====================================================

    const handleTambah = () => {

        setEditData(null);


        setForm({

            nama_semester: "",

            tanggal_mulai: "",

            tanggal_selesai: "",

            aktif: true

        });


        setShowModal(true);

    };


    // =====================================================
    // EDIT
    // =====================================================

    const handleEdit = (item) => {

        setEditData(item);


        setForm({

            nama_semester:
                item.nama_semester || "",


            tanggal_mulai:
                item.tanggal_mulai

                    ? String(
                        item.tanggal_mulai
                    ).substring(0, 10)

                    : "",


            tanggal_selesai:
                item.tanggal_selesai

                    ? String(
                        item.tanggal_selesai
                    ).substring(0, 10)

                    : "",


            aktif:
                Boolean(item.aktif)

        });


        setShowModal(true);

    };


    // =====================================================
    // CLOSE MODAL
    // =====================================================

    const closeModal = () => {

        if (saving) {
            return;
        }


        setShowModal(false);

        setEditData(null);


        setForm({

            nama_semester: "",

            tanggal_mulai: "",

            tanggal_selesai: "",

            aktif: true

        });

    };


    // =====================================================
    // SUBMIT
    // =====================================================

    const handleSubmit = async (e) => {

        e.preventDefault();


        if (saving) {
            return;
        }


        try {

            setSaving(true);


            // =================================================
            // PAYLOAD
            // =================================================

            const payload = {

                nama_semester:
                    form.nama_semester.trim(),

                tanggal_mulai:
                    form.tanggal_mulai,

                tanggal_selesai:
                    form.tanggal_selesai,

                aktif:
                    Boolean(form.aktif)

            };


            // =================================================
            // EDIT
            // =================================================

            if (editData) {

                await api.put(

                    `/semester/${editData.id}`,

                    payload

                );


                alert(
                    "Semester berhasil diperbarui"
                );

            }


            // =================================================
            // TAMBAH
            // =================================================

            else {

                await api.post(

                    "/semester",

                    payload

                );


                alert(
                    "Semester berhasil dibuat"
                );

            }


            // =================================================
            // CLOSE MODAL
            // =================================================

            setShowModal(false);

            setEditData(null);


            setForm({

                nama_semester: "",

                tanggal_mulai: "",

                tanggal_selesai: "",

                aktif: true

            });


            // =================================================
            // REFRESH CONTEXT
            // =================================================

            await refreshSemester();


        } catch (error) {

            console.error(
                "Gagal menyimpan semester:",
                error
            );


            // =================================================
            // VALIDATION ERROR
            // =================================================

            if (

                error.response?.status === 422 &&

                error.response?.data?.errors

            ) {

                const errors =
                    error.response.data.errors;


                const firstError =
                    Object.values(errors)[0]?.[0];


                alert(

                    firstError ||

                    "Data yang dimasukkan tidak valid"

                );

            }

            else {

                alert(

                    error.response?.data?.message ||

                    "Gagal menyimpan semester"

                );

            }

        } finally {

            setSaving(false);

        }

    };


    // =====================================================
    // DELETE
    // =====================================================

    const handleDelete = async (id) => {

        const yakin =
            window.confirm(
                "Yakin ingin menghapus semester ini?"
            );


        if (!yakin) {
            return;
        }


        try {

            await api.delete(
                `/semester/${id}`
            );


            alert(
                "Semester berhasil dihapus"
            );


            // =================================================
            // REFRESH CONTEXT
            // =================================================

            await refreshSemester();


        } catch (error) {

            console.error(
                "Gagal menghapus semester:",
                error
            );


            alert(

                error.response?.data?.message ||

                "Gagal menghapus semester"

            );

        }

    };


    // =====================================================
    // FORMAT TANGGAL
    // =====================================================

    const formatTanggal = (tanggal) => {

        if (!tanggal) {
            return "-";
        }


        const date =
            new Date(tanggal);


        if (
            Number.isNaN(
                date.getTime()
            )
        ) {

            return tanggal;

        }


        return date.toLocaleDateString(
            "id-ID",
            {

                day: "2-digit",

                month: "long",

                year: "numeric"

            }
        );

    };


    // =====================================================
    // LOADING
    // =====================================================

    if (appLoading) {

        return (

            <div className="semester-page">

                <div className="semester-table">

                    <table>

                        <tbody>

                            <tr>

                                <td
                                    colSpan="6"
                                    className="empty"
                                >

                                    Memuat data...

                                </td>

                            </tr>

                        </tbody>

                    </table>

                </div>

            </div>

        );

    }


    // =====================================================
    // RENDER
    // =====================================================

    return (

        <div className="semester-page">


            {/* =================================================
                HEADER
            ================================================= */}

            <div className="semester-header">

                <div>

                    <h1>
                        Daftar Semester
                    </h1>

                    <p>
                        Kelola semester yang
                        tersedia dalam sistem.
                    </p>

                </div>


                <button

                    className="btn-tambah"

                    onClick={handleTambah}

                    disabled={saving}

                >

                    <FaPlus />

                    Tambah Semester

                </button>

            </div>


            {/* =================================================
                TABLE
            ================================================= */}

            <div className="semester-table">

                <table>

                    <thead>

                        <tr>

                            <th>
                                No
                            </th>

                            <th>
                                Semester
                            </th>

                            <th>
                                Tanggal Mulai
                            </th>

                            <th>
                                Tanggal Selesai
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


                        {/* =================================================
                            KOSONG
                        ================================================= */}

                        {semester.length === 0 ? (

                            <tr>

                                <td
                                    colSpan="6"
                                    className="empty"
                                >

                                    Belum ada semester.

                                </td>

                            </tr>

                        )


                        /* =================================================
                            DATA
                        ================================================= */

                        : (

                            semester.map(
                                (item, index) => (

                                    <tr
                                        key={item.id}
                                    >


                                        {/* NO */}

                                        <td>

                                            {index + 1}

                                        </td>


                                        {/* SEMESTER */}

                                        <td>

                                            <strong>

                                                {
                                                    item.nama_semester
                                                }

                                            </strong>

                                        </td>


                                        {/* TANGGAL MULAI */}

                                        <td>

                                            {
                                                formatTanggal(
                                                    item.tanggal_mulai
                                                )
                                            }

                                        </td>


                                        {/* TANGGAL SELESAI */}

                                        <td>

                                            {
                                                formatTanggal(
                                                    item.tanggal_selesai
                                                )
                                            }

                                        </td>


                                        {/* STATUS */}

                                        <td>

                                            <span

                                                className={

                                                    item.aktif

                                                        ? "status aktif"

                                                        : "status nonaktif"

                                                }

                                            >

                                                {

                                                    item.aktif

                                                        ? "Aktif"

                                                        : "Nonaktif"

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
                                                        handleEdit(
                                                            item
                                                        )
                                                    }

                                                    disabled={saving}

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

                                                    disabled={saving}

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

            {showModal && (

                <div className="modal-overlay">

                    <div className="modal">


                        {/* =================================================
                            HEADER
                        ================================================= */}

                        <div className="modal-header">

                            <h2>

                                {editData

                                    ? "Edit Semester"

                                    : "Tambah Semester"

                                }

                            </h2>


                            <button

                                type="button"

                                onClick={closeModal}

                                disabled={saving}

                            >

                                ×

                            </button>

                        </div>


                        {/* =================================================
                            FORM
                        ================================================= */}

                        <form
                            onSubmit={handleSubmit}
                        >


                            {/* NAMA */}

                            <div className="form-group">

                                <label>
                                    Nama Semester
                                </label>

                                <input

                                    type="text"

                                    name="nama_semester"

                                    value={
                                        form.nama_semester
                                    }

                                    onChange={
                                        handleChange
                                    }

                                    placeholder="Contoh: Ganjil 2026/2027"

                                    required

                                    disabled={saving}

                                />

                            </div>


                            {/* TANGGAL MULAI */}

                            <div className="form-group">

                                <label>
                                    Tanggal Mulai
                                </label>

                                <input

                                    type="date"

                                    name="tanggal_mulai"

                                    value={
                                        form.tanggal_mulai
                                    }

                                    onChange={
                                        handleChange
                                    }

                                    required

                                    disabled={saving}

                                />

                            </div>


                            {/* TANGGAL SELESAI */}

                            <div className="form-group">

                                <label>
                                    Tanggal Selesai
                                </label>

                                <input

                                    type="date"

                                    name="tanggal_selesai"

                                    value={
                                        form.tanggal_selesai
                                    }

                                    onChange={
                                        handleChange
                                    }

                                    required

                                    disabled={saving}

                                />

                            </div>


                            {/* STATUS */}

                            {editData && (

                                <div className="form-group">

                                    <label>
                                        Status
                                    </label>


                                    <select

                                        name="aktif"

                                        value={
                                            form.aktif
                                                ? "1"
                                                : "0"
                                        }

                                        onChange={(e) => {

                                            setForm(
                                                prev => ({

                                                    ...prev,

                                                    aktif:
                                                        e.target.value ===
                                                        "1"

                                                })
                                            );

                                        }}

                                        disabled={saving}

                                    >

                                        <option value="1">
                                            Aktif
                                        </option>

                                        <option value="0">
                                            Nonaktif
                                        </option>

                                    </select>

                                </div>

                            )}


                            {/* =================================================
                                ACTION
                            ================================================= */}

                            <div className="modal-actions">

                                <button

                                    type="button"

                                    className="btn-batal"

                                    onClick={closeModal}

                                    disabled={saving}

                                >

                                    Batal

                                </button>


                                <button

                                    type="submit"

                                    className="btn-simpan"

                                    disabled={saving}

                                >

                                    {saving

                                        ? "Menyimpan..."

                                        : editData

                                            ? "Simpan Perubahan"

                                            : "Tambah"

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


export default Semester;