import { useEffect, useState } from "react";

import {
    FaSearch,
    FaPlus,
    FaEdit,
    FaTrash
} from "react-icons/fa";

import api from "../../services/api";

import { useAppData } from "../../context/AppDataContext";

import "../../css/admin/guru.css";


// =====================================================
// KOMPONEN GURU
// =====================================================

function Guru() {

    // =================================================
    // DATA DARI APP DATA CONTEXT
    // =================================================

    const {
        data: appData
    } = useAppData();


    // =================================================
    // DATA GURU
    // =================================================

    const [guru, setGuru] = useState(
        Array.isArray(appData?.guru)
            ? appData.guru
            : []
    );


    const [showModal, setShowModal] =
        useState(false);


    const [editingGuru, setEditingGuru] =
        useState(null);


    const [search, setSearch] =
        useState("");


    // =================================================
    // FORM
    // =================================================

    const [form, setForm] = useState({

        username: "",

        password: "",

        nip: "",

        nama_lengkap: "",

        email: "",

        no_hp: "",

        alamat: "",

        status: "aktif"

    });


    // =================================================
    // SINKRONISASI DATA DARI CONTEXT
    // =================================================

    useEffect(() => {

        if (
            Array.isArray(appData?.guru)
        ) {

            setGuru(appData.guru);

        }

    }, [appData?.guru]);


    // =================================================
    // REFRESH DATA GURU
    // =================================================
    //
    // Tidak ada loading.
    //
    // Data lama tetap ditampilkan ketika request
    // berjalan di background.
    // =================================================

    const getGuru = async () => {

        try {

            const response =
                await api.get("/guru");


            const data =
                Array.isArray(response.data)

                    ? response.data

                    : response.data?.data ?? [];


            setGuru(data);


        } catch (error) {

            console.error(
                "Gagal mengambil data guru:",
                error
            );

        }

    };


    // =================================================
    // INITIAL LOAD
    // =================================================

    useEffect(() => {

        // Data sudah diambil AppDataContext
        // saat Splash Screen.
        //
        // Di sini hanya melakukan refresh
        // secara background.

        getGuru();

    }, []);


    // =================================================
    // INPUT FORM
    // =================================================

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


    // =================================================
    // RESET FORM
    // =================================================

    const resetForm = () => {

        setForm({

            username: "",

            password: "",

            nip: "",

            nama_lengkap: "",

            email: "",

            no_hp: "",

            alamat: "",

            status: "aktif"

        });

    };


    // =================================================
    // BUKA TAMBAH
    // =================================================

    const handleAdd = () => {

        setEditingGuru(null);

        resetForm();

        setShowModal(true);

    };


    // =================================================
    // BUKA EDIT
    // =================================================

    const handleEdit = (item) => {

        setEditingGuru(item);


        setForm({

            username:
                item.user?.username || "",

            password: "",

            nip:
                item.nip || "",

            nama_lengkap:
                item.nama_lengkap || "",

            email:
                item.email || "",

            no_hp:
                item.no_hp || "",

            alamat:
                item.alamat || "",

            status:
                item.status || "aktif"

        });


        setShowModal(true);

    };


    // =================================================
    // TUTUP MODAL
    // =================================================

    const handleCloseModal = () => {

        setShowModal(false);

        setEditingGuru(null);

        resetForm();

    };


    // =================================================
    // SUBMIT
    // =================================================

    const handleSubmit = async (e) => {

        e.preventDefault();


        try {

            // =========================================
            // EDIT
            // =========================================

            if (editingGuru) {

                await api.put(

                    `/guru/${editingGuru.id}`,

                    form

                );


                alert(
                    "Guru berhasil diperbarui"
                );

            }


            // =========================================
            // TAMBAH
            // =========================================

            else {

                await api.post(

                    "/guru",

                    form

                );


                alert(
                    "Guru berhasil ditambahkan"
                );

            }


            // =========================================
            // TUTUP MODAL
            // =========================================

            handleCloseModal();


            // =========================================
            // UPDATE DATA
            // =========================================

            await getGuru();


        } catch (error) {

            console.error(
                "Gagal menyimpan guru:",
                error
            );


            // =========================================
            // VALIDATION ERROR
            // =========================================

            if (
                error.response?.data?.errors
            ) {

                const errors =
                    error.response.data.errors;


                const firstError =
                    Object.values(errors)[0]?.[0];


                alert(

                    firstError ||

                    "Data tidak valid"

                );

            }


            // =========================================
            // ERROR BIASA
            // =========================================

            else {

                alert(

                    error.response?.data?.message ||

                    "Terjadi kesalahan"

                );

            }

        }

    };


    // =================================================
    // DELETE
    // =================================================

    const handleDelete = async (id) => {

        const yakin =
            window.confirm(

                "Apakah kamu yakin ingin menghapus guru ini?"

            );


        if (!yakin) {

            return;

        }


        try {

            await api.delete(

                `/guru/${id}`

            );


            alert(
                "Guru berhasil dihapus"
            );


            // =========================================
            // UPDATE DATA
            // =========================================

            await getGuru();


        } catch (error) {

            console.error(
                "Gagal menghapus guru:",
                error
            );


            alert(

                error.response?.data?.message ||

                "Gagal menghapus guru"

            );

        }

    };


    // =================================================
    // SEARCH
    // =================================================

    const filteredGuru =

        guru.filter((item) => {

            const keyword =

                search
                    .toLowerCase()
                    .trim();


            if (!keyword) {

                return true;

            }


            const nama =

                item.nama_lengkap
                    ?.toLowerCase() || "";


            const nip =

                String(
                    item.nip || ""
                ).toLowerCase();


            const email =

                item.email
                    ?.toLowerCase() || "";


            return (

                nama.includes(keyword) ||

                nip.includes(keyword) ||

                email.includes(keyword)

            );

        });


    // =================================================
    // RENDER
    // =================================================

    return (

        <div className="guru-page">


            {/* =================================================
                HEADER
            ================================================= */}

            <div className="guru-header">

                <div>

                    <h1>
                        Data Guru
                    </h1>


                    <p>
                        Kelola data guru yang
                        terdaftar dalam sistem.
                    </p>

                </div>


                <button
                    type="button"
                    className="btn-add"
                    onClick={handleAdd}
                >

                    <FaPlus />

                    Tambah Guru

                </button>

            </div>


            {/* =================================================
                SEARCH
            ================================================= */}

            <div className="guru-toolbar">

                <div className="search-box">

                    <FaSearch />


                    <input
                        type="text"
                        placeholder="Cari nama, NIP, atau email..."
                        value={search}
                        onChange={(e) =>
                            setSearch(
                                e.target.value
                            )
                        }
                    />

                </div>

            </div>


            {/* =================================================
                TABLE
            ================================================= */}

            <div className="guru-table-container">

                <table>

                    <thead>

                        <tr>

                            <th>No</th>

                            <th>Guru</th>

                            <th>NIP</th>

                            <th>Email</th>

                            <th>No. HP</th>

                            <th>Status</th>

                            <th>Aksi</th>

                        </tr>

                    </thead>


                    <tbody>

                        {filteredGuru.length === 0 ? (

                            <tr>

                                <td
                                    colSpan="7"
                                    className="empty"
                                >

                                    {search

                                        ? "Data guru tidak ditemukan."

                                        : "Belum ada data guru."

                                    }

                                </td>

                            </tr>

                        ) : (

                            filteredGuru.map(
                                (item, index) => (

                                    <tr
                                        key={item.id}
                                    >


                                        {/* NO */}

                                        <td>

                                            {index + 1}

                                        </td>


                                        {/* GURU */}

                                        <td>

                                            <div className="guru-name">

                                                <div className="avatar">

                                                    {item.nama_lengkap
                                                        ?.charAt(0)
                                                        .toUpperCase()}

                                                </div>


                                                <span>

                                                    {
                                                        item.nama_lengkap
                                                    }

                                                </span>

                                            </div>

                                        </td>


                                        {/* NIP */}

                                        <td>

                                            {
                                                item.nip || "-"
                                            }

                                        </td>


                                        {/* EMAIL */}

                                        <td>

                                            {
                                                item.email || "-"
                                            }

                                        </td>


                                        {/* NO HP */}

                                        <td>

                                            {
                                                item.no_hp || "-"
                                            }

                                        </td>


                                        {/* STATUS */}

                                        <td>

                                            <span
                                                className={

                                                    item.status === "aktif"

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


                                                <button
                                                    type="button"
                                                    className="btn-edit"
                                                    title="Edit"
                                                    onClick={() =>
                                                        handleEdit(
                                                            item
                                                        )
                                                    }
                                                >

                                                    <FaEdit />

                                                </button>


                                                <button
                                                    type="button"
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

            {showModal && (

                <div className="modal-overlay">

                    <div className="modal">


                        {/* =================================================
                            MODAL HEADER
                        ================================================= */}

                        <div className="modal-header">

                            <h2>

                                {editingGuru

                                    ? "Edit Guru"

                                    : "Tambah Guru"

                                }

                            </h2>


                            <button
                                type="button"
                                onClick={
                                    handleCloseModal
                                }
                            >

                                ×

                            </button>

                        </div>


                        {/* =================================================
                            FORM
                        ================================================= */}

                        <form
                            onSubmit={
                                handleSubmit
                            }
                        >

                            <div className="form-grid">


                                {/* NAMA */}

                                <div className="form-group">

                                    <label>
                                        Nama Lengkap
                                    </label>


                                    <input
                                        name="nama_lengkap"
                                        value={
                                            form.nama_lengkap
                                        }
                                        onChange={
                                            handleChange
                                        }
                                        required
                                    />

                                </div>


                                {/* NIP */}

                                <div className="form-group">

                                    <label>
                                        NIP
                                    </label>


                                    <input
                                        name="nip"
                                        value={
                                            form.nip
                                        }
                                        onChange={
                                            handleChange
                                        }
                                        required
                                    />

                                </div>


                                {/* USERNAME */}

                                <div className="form-group">

                                    <label>
                                        Username
                                    </label>


                                    <input
                                        name="username"
                                        value={
                                            form.username
                                        }
                                        onChange={
                                            handleChange
                                        }
                                        required
                                    />

                                </div>


                                {/* PASSWORD */}

                                <div className="form-group">

                                    <label>
                                        Password
                                    </label>


                                    <input
                                        type="password"
                                        name="password"
                                        value={
                                            form.password
                                        }
                                        onChange={
                                            handleChange
                                        }
                                        required={
                                            !editingGuru
                                        }
                                        placeholder={

                                            editingGuru

                                                ? "Kosongkan jika tidak diganti"

                                                : ""

                                        }
                                    />

                                </div>


                                {/* EMAIL */}

                                <div className="form-group">

                                    <label>
                                        Email
                                    </label>


                                    <input
                                        type="email"
                                        name="email"
                                        value={
                                            form.email
                                        }
                                        onChange={
                                            handleChange
                                        }
                                    />

                                </div>


                                {/* NO HP */}

                                <div className="form-group">

                                    <label>
                                        No. HP
                                    </label>


                                    <input
                                        name="no_hp"
                                        value={
                                            form.no_hp
                                        }
                                        onChange={
                                            handleChange
                                        }
                                    />

                                </div>


                                {/* ALAMAT */}

                                <div className="form-group full">

                                    <label>
                                        Alamat
                                    </label>


                                    <textarea
                                        name="alamat"
                                        value={
                                            form.alamat
                                        }
                                        onChange={
                                            handleChange
                                        }
                                    />

                                </div>


                                {/* STATUS */}

                                {editingGuru && (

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
                                        >

                                            <option value="aktif">
                                                Aktif
                                            </option>


                                            <option value="nonaktif">
                                                Nonaktif
                                            </option>

                                        </select>

                                    </div>

                                )}

                            </div>


                            {/* =================================================
                                MODAL FOOTER
                            ================================================= */}

                            <div className="modal-footer">

                                <button
                                    type="button"
                                    className="btn-cancel"
                                    onClick={
                                        handleCloseModal
                                    }
                                >

                                    Batal

                                </button>


                                <button
                                    type="submit"
                                    className="btn-save"
                                >

                                    {editingGuru

                                        ? "Simpan Perubahan"

                                        : "Tambah Guru"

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


export default Guru;