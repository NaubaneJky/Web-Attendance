    import { useEffect, useState } from "react";

    import {
        FaEdit,
        FaTrash
    } from "react-icons/fa";

    import api from "../../services/api";

    import "../../css/admin/hari-libur.css";


    // =====================================================
    // CACHE
    // =====================================================

    const CACHE_KEY = "hari_libur_cache";


    // =====================================================
    // AMBIL CACHE
    // =====================================================

    const getCachedHariLibur = () => {

        try {

            const cached =
                sessionStorage.getItem(CACHE_KEY);

            if (!cached) {
                return null;
            }

            const data = JSON.parse(cached);

            return Array.isArray(data)
                ? data
                : null;

        } catch (error) {

            console.error(
                "Gagal membaca cache hari libur:",
                error
            );

            return null;

        }

    };


    // =====================================================
    // SIMPAN CACHE
    // =====================================================

    const saveCachedHariLibur = (data) => {

        try {

            sessionStorage.setItem(
                CACHE_KEY,
                JSON.stringify(data)
            );

        } catch (error) {

            console.error(
                "Gagal menyimpan cache hari libur:",
                error
            );

        }

    };


    // =====================================================
    // KOMPONEN
    // =====================================================

    function HariLibur() {


        // =================================================
        // STATE
        // =================================================

        const [hariLibur, setHariLibur] = useState(
            () => getCachedHariLibur() || []
        );

        const [loading, setLoading] = useState(
            () => !getCachedHariLibur()
        );

        const [showModal, setShowModal] =
            useState(false);

        const [editingId, setEditingId] =
            useState(null);

        const [form, setForm] = useState({
            nama_libur: "",
            tanggal: ""
        });


        // =================================================
        // GET DATA
        // =================================================

        const getHariLibur = async (
            showLoading = false
        ) => {

            try {

                if (showLoading) {

                    setLoading(true);

                }


                const response =
                    await api.get("/hari-libur");


                // =========================================
                // NORMALISASI RESPONSE
                // =========================================

                const data =
                    Array.isArray(response.data)
                        ? response.data
                        : response.data?.data || [];


                // =========================================
                // UPDATE STATE
                // =========================================

                setHariLibur(data);


                // =========================================
                // UPDATE CACHE
                // =========================================

                saveCachedHariLibur(data);


            } catch (error) {

                console.error(
                    "Gagal mengambil hari libur:",
                    error
                );

                // Kalau cache sudah ada,
                // jangan kosongkan data.
                // Data cache tetap ditampilkan.

            } finally {

                if (showLoading) {

                    setLoading(false);

                }

            }

        };


        // =================================================
        // LOAD AWAL
        // =================================================

        useEffect(() => {

            const cached =
                getCachedHariLibur();


            if (cached) {

                // =========================================
                // ADA CACHE
                // =========================================

                setHariLibur(cached);

                setLoading(false);


                // =========================================
                // UPDATE DATA DI BACKGROUND
                // =========================================

                getHariLibur(false);

            } else {

                // =========================================
                // BELUM ADA CACHE
                // =========================================

                getHariLibur(true);

            }

        }, []);


        // =================================================
        // INPUT
        // =================================================

        const handleChange = (e) => {

            setForm({

                ...form,

                [e.target.name]:
                    e.target.value

            });

        };


        // =================================================
        // TAMBAH
        // =================================================

        const handleTambah = () => {

            setEditingId(null);

            setForm({
                nama_libur: "",
                tanggal: ""
            });

            setShowModal(true);

        };


        // =================================================
        // EDIT
        // =================================================

        const handleEdit = (item) => {

            setEditingId(item.id);

            setForm({

                nama_libur:
                    item.nama_libur || "",

                tanggal:
                    item.tanggal
                        ? String(item.tanggal)
                            .substring(0, 10)
                        : ""

            });

            setShowModal(true);

        };


        // =================================================
        // SIMPAN
        // =================================================

        const handleSubmit = async (e) => {

            e.preventDefault();


            try {

                // =========================================
                // EDIT
                // =========================================

                if (editingId) {

                    await api.put(

                        `/hari-libur/${editingId}`,

                        form

                    );

                    alert(
                        "Hari libur berhasil diperbarui"
                    );

                }

                // =========================================
                // TAMBAH
                // =========================================

                else {

                    await api.post(

                        "/hari-libur",

                        form

                    );

                    alert(
                        "Hari libur berhasil ditambahkan"
                    );

                }


                // =========================================
                // TUTUP MODAL
                // =========================================

                setShowModal(false);


                // =========================================
                // AMBIL DATA TERBARU
                // =========================================

                await getHariLibur(false);


            } catch (error) {

                console.error(error);

                alert(

                    error.response?.data?.message ||

                    "Gagal menyimpan hari libur"

                );

            }

        };


        // =================================================
        // DELETE
        // =================================================

        const handleDelete = async (id) => {

            if (

                !window.confirm(

                    "Yakin ingin menghapus hari libur ini?"

                )

            ) {

                return;

            }


            try {

                await api.delete(

                    `/hari-libur/${id}`

                );


                alert(
                    "Hari libur berhasil dihapus"
                );


                // =========================================
                // AMBIL DATA TERBARU
                // =========================================

                await getHariLibur(false);


            } catch (error) {

                console.error(error);

                alert(

                    error.response?.data?.message ||

                    "Gagal menghapus hari libur"

                );

            }

        };


        // =================================================
        // FORMAT TANGGAL
        // =================================================

        const formatTanggal = (tanggal) => {

            if (!tanggal) {
                return "-";
            }


            const date = new Date(tanggal);


            if (Number.isNaN(date.getTime())) {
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


        // =================================================
        // RENDER
        // =================================================

        return (

            <div className="hari-libur-page">


                {/* =========================================
                    HEADER
                ========================================= */}

                <div className="hari-libur-header">

                    <div>

                        <h1>
                            Hari Libur
                        </h1>

                        <p>
                            Kelola hari libur yang
                            berlaku dalam sistem.
                        </p>

                    </div>


                    <button

                        type="button"

                        className="btn-tambah"

                        onClick={handleTambah}

                    >

                        + Tambah Hari Libur

                    </button>

                </div>


                {/* =========================================
                    TABLE
                ========================================= */}

                <div className="hari-libur-table">

                    <table>

                        <thead>

                            <tr>

                                <th>
                                    No
                                </th>

                                <th>
                                    Nama Libur
                                </th>

                                <th>
                                    Tanggal
                                </th>

                                <th>
                                    Aksi
                                </th>

                            </tr>

                        </thead>


                        <tbody>


                            {/* =================================
                                LOADING HANYA KALAU BELUM ADA DATA
                            ================================= */}

                            {loading ? (

                                <tr>

                                    <td

                                        colSpan="4"

                                        className="empty"

                                    >

                                        Memuat data...

                                    </td>

                                </tr>

                            ) : hariLibur.length === 0 ? (

                                /* =================================
                                DATA KOSONG
                                ================================= */

                                <tr>

                                    <td

                                        colSpan="4"

                                        className="empty"

                                    >

                                        Belum ada hari libur.

                                    </td>

                                </tr>

                            ) : (

                                /* =================================
                                DATA
                                ================================= */

                                hariLibur.map(

                                    (item, index) => (

                                        <tr

                                            key={item.id}

                                        >


                                            {/* NO */}

                                            <td>

                                                {index + 1}

                                            </td>


                                            {/* NAMA */}

                                            <td>

                                                <strong>

                                                    {
                                                        item.nama_libur
                                                    }

                                                </strong>

                                            </td>


                                            {/* TANGGAL */}

                                            <td>

                                                {
                                                    formatTanggal(
                                                        item.tanggal
                                                    )
                                                }

                                            </td>


                                            {/* AKSI */}

                                            <td>

                                                <div className="actions">


                                                    {/* EDIT */}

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


                                                    {/* DELETE */}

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


                {/* =========================================
                    MODAL
                ========================================= */}

                {showModal && (

                    <div

                        className="modal-overlay"

                        onClick={(e) => {

                            if (
                                e.target ===
                                e.currentTarget
                            ) {

                                setShowModal(false);

                            }

                        }}

                    >

                        <div className="modal">


                            {/* TITLE */}

                            <h2>

                                {editingId

                                    ? "Edit Hari Libur"

                                    : "Tambah Hari Libur"

                                }

                            </h2>


                            {/* FORM */}

                            <form

                                onSubmit={
                                    handleSubmit
                                }

                            >


                                {/* NAMA */}

                                <div className="form-group">

                                    <label>

                                        Nama Libur

                                    </label>

                                    <input

                                        type="text"

                                        name="nama_libur"

                                        value={
                                            form.nama_libur
                                        }

                                        onChange={
                                            handleChange
                                        }

                                        placeholder="Contoh: Hari Kemerdekaan"

                                        required

                                    />

                                </div>


                                {/* TANGGAL */}

                                <div className="form-group">

                                    <label>

                                        Tanggal

                                    </label>

                                    <input

                                        type="date"

                                        name="tanggal"

                                        value={
                                            form.tanggal
                                        }

                                        onChange={
                                            handleChange
                                        }

                                        required

                                    />

                                </div>


                                {/* BUTTON */}

                                <div className="modal-actions">


                                    {/* BATAL */}

                                    <button

                                        type="button"

                                        className="btn-cancel"

                                        onClick={() =>
                                            setShowModal(
                                                false
                                            )
                                        }

                                    >

                                        Batal

                                    </button>


                                    {/* SIMPAN */}

                                    <button

                                        type="submit"

                                        className="btn-save"

                                    >

                                        {editingId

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


    export default HariLibur;