import { useEffect, useMemo, useState } from "react";

import {
    FaSearch,
    FaEdit,
    FaKey,
    FaUsers,
    FaTimes,
    FaPlus
} from "react-icons/fa";

import api from "../../services/api";

import {
    useAppData
} from "../../context/AppDataContext";

import "../../css/guru/kelas-saya.css";


function KelasSaya() {

    const {
        data,
        loading,
        refreshKelas,
        refreshSiswa
    } = useAppData();


    const kelasData = data.kelas || [];
    const siswaData = data.siswa || [];


    const [search, setSearch] = useState("");

    const [showEditModal, setShowEditModal] =
        useState(false);

    const [showPasswordModal, setShowPasswordModal] =
        useState(false);

    const [showAddModal, setShowAddModal] =
        useState(false);


    const [editingSiswa, setEditingSiswa] =
        useState(null);


    const [saving, setSaving] =
        useState(false);


    const [showPassword, setShowPassword] =
        useState(false);


    const [showAddPassword, setShowAddPassword] =
        useState(false);


    const [form, setForm] = useState({
        nis: "",
        nama_lengkap: "",
        jenis_kelamin: "",
        email: "",
        no_hp: "",
        alamat: "",
        status: "aktif"
    });


    const [addForm, setAddForm] = useState({
        username: "",
        password: "",
        nis: "",
        nama_lengkap: "",
        jenis_kelamin: "",
        email: "",
        no_hp: "",
        alamat: "",
        status: "aktif"
    });


    const [passwordForm, setPasswordForm] =
        useState({
            password: "",
            password_confirmation: ""
        });


    const kelasSaya = useMemo(() => {

        if (!kelasData.length) {
            return null;
        }

        return kelasData[0];

    }, [kelasData]);


    const siswaKelasSaya = useMemo(() => {

        if (!kelasSaya) {
            return [];
        }

        return siswaData.filter(
            item =>
                Number(item.kelas_id) ===
                Number(kelasSaya.id)
        );

    }, [
        siswaData,
        kelasSaya
    ]);


    const filteredSiswa = useMemo(() => {

        const keyword =
            search
                .toLowerCase()
                .trim();


        if (!keyword) {
            return siswaKelasSaya;
        }


        return siswaKelasSaya.filter(
            item => {

                const nama =
                    item.nama_lengkap
                        ?.toLowerCase() || "";


                const nis =
                    String(
                        item.nis || ""
                    ).toLowerCase();


                const email =
                    item.email
                        ?.toLowerCase() || "";


                const noHp =
                    String(
                        item.no_hp || ""
                    ).toLowerCase();


                return (
                    nama.includes(keyword) ||
                    nis.includes(keyword) ||
                    email.includes(keyword) ||
                    noHp.includes(keyword)
                );

            }
        );

    }, [
        siswaKelasSaya,
        search
    ]);


    const getNamaKelas = () => {

        if (!kelasSaya) {
            return "-";
        }


        const grade =
            kelasSaya.grade || "";


        const kodeJurusan =
            kelasSaya.jurusan?.kode_jurusan || "";


        const nomor =
            kelasSaya.nomor_kelas || "";


        return `${grade} ${kodeJurusan} ${nomor}`;

    };


    const getNamaJurusan = () => {

        if (!kelasSaya?.jurusan) {
            return "-";
        }


        return (
            kelasSaya.jurusan.nama_jurusan ||
            kelasSaya.jurusan.nama ||
            "-"
        );

    };


    useEffect(() => {

        const loadData = async () => {

            try {

                await Promise.all([
                    refreshKelas(),
                    refreshSiswa()
                ]);

            } catch (error) {

                console.error(
                    "Gagal memuat data kelas:",
                    error
                );

            }

        };


        loadData();

    }, []);


    const resetAddForm = () => {

        setAddForm({
            username: "",
            password: "",
            nis: "",
            nama_lengkap: "",
            jenis_kelamin: "",
            email: "",
            no_hp: "",
            alamat: "",
            status: "aktif"
        });

        setShowAddPassword(false);

    };


    const openAddModal = () => {

        resetAddForm();

        setShowAddModal(true);

    };


    const closeAddModal = () => {

        if (saving) {
            return;
        }

        setShowAddModal(false);

        resetAddForm();

    };


    const handleAddChange = (e) => {

        const {
            name,
            value
        } = e.target;


        setAddForm(prev => ({
            ...prev,
            [name]: value
        }));

    };


    const handleAddSubmit = async (e) => {

        e.preventDefault();


        if (!kelasSaya) {

            alert(
                "Anda belum memiliki kelas."
            );

            return;
        }


        if (addForm.password.length < 6) {

            alert(
                "Password minimal 6 karakter."
            );

            return;
        }


        try {

            setSaving(true);


            await api.post(
                "/siswa",
                {
                    username:
                        addForm.username,

                    password:
                        addForm.password,

                    nis:
                        addForm.nis,

                    nama_lengkap:
                        addForm.nama_lengkap,

                    jenis_kelamin:
                        addForm.jenis_kelamin,

                    email:
                        addForm.email || null,

                    no_hp:
                        addForm.no_hp || null,

                    alamat:
                        addForm.alamat || null,

                    status:
                        addForm.status
                }
            );


            alert(
                "Siswa berhasil ditambahkan ke kelas " +
                getNamaKelas() +
                "."
            );


            closeAddModal();


            await refreshSiswa();

        } catch (error) {

            console.error(
                "Gagal menambahkan siswa:",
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
                    "Data siswa tidak valid."
                );

            } else {

                alert(
                    error.response?.data?.message ||
                    "Gagal menambahkan siswa."
                );

            }

        } finally {

            setSaving(false);

        }

    };


    const handleEdit = (item) => {

        setEditingSiswa(item);


        setForm({

            nis:
                item.nis || "",

            nama_lengkap:
                item.nama_lengkap || "",

            jenis_kelamin:
                item.jenis_kelamin || "",

            email:
                item.email || "",

            no_hp:
                item.no_hp || "",

            alamat:
                item.alamat || "",

            status:
                item.status || "aktif"

        });


        setShowEditModal(true);

    };


    const closeEditModal = () => {

        setShowEditModal(false);

        setEditingSiswa(null);


        setForm({

            nis: "",
            nama_lengkap: "",
            jenis_kelamin: "",
            email: "",
            no_hp: "",
            alamat: "",
            status: "aktif"

        });

    };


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


    const handleSubmit = async (e) => {

        e.preventDefault();


        if (!editingSiswa) {
            return;
        }


        try {

            setSaving(true);


            await api.put(
                `/siswa/${editingSiswa.id}`,
                {
                    ...form,
                    kelas_id:
                        editingSiswa.kelas_id
                }
            );


            alert(
                "Data siswa berhasil diperbarui."
            );


            closeEditModal();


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
                    "Data tidak valid."
                );

            } else {

                alert(
                    error.response?.data?.message ||
                    "Gagal memperbarui data siswa."
                );

            }

        } finally {

            setSaving(false);

        }

    };


    const handleResetPassword = (item) => {

        setEditingSiswa(item);


        setPasswordForm({
            password: "",
            password_confirmation: ""
        });


        setShowPassword(false);

        setShowPasswordModal(true);

    };


    const closePasswordModal = () => {

        setShowPasswordModal(false);

        setEditingSiswa(null);


        setPasswordForm({
            password: "",
            password_confirmation: ""
        });


        setShowPassword(false);

    };


    const handlePasswordChange = (e) => {

        const {
            name,
            value
        } = e.target;


        setPasswordForm(prev => ({
            ...prev,
            [name]: value
        }));

    };


    const handlePasswordSubmit = async (e) => {

        e.preventDefault();


        if (!editingSiswa) {
            return;
        }


        if (
            passwordForm.password.length < 6
        ) {

            alert(
                "Password minimal 6 karakter."
            );

            return;
        }


        if (
            passwordForm.password !==
            passwordForm.password_confirmation
        ) {

            alert(
                "Konfirmasi password tidak sama."
            );

            return;
        }


        try {

            setSaving(true);


            await api.put(
                `/siswa/${editingSiswa.id}/reset-password`,
                passwordForm
            );


            alert(
                "Password siswa berhasil direset."
            );


            closePasswordModal();

        } catch (error) {

            console.error(
                "Gagal reset password:",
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
                    "Password tidak valid."
                );

            } else {

                alert(
                    error.response?.data?.message ||
                    "Gagal mereset password."
                );

            }

        } finally {

            setSaving(false);

        }

    };


    if (loading) {

        return (

            <div className="kelas-saya-page">

                <div className="kelas-saya-loading">
                    Memuat data kelas...
                </div>

            </div>

        );

    }


    if (!kelasSaya) {

        return (

            <div className="kelas-saya-page">

                <div className="kelas-saya-header">

                    <div>

                        <h1>
                            Kelas Saya
                        </h1>

                        <p>
                            Kelola siswa yang berada
                            di kelas Anda.
                        </p>

                    </div>

                </div>


                <div className="kelas-empty">

                    <FaUsers />

                    <h3>
                        Belum memiliki kelas
                    </h3>

                    <p>
                        Anda belum ditugaskan
                        sebagai wali kelas.
                    </p>

                </div>

            </div>

        );

    }


    return (

        <div className="kelas-saya-page">

            <div className="kelas-info-card">

                <div className="kelas-info-main">

                    <div className="kelas-icon">
                        <FaUsers />
                    </div>


                    <div>

                        <span className="kelas-label">
                            Kelas
                        </span>

                        <h2>
                            {getNamaKelas()}
                        </h2>

                        <p>
                            {getNamaJurusan()}
                        </p>

                    </div>

                </div>


                <div className="kelas-info-items">

                    <div className="kelas-info-item">

                        <span>
                            Tahun Ajaran
                        </span>

                        <strong>
                            {
                                kelasSaya.tahun_ajaran ||
                                "-"
                            }
                        </strong>

                    </div>


                    <div className="kelas-info-item">

                        <span>
                            Jumlah Siswa
                        </span>

                        <strong>
                            {siswaKelasSaya.length}
                        </strong>

                    </div>


                    <div className="kelas-info-item">

                        <span>
                            Status
                        </span>

                        <strong
                            className={
                                kelasSaya.status === "aktif"
                                    ? "kelas-status aktif"
                                    : "kelas-status nonaktif"
                            }
                        >
                            {kelasSaya.status || "-"}
                        </strong>

                    </div>

                </div>

            </div>


            <div className="kelas-saya-toolbar">

                <div className="kelas-toolbar-left">

                    <div className="search-box">

                        <FaSearch />

                        <input
                            type="text"
                            placeholder="Cari nama, NIS, email, atau no. HP..."
                            value={search}
                            onChange={(e) =>
                                setSearch(
                                    e.target.value
                                )
                            }
                        />

                    </div>

                </div>


                <button
                    type="button"
                    className="btn-add-siswa"
                    onClick={openAddModal}
                >

                    <FaPlus />

                    <span>
                        Tambah Siswa
                    </span>

                </button>

            </div>


            <div className="kelas-saya-table-container">

                <table>

                    <thead>

                        <tr>

                            <th>
                                No
                            </th>

                            <th>
                                Siswa
                            </th>

                            <th>
                                NIS
                            </th>

                            <th>
                                Jenis Kelamin
                            </th>

                            <th>
                                Email
                            </th>

                            <th>
                                No. HP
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

                        {filteredSiswa.length === 0 ? (

                            <tr>

                                <td
                                    colSpan="8"
                                    className="empty"
                                >

                                    {search
                                        ? "Siswa tidak ditemukan."
                                        : "Belum ada siswa di kelas ini."
                                    }

                                </td>

                            </tr>

                        ) : (

                            filteredSiswa.map(
                                (item, index) => (

                                    <tr
                                        key={item.id}
                                    >

                                        <td>
                                            {index + 1}
                                        </td>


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


                                        <td>
                                            {item.nis}
                                        </td>


                                        <td>

                                            {
                                                item.jenis_kelamin === "L"
                                                    ? "Laki-laki"
                                                    : item.jenis_kelamin === "P"
                                                        ? "Perempuan"
                                                        : "-"
                                            }

                                        </td>


                                        <td>
                                            {item.email || "-"}
                                        </td>


                                        <td>
                                            {item.no_hp || "-"}
                                        </td>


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


                                        <td>

                                            <div className="actions">

                                                <button
                                                    type="button"
                                                    className="btn-edit"
                                                    title="Edit Data"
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
                                                    className="btn-password"
                                                    title="Reset Password"
                                                    onClick={() =>
                                                        handleResetPassword(
                                                            item
                                                        )
                                                    }
                                                >
                                                    <FaKey />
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


            {showAddModal && (

                <div
                    className="modal-overlay"
                    onMouseDown={(e) => {

                        if (
                            e.target === e.currentTarget
                        ) {
                            closeAddModal();
                        }

                    }}
                >

                    <div className="modal">

                        <div className="modal-header">

                            <div>

                                <h2>
                                    Tambah Siswa
                                </h2>

                                <p>
                                    Siswa akan otomatis masuk ke kelas{" "}
                                    <strong>
                                        {getNamaKelas()}
                                    </strong>
                                </p>

                            </div>


                            <button
                                type="button"
                                onClick={closeAddModal}
                                disabled={saving}
                            >
                                <FaTimes />
                            </button>

                        </div>


                        <form
                            onSubmit={handleAddSubmit}
                        >

                            <div className="form-grid">

                                <div className="form-group">

                                    <label>
                                        Username
                                    </label>

                                    <input
                                        type="text"
                                        name="username"
                                        value={
                                            addForm.username
                                        }
                                        onChange={
                                            handleAddChange
                                        }
                                        placeholder="Username login siswa"
                                        required
                                    />

                                </div>


                                <div className="form-group">

                                    <label>
                                        Password
                                    </label>

                                    <div className="password-input">

                                        <input
                                            type={
                                                showAddPassword
                                                    ? "text"
                                                    : "password"
                                            }
                                            name="password"
                                            value={
                                                addForm.password
                                            }
                                            onChange={
                                                handleAddChange
                                            }
                                            minLength="6"
                                            placeholder="Minimal 6 karakter"
                                            required
                                        />

                                        <button
                                            type="button"
                                            onClick={() =>
                                                setShowAddPassword(
                                                    prev =>
                                                        !prev
                                                )
                                            }
                                        >
                                            {
                                                showAddPassword
                                                    ? "Sembunyikan"
                                                    : "Lihat"
                                            }
                                        </button>

                                    </div>

                                </div>


                                <div className="form-group">

                                    <label>
                                        Nama Lengkap
                                    </label>

                                    <input
                                        type="text"
                                        name="nama_lengkap"
                                        value={
                                            addForm.nama_lengkap
                                        }
                                        onChange={
                                            handleAddChange
                                        }
                                        required
                                    />

                                </div>


                                <div className="form-group">

                                    <label>
                                        NIS
                                    </label>

                                    <input
                                        type="text"
                                        name="nis"
                                        value={
                                            addForm.nis
                                        }
                                        onChange={
                                            handleAddChange
                                        }
                                        required
                                    />

                                </div>


                                <div className="form-group">

                                    <label>
                                        Jenis Kelamin
                                    </label>

                                    <select
                                        name="jenis_kelamin"
                                        value={
                                            addForm.jenis_kelamin
                                        }
                                        onChange={
                                            handleAddChange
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


                                <div className="form-group">

                                    <label>
                                        Kelas
                                    </label>

                                    <input
                                        type="text"
                                        value={
                                            getNamaKelas()
                                        }
                                        disabled
                                    />

                                </div>


                                <div className="form-group">

                                    <label>
                                        Email
                                    </label>

                                    <input
                                        type="email"
                                        name="email"
                                        value={
                                            addForm.email
                                        }
                                        onChange={
                                            handleAddChange
                                        }
                                    />

                                </div>


                                <div className="form-group">

                                    <label>
                                        No. HP
                                    </label>

                                    <input
                                        type="text"
                                        name="no_hp"
                                        value={
                                            addForm.no_hp
                                        }
                                        onChange={
                                            handleAddChange
                                        }
                                    />

                                </div>


                                <div className="form-group full">

                                    <label>
                                        Alamat
                                    </label>

                                    <textarea
                                        name="alamat"
                                        value={
                                            addForm.alamat
                                        }
                                        onChange={
                                            handleAddChange
                                        }
                                    />

                                </div>


                                <div className="form-group">

                                    <label>
                                        Status
                                    </label>

                                    <select
                                        name="status"
                                        value={
                                            addForm.status
                                        }
                                        onChange={
                                            handleAddChange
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


                            <div className="modal-footer">

                                <button
                                    type="button"
                                    className="btn-cancel"
                                    onClick={closeAddModal}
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
                                        ? "Menambahkan..."
                                        : "Tambah Siswa"
                                    }

                                </button>

                            </div>

                        </form>

                    </div>

                </div>

            )}


            {showEditModal && (

                <div className="modal-overlay">

                    <div className="modal">

                        <div className="modal-header">

                            <div>

                                <h2>
                                    Edit Siswa
                                </h2>

                                <p>
                                    Perbarui data siswa
                                </p>

                            </div>


                            <button
                                type="button"
                                onClick={closeEditModal}
                                disabled={saving}
                            >
                                <FaTimes />
                            </button>

                        </div>


                        <form
                            onSubmit={handleSubmit}
                        >

                            <div className="form-grid">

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


                                <div className="form-group">

                                    <label>
                                        Kelas
                                    </label>

                                    <input
                                        value={
                                            getNamaKelas()
                                        }
                                        disabled
                                    />

                                </div>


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


                            <div className="modal-footer">

                                <button
                                    type="button"
                                    className="btn-cancel"
                                    onClick={
                                        closeEditModal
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
                                        : "Simpan Perubahan"
                                    }

                                </button>

                            </div>

                        </form>

                    </div>

                </div>

            )}


            {showPasswordModal && (

                <div className="modal-overlay">

                    <div className="modal password-modal">

                        <div className="modal-header">

                            <div>

                                <h2>
                                    Reset Password
                                </h2>

                                <p>
                                    {
                                        editingSiswa?.nama_lengkap
                                    }
                                </p>

                            </div>


                            <button
                                type="button"
                                onClick={
                                    closePasswordModal
                                }
                                disabled={saving}
                            >
                                <FaTimes />
                            </button>

                        </div>


                        <form
                            onSubmit={
                                handlePasswordSubmit
                            }
                        >

                            <div className="password-info">

                                <FaKey />

                                <div>

                                    <strong>
                                        Reset password siswa
                                    </strong>

                                    <p>
                                        Masukkan password baru
                                        untuk akun siswa.
                                    </p>

                                </div>

                            </div>


                            <div className="form-group">

                                <label>
                                    Password Baru
                                </label>

                                <div className="password-input">

                                    <input
                                        type={
                                            showPassword
                                                ? "text"
                                                : "password"
                                        }
                                        name="password"
                                        value={
                                            passwordForm.password
                                        }
                                        onChange={
                                            handlePasswordChange
                                        }
                                        minLength="6"
                                        required
                                        placeholder="Minimal 6 karakter"
                                    />


                                    <button
                                        type="button"
                                        onClick={() =>
                                            setShowPassword(
                                                prev =>
                                                    !prev
                                            )
                                        }
                                    >

                                        {
                                            showPassword
                                                ? "Sembunyikan"
                                                : "Lihat"
                                        }

                                    </button>

                                </div>

                            </div>


                            <div className="form-group">

                                <label>
                                    Konfirmasi Password
                                </label>

                                <input
                                    type={
                                        showPassword
                                            ? "text"
                                            : "password"
                                    }
                                    name="password_confirmation"
                                    value={
                                        passwordForm.password_confirmation
                                    }
                                    onChange={
                                        handlePasswordChange
                                    }
                                    minLength="6"
                                    required
                                    placeholder="Ulangi password baru"
                                />

                            </div>


                            <div className="modal-footer">

                                <button
                                    type="button"
                                    className="btn-cancel"
                                    onClick={
                                        closePasswordModal
                                    }
                                    disabled={saving}
                                >
                                    Batal
                                </button>


                                <button
                                    type="submit"
                                    className="btn-password-save"
                                    disabled={saving}
                                >

                                    {
                                        saving
                                            ? "Mereset..."
                                            : "Reset Password"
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


export default KelasSaya;