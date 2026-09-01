import { useState } from "react";

import {
    FaSearch,
    FaEdit,
    FaTrash
} from "react-icons/fa";

import api from "../../services/api";

import {
    useAppData
} from "../../context/AppDataContext";

import "../../css/admin/siswa.css";


function Siswa() {

    // =====================================================
    // DATA DARI APP DATA CONTEXT
    // =====================================================

    const {
        data,
        refreshSiswa
    } = useAppData();


    const siswa = data.siswa || [];


    // =====================================================
    // STATE
    // =====================================================

    const [search, setSearch] = useState("");

    const [showModal, setShowModal] = useState(false);

    const [editingSiswa, setEditingSiswa] = useState(null);


    const [form, setForm] = useState({

        nis: "",

        nama_lengkap: "",

        jenis_kelamin: "",

        kelas_id: "",

        email: "",

        no_hp: "",

        alamat: "",

        status: "aktif"

    });


    // =====================================================
    // INPUT FORM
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
    // BUKA EDIT
    // =====================================================

    const handleEdit = (item) => {

        setEditingSiswa(item);


        setForm({

            nis:
                item.nis || "",

            nama_lengkap:
                item.nama_lengkap || "",

            jenis_kelamin:
                item.jenis_kelamin || "",

            kelas_id:
                item.kelas_id || "",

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


    // =====================================================
    // CLOSE MODAL
    // =====================================================

    const closeModal = () => {

        setShowModal(false);

        setEditingSiswa(null);


        setForm({

            nis: "",

            nama_lengkap: "",

            jenis_kelamin: "",

            kelas_id: "",

            email: "",

            no_hp: "",

            alamat: "",

            status: "aktif"

        });

    };


    // =====================================================
    // UPDATE SISWA
    // =====================================================

    const handleSubmit = async (e) => {

        e.preventDefault();


        if (!editingSiswa) {

            return;

        }


        try {

            await api.put(

                `/siswa/${editingSiswa.id}`,

                form

            );


            alert(
                "Data siswa berhasil diperbarui"
            );


            closeModal();


            // =================================================
            // UPDATE DATA DI CONTEXT
            // =================================================

            await refreshSiswa();


        } catch (error) {

            console.error(

                "Gagal memperbarui siswa:",

                error

            );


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

            } else {

                alert(

                    error.response?.data?.message ||

                    "Gagal memperbarui data siswa"

                );

            }

        }

    };


    // =====================================================
    // DELETE SISWA
    // =====================================================

    const handleDelete = async (id) => {

        const yakin =

            window.confirm(

                "Apakah kamu yakin ingin menghapus siswa ini?"

            );


        if (!yakin) {

            return;

        }


        try {

            await api.delete(

                `/siswa/${id}`

            );


            alert(

                "Siswa berhasil dihapus"

            );


            // =================================================
            // UPDATE DATA DI CONTEXT
            // =================================================

            await refreshSiswa();


        } catch (error) {

            console.error(

                "Gagal menghapus siswa:",

                error

            );


            alert(

                error.response?.data?.message ||

                "Gagal menghapus siswa"

            );

        }

    };


    // =====================================================
    // FORMAT KELAS
    // =====================================================

    const getNamaKelas = (item) => {

        if (!item?.kelas) {

            return "-";

        }


        const grade =
            item.kelas.grade || "";


        const kodeJurusan =
            item.kelas.jurusan?.kode_jurusan || "";


        const nomor =
            item.kelas.nomor_kelas || "";


        return `${grade} ${kodeJurusan} ${nomor}`;

    };


    // =====================================================
    // SEARCH
    // =====================================================

    const filteredSiswa =

        siswa.filter((item) => {

            const keyword =

                search
                    .toLowerCase()
                    .trim();


            const nama =

                item.nama_lengkap
                    ?.toLowerCase() || "";


            const nis =

                String(
                    item.nis || ""
                ).toLowerCase();


            const kelas =

                getNamaKelas(item)
                    .toLowerCase();


            return (

                nama.includes(keyword) ||

                nis.includes(keyword) ||

                kelas.includes(keyword)

            );

        });


    // =====================================================
    // RENDER
    // =====================================================

    return (

        <div className="siswa-page">


            {/* =================================================
                HEADER
            ================================================= */}

            <div className="siswa-header">

                <div>

                    <h1>
                        Data Siswa
                    </h1>


                    <p>
                        Kelola data siswa yang
                        terdaftar dalam sistem.
                    </p>

                </div>

            </div>


            {/* =================================================
                SEARCH
            ================================================= */}

            <div className="siswa-toolbar">

                <div className="search-box">

                    <FaSearch />


                    <input

                        type="text"

                        placeholder="Cari nama, NIS, atau kelas..."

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

            <div className="siswa-table-container">

                <table>

                    <thead>

                        <tr>

                            <th>No</th>

                            <th>Siswa</th>

                            <th>NIS</th>

                            <th>Kelas</th>

                            <th>Jenis Kelamin</th>

                            <th>Email</th>

                            <th>No. HP</th>

                            <th>Status</th>

                            <th>Aksi</th>

                        </tr>

                    </thead>


                    <tbody>

                        {filteredSiswa.length === 0 ? (

                            <tr>

                                <td

                                    colSpan="9"

                                    className="empty"

                                >

                                    {search

                                        ? "Siswa tidak ditemukan."

                                        : "Belum ada data siswa."

                                    }

                                </td>

                            </tr>

                        ) : (

                            filteredSiswa.map(

                                (item, index) => (

                                    <tr
                                        key={item.id}
                                    >


                                        {/* NO */}

                                        <td>

                                            {index + 1}

                                        </td>


                                        {/* SISWA */}

                                        <td>

                                            <div className="siswa-name">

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


                                        {/* NIS */}

                                        <td>

                                            {item.nis}

                                        </td>


                                        {/* KELAS */}

                                        <td>

                                            <strong>

                                                {
                                                    getNamaKelas(
                                                        item
                                                    )
                                                }

                                            </strong>

                                        </td>


                                        {/* JENIS KELAMIN */}

                                        <td>

                                            {item.jenis_kelamin === "L"

                                                ? "Laki-laki"

                                                : item.jenis_kelamin === "P"

                                                    ? "Perempuan"

                                                    : "-"

                                            }

                                        </td>


                                        {/* EMAIL */}

                                        <td>

                                            {item.email || "-"}

                                        </td>


                                        {/* NO HP */}

                                        <td>

                                            {item.no_hp || "-"}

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

                                                {item.status}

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
                MODAL EDIT
            ================================================= */}

            {showModal && (

                <div className="modal-overlay">

                    <div className="modal">


                        {/* HEADER */}

                        <div className="modal-header">

                            <h2>
                                Edit Siswa
                            </h2>


                            <button

                                type="button"

                                onClick={
                                    closeModal
                                }

                            >

                                ×

                            </button>

                        </div>


                        {/* FORM */}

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


                                {/* NIS */}

                                <div className="form-group">

                                    <label>
                                        NIS
                                    </label>


                                    <input

                                        name="nis"

                                        value={
                                            form.nis
                                        }

                                        onChange={
                                            handleChange
                                        }

                                        required

                                    />

                                </div>


                                {/* JENIS KELAMIN */}

                                <div className="form-group">

                                    <label>
                                        Jenis Kelamin
                                    </label>


                                    <select

                                        name="jenis_kelamin"

                                        value={
                                            form.jenis_kelamin
                                        }

                                        onChange={
                                            handleChange
                                        }

                                        required

                                    >

                                        <option value="">
                                            Pilih
                                        </option>


                                        <option value="L">
                                            Laki-laki
                                        </option>


                                        <option value="P">
                                            Perempuan
                                        </option>

                                    </select>

                                </div>


                                {/* KELAS */}

                                <div className="form-group">

                                    <label>
                                        Kelas
                                    </label>


                                    <input

                                        value={

                                            editingSiswa

                                                ? getNamaKelas(
                                                    editingSiswa
                                                )

                                                : ""

                                        }

                                        disabled

                                    />


                                    <input

                                        type="hidden"

                                        name="kelas_id"

                                        value={
                                            form.kelas_id
                                        }

                                        readOnly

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

                            </div>


                            {/* FOOTER */}

                            <div className="modal-footer">

                                <button

                                    type="button"

                                    className="btn-cancel"

                                    onClick={
                                        closeModal
                                    }

                                >

                                    Batal

                                </button>


                                <button

                                    type="submit"

                                    className="btn-save"

                                >

                                    Simpan Perubahan

                                </button>

                            </div>

                        </form>

                    </div>

                </div>

            )}

        </div>

    );

}


export default Siswa;