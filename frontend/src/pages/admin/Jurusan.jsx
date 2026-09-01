import { useEffect, useState } from "react";

import {
    FaPlus,
    FaEdit,
    FaTrash,
    FaLayerGroup
} from "react-icons/fa";

import api from "../../services/api";
import { useAppData } from "../../context/AppDataContext";

import "../../css/admin/jurusan.css";


// =====================================================
// CACHE DATA JURUSAN
// =====================================================

let jurusanCache = null;


// =====================================================
// KOMPONEN
// =====================================================

function Jurusan() {

    // =================================================
    // APP DATA
    // =================================================

    const {
        data,
        loading: appLoading,
        refreshJurusan,
        refreshKelas
    } = useAppData();


    // =================================================
    // STATE
    // =================================================

    const [jurusan, setJurusan] = useState(
        jurusanCache ?? data?.jurusan ?? []
    );

    const [loading, setLoading] = useState(
        jurusanCache === null &&
        (!data?.jurusan || data.jurusan.length === 0)
    );

    const [saving, setSaving] = useState(false);

    const [generatingId, setGeneratingId] =
        useState(null);

    const [showModal, setShowModal] =
        useState(false);

    const [editing, setEditing] =
        useState(null);


    const [form, setForm] = useState({

        kode_jurusan: "",

        nama_jurusan: "",

        jumlah_kelas: 1,

        status: "aktif"

    });


    // =================================================
    // NORMALISASI DATA
    // =================================================

    const normalizeData = (response) => {

        if (Array.isArray(response)) {

            return response;

        }


        if (Array.isArray(response?.data)) {

            return response.data;

        }


        if (Array.isArray(response?.data?.data)) {

            return response.data.data;

        }


        return [];

    };


    // =================================================
    // LOAD JURUSAN
    // =================================================

    const getJurusan = async (
        showLoading = false
    ) => {

        try {

            if (
                showLoading &&
                jurusan.length === 0
            ) {

                setLoading(true);

            }


            const response =
                await api.get("/jurusan");


            const dataJurusan =
                normalizeData(response);


            // -----------------------------------------
            // CACHE
            // -----------------------------------------

            jurusanCache =
                dataJurusan;


            // -----------------------------------------
            // STATE
            // -----------------------------------------

            setJurusan(
                dataJurusan
            );


        } catch (error) {

            console.error(
                "Gagal mengambil data jurusan:",
                error
            );


            // -----------------------------------------
            // Jangan hapus data lama jika request
            // background gagal
            // -----------------------------------------

            if (
                jurusanCache === null &&
                jurusan.length === 0
            ) {

                setJurusan([]);

            }


        } finally {

            setLoading(false);

        }

    };


    // =================================================
    // INITIAL LOAD
    // =================================================

    useEffect(() => {

        // ---------------------------------------------
        // Kalau cache sudah ada
        // ---------------------------------------------

        if (jurusanCache !== null) {

            setJurusan(
                jurusanCache
            );

            setLoading(false);

            return;

        }


        // ---------------------------------------------
        // Kalau AppData sudah mempunyai jurusan
        // ---------------------------------------------

        if (
            Array.isArray(data?.jurusan)
        ) {

            jurusanCache =
                data.jurusan;


            setJurusan(
                data.jurusan
            );

            setLoading(false);

            return;

        }


        // ---------------------------------------------
        // Kalau AppData masih loading
        // jangan langsung request kedua
        // ---------------------------------------------

        if (appLoading) {

            return;

        }


        // ---------------------------------------------
        // Fallback
        // ---------------------------------------------

        getJurusan(true);

    }, [
        appLoading,
        data?.jurusan
    ]);


    // =================================================
    // SYNC DENGAN APP DATA
    // =================================================

    useEffect(() => {

        if (
            Array.isArray(data?.jurusan)
        ) {

            jurusanCache =
                data.jurusan;


            setJurusan(
                data.jurusan
            );

        }

    }, [
        data?.jurusan
    ]);


    // =================================================
    // INPUT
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

            kode_jurusan: "",

            nama_jurusan: "",

            jumlah_kelas: 1,

            status: "aktif"

        });

    };


    // =================================================
    // TAMBAH
    // =================================================

    const handleAdd = () => {

        setEditing(null);

        resetForm();

        setShowModal(true);

    };


    // =================================================
    // EDIT
    // =================================================

    const handleEdit = (item) => {

        setEditing(item);


        setForm({

            kode_jurusan:
                item.kode_jurusan || "",

            nama_jurusan:
                item.nama_jurusan || "",

            jumlah_kelas:
                item.jumlah_kelas ?? 1,

            status:
                item.status || "aktif"

        });


        setShowModal(true);

    };


    // =================================================
    // TUTUP MODAL
    // =================================================

    const closeModal = () => {

        if (saving) {
            return;
        }


        setShowModal(false);

        setEditing(null);

        resetForm();

    };


    // =================================================
    // REFRESH SETELAH PERUBAHAN
    // =================================================

    const refreshJurusanData = async () => {

        try {

            // -----------------------------------------
            // Jika fungsi context tersedia
            // -----------------------------------------

            if (
                typeof refreshJurusan === "function"
            ) {

                const result =
                    await refreshJurusan();


                const newData =
                    normalizeData(result);


                jurusanCache =
                    newData;


                setJurusan(
                    newData
                );


                return;

            }


            // -----------------------------------------
            // Fallback API
            // -----------------------------------------

            await getJurusan(false);

        } catch (error) {

            console.error(
                "Gagal refresh data jurusan:",
                error
            );

            await getJurusan(false);

        }

    };


    // =================================================
    // SUBMIT
    // =================================================

    const handleSubmit = async (e) => {

        e.preventDefault();


        if (saving) {
            return;
        }


        try {

            setSaving(true);


            // =========================================
            // PAYLOAD
            // =========================================

            const payload = {

                kode_jurusan:
                    form.kode_jurusan
                        .trim()
                        .toUpperCase(),

                nama_jurusan:
                    form.nama_jurusan
                        .trim(),

                jumlah_kelas:
                    Number(
                        form.jumlah_kelas
                    ),

                status:
                    form.status

            };


            // =========================================
            // VALIDASI FRONTEND
            // =========================================

            if (
                !payload.kode_jurusan
            ) {

                alert(
                    "Kode jurusan wajib diisi."
                );

                return;

            }


            if (
                !payload.nama_jurusan
            ) {

                alert(
                    "Nama jurusan wajib diisi."
                );

                return;

            }


            if (
                !Number.isInteger(
                    payload.jumlah_kelas
                ) ||
                payload.jumlah_kelas < 1
            ) {

                alert(
                    "Jumlah kelas minimal 1."
                );

                return;

            }


            // =========================================
            // EDIT
            // =========================================

            if (editing) {

                await api.put(

                    `/jurusan/${editing.id}`,

                    payload

                );


                alert(
                    "Jurusan berhasil diperbarui."
                );

            }


            // =========================================
            // TAMBAH
            // =========================================

            else {

                await api.post(

                    "/jurusan",

                    payload

                );


                alert(
                    "Jurusan berhasil ditambahkan."
                );

            }


            // =========================================
            // CLOSE MODAL
            // =========================================

            setShowModal(false);

            setEditing(null);

            resetForm();


            // =========================================
            // REFRESH DATA
            // =========================================

            await refreshJurusanData();


        } catch (error) {

            console.error(
                "Gagal menyimpan jurusan:",
                error
            );


            const errors =
                error.response?.data?.errors;


            if (errors) {

                const firstError =
                    Object.values(errors)[0]?.[0];


                alert(

                    firstError ||

                    "Data yang dimasukkan tidak valid."

                );

            } else {

                alert(

                    error.response?.data?.message ||

                    "Gagal menyimpan data jurusan."

                );

            }

        } finally {

            setSaving(false);

        }

    };


    // =================================================
    // DELETE
    // =================================================

    const handleDelete = async (id) => {

        if (saving) {
            return;
        }


        const yakin =
            window.confirm(

                "Yakin ingin menghapus jurusan ini?"

            );


        if (!yakin) {
            return;
        }


        try {

            setSaving(true);


            await api.delete(

                `/jurusan/${id}`

            );


            alert(
                "Jurusan berhasil dihapus."
            );


            // -----------------------------------------
            // Refresh
            // -----------------------------------------

            await refreshJurusanData();


        } catch (error) {

            console.error(

                "Gagal menghapus jurusan:",

                error

            );


            alert(

                error.response?.data?.message ||

                "Gagal menghapus jurusan."

            );

        } finally {

            setSaving(false);

        }

    };


    // =================================================
    // GENERATE KELAS
    // =================================================

    const handleGenerate = async (item) => {

        if (
            generatingId !== null
        ) {

            return;

        }


        const yakin =
            window.confirm(

                `Generate kelas untuk ${item.nama_jurusan}?`

            );


        if (!yakin) {
            return;
        }


        try {

            setGeneratingId(
                item.id
            );


            await api.post(

                `/jurusan/${item.id}/generate-kelas`

            );


            alert(
                "Kelas berhasil dibuat."
            );


            // -----------------------------------------
            // Refresh jurusan
            // -----------------------------------------

            await refreshJurusanData();


            // -----------------------------------------
            // Refresh kelas
            // -----------------------------------------

            if (
                typeof refreshKelas === "function"
            ) {

                await refreshKelas();

            }

        } catch (error) {

            console.error(

                "Gagal generate kelas:",

                error

            );


            alert(

                error.response?.data?.message ||

                "Gagal membuat kelas."

            );

        } finally {

            setGeneratingId(
                null
            );

        }

    };


    // =================================================
    // LOADING
    // =================================================

    const isLoading =
        loading &&
        jurusan.length === 0;


    // =================================================
    // RENDER
    // =================================================

    return (

        <div className="jurusan-page">


            {/* =================================================
                HEADER
            ================================================= */}

            <div className="jurusan-header">

                <div>

                    <h1>
                        Data Jurusan
                    </h1>

                    <p>
                        Kelola jurusan yang
                        tersedia di sekolah.
                    </p>

                </div>


                <button
                    className="btn-add"
                    onClick={handleAdd}
                    disabled={saving}
                >

                    <FaPlus />

                    Tambah Jurusan

                </button>

            </div>


            {/* =================================================
                TABLE
            ================================================= */}

            <div className="jurusan-table">

                <table>

                    <thead>

                        <tr>

                            <th>
                                No
                            </th>

                            <th>
                                Kode
                            </th>

                            <th>
                                Nama Jurusan
                            </th>

                            <th>
                                Jumlah Kelas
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
                            LOADING
                        ================================================= */}

                        {isLoading ? (

                            <tr>

                                <td
                                    colSpan="6"
                                    className="empty"
                                >

                                    Memuat data...

                                </td>

                            </tr>

                        )


                        /* =================================================
                            KOSONG
                        ================================================= */

                        : jurusan.length === 0 ? (

                            <tr>

                                <td
                                    colSpan="6"
                                    className="empty"
                                >

                                    Belum ada jurusan.

                                </td>

                            </tr>

                        )


                        /* =================================================
                            DATA
                        ================================================= */

                        : (

                            jurusan.map(
                                (item, index) => (

                                    <tr
                                        key={item.id}
                                    >


                                        {/* NO */}

                                        <td>

                                            {index + 1}

                                        </td>


                                        {/* KODE */}

                                        <td>

                                            <strong>

                                                {
                                                    item.kode_jurusan
                                                }

                                            </strong>

                                        </td>


                                        {/* NAMA */}

                                        <td>

                                            {
                                                item.nama_jurusan
                                            }

                                        </td>


                                        {/* JUMLAH KELAS */}

                                        <td>

                                            {
                                                item.jumlah_kelas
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


                                                {/* GENERATE */}

                                                <button

                                                    className="btn-generate"

                                                    onClick={() =>
                                                        handleGenerate(
                                                            item
                                                        )
                                                    }

                                                    title="Generate Kelas"

                                                    disabled={
                                                        generatingId !== null ||
                                                        saving
                                                    }

                                                >

                                                    <FaLayerGroup />

                                                </button>


                                                {/* EDIT */}

                                                <button

                                                    className="btn-edit"

                                                    onClick={() =>
                                                        handleEdit(
                                                            item
                                                        )
                                                    }

                                                    title="Edit"

                                                    disabled={
                                                        saving ||
                                                        generatingId !== null
                                                    }

                                                >

                                                    <FaEdit />

                                                </button>


                                                {/* DELETE */}

                                                <button

                                                    className="btn-delete"

                                                    onClick={() =>
                                                        handleDelete(
                                                            item.id
                                                        )
                                                    }

                                                    title="Hapus"

                                                    disabled={
                                                        saving ||
                                                        generatingId !== null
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

                                {
                                    editing

                                        ? "Edit Jurusan"

                                        : "Tambah Jurusan"
                                }

                            </h2>


                            <button

                                type="button"

                                onClick={
                                    closeModal
                                }

                                disabled={saving}

                                title="Tutup"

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


                            {/* KODE */}

                            <div className="form-group">

                                <label>
                                    Kode Jurusan
                                </label>


                                <input

                                    type="text"

                                    name="kode_jurusan"

                                    value={
                                        form.kode_jurusan
                                    }

                                    onChange={
                                        handleChange
                                    }

                                    placeholder="Contoh: RPL"

                                    required

                                    disabled={saving}

                                />

                            </div>


                            {/* NAMA */}

                            <div className="form-group">

                                <label>
                                    Nama Jurusan
                                </label>


                                <input

                                    type="text"

                                    name="nama_jurusan"

                                    value={
                                        form.nama_jurusan
                                    }

                                    onChange={
                                        handleChange
                                    }

                                    placeholder="Contoh: Rekayasa Perangkat Lunak"

                                    required

                                    disabled={saving}

                                />

                            </div>


                            {/* JUMLAH KELAS */}

                            <div className="form-group">

                                <label>
                                    Jumlah Kelas
                                </label>


                                <input

                                    type="number"

                                    min="1"

                                    name="jumlah_kelas"

                                    value={
                                        form.jumlah_kelas
                                    }

                                    onChange={
                                        handleChange
                                    }

                                    required

                                    disabled={saving}

                                />

                            </div>


                            {/* STATUS */}

                            {editing && (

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

                                        disabled={saving}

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


                            {/* =================================================
                                FOOTER
                            ================================================= */}

                            <div className="modal-footer">


                                <button

                                    type="button"

                                    className="btn-cancel"

                                    onClick={
                                        closeModal
                                    }

                                    disabled={saving}

                                >

                                    Batal

                                </button>


                                <button

                                    type="submit"

                                    className="btn-save"

                                    disabled={saving}

                                >

                                    {saving

                                        ? "Menyimpan..."

                                        : editing

                                            ? "Simpan Perubahan"

                                            : "Tambah Jurusan"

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


export default Jurusan;