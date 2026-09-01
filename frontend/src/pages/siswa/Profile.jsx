import { useEffect, useRef, useState } from "react";

import {
    FaUser,
    FaLock,
    FaSave,
    FaCamera,
    FaIdCard,
    FaEnvelope,
    FaPhone,
    FaMapMarkerAlt,
    FaGraduationCap,
    FaTrash
} from "react-icons/fa";

import api from "../../services/api";

import "../../css/siswa/profile.css";


function Profile() {

    // =====================================================
    // USER AWAL
    // =====================================================

    const storedUser = (() => {

        try {

            return JSON.parse(
                localStorage.getItem("user")
            );

        } catch {

            return null;

        }

    })();


    // =====================================================
    // STATE USER
    // =====================================================

    const [user, setUser] =
        useState(storedUser || null);


    // =====================================================
    // FORM
    // =====================================================

    const [form, setForm] = useState({

        username:
            storedUser?.username || "",

        nama_lengkap:
            storedUser?.siswa?.nama_lengkap || "",

        nis:
            storedUser?.siswa?.nis || "",

        jenis_kelamin:
            storedUser?.siswa?.jenis_kelamin || "",

        email:
            storedUser?.siswa?.email || "",

        no_hp:
            storedUser?.siswa?.no_hp || "",

        alamat:
            storedUser?.siswa?.alamat || "",

        password_lama: "",

        password_baru: "",

        password_baru_confirmation: ""

    });


    // =====================================================
    // FOTO
    // =====================================================

    const [foto, setFoto] =
        useState(null);


    const [fotoPreview, setFotoPreview] =
        useState(null);


    const [hapusFoto, setHapusFoto] =
        useState(false);


    // =====================================================
    // LOADING
    // =====================================================

    const [loading, setLoading] =
        useState(false);


    // =====================================================
    // FILE INPUT
    // =====================================================

    const fileInputRef =
        useRef(null);


    // =====================================================
    // LOAD PROFILE
    // =====================================================

    useEffect(() => {

        const getProfile = async () => {

            try {

                const response =
                    await api.get("/profile");


                const profile =
                    response.data?.data;


                if (!profile) {

                    return;

                }


                setUser(profile);


                const siswa =
                    profile.siswa || {};


                setForm({

                    username:
                        profile.username || "",

                    nama_lengkap:
                        siswa.nama_lengkap || "",

                    nis:
                        siswa.nis || "",

                    jenis_kelamin:
                        siswa.jenis_kelamin || "",

                    email:
                        siswa.email || "",

                    no_hp:
                        siswa.no_hp || "",

                    alamat:
                        siswa.alamat || "",

                    password_lama: "",

                    password_baru: "",

                    password_baru_confirmation: ""

                });


                localStorage.setItem(
                    "user",
                    JSON.stringify(profile)
                );


            } catch (error) {

                console.error(
                    "Gagal mengambil profile:",
                    error
                );


                alert(
                    error.response?.data?.message ||
                    "Gagal mengambil data profil."
                );

            }

        };


        getProfile();

    }, []);


    // =====================================================
    // HANDLE CHANGE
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
    // PILIH FOTO
    // =====================================================

    const handleFotoChange = (e) => {

        const file =
            e.target.files?.[0];


        if (!file) {

            return;

        }


        // -------------------------------------------------
        // VALIDASI UKURAN
        // -------------------------------------------------

        if (
            file.size >
            2 * 1024 * 1024
        ) {

            alert(
                "Ukuran foto maksimal 2 MB."
            );


            e.target.value = "";

            return;

        }


        // -------------------------------------------------
        // VALIDASI FORMAT
        // -------------------------------------------------

        const allowedTypes = [

            "image/jpeg",

            "image/png",

            "image/webp"

        ];


        if (
            !allowedTypes.includes(
                file.type
            )
        ) {

            alert(
                "Format foto harus JPG, PNG, atau WEBP."
            );


            e.target.value = "";

            return;

        }


        // -------------------------------------------------
        // SIMPAN FOTO
        // -------------------------------------------------

        setFoto(file);

        setHapusFoto(false);


        // -------------------------------------------------
        // PREVIEW
        // -------------------------------------------------

        if (fotoPreview) {

            URL.revokeObjectURL(
                fotoPreview
            );

        }


        const previewUrl =
            URL.createObjectURL(file);


        setFotoPreview(
            previewUrl
        );

    };


    // =====================================================
    // HAPUS FOTO
    // =====================================================

    const handleRemoveFoto = () => {

        setFoto(null);

        setFotoPreview(null);

        setHapusFoto(true);


        if (fileInputRef.current) {

            fileInputRef.current.value =
                "";

        }

    };


    // =====================================================
    // BATAL FOTO BARU
    // =====================================================

    const handleCancelFoto = () => {

        setFoto(null);

        setFotoPreview(null);

        setHapusFoto(false);


        if (fileInputRef.current) {

            fileInputRef.current.value =
                "";

        }

    };


    // =====================================================
    // SUBMIT
    // =====================================================

    const handleSubmit = async (e) => {

        e.preventDefault();


        if (loading) {

            return;

        }


        // =================================================
        // PASSWORD
        // =================================================

        const adaPassword =
            form.password_lama ||
            form.password_baru ||
            form.password_baru_confirmation;


        if (adaPassword) {

            if (!form.password_lama) {

                alert(
                    "Password lama wajib diisi."
                );

                return;

            }


            if (!form.password_baru) {

                alert(
                    "Password baru wajib diisi."
                );

                return;

            }


            if (
                form.password_baru !==
                form.password_baru_confirmation
            ) {

                alert(
                    "Password baru dan konfirmasi password tidak sama."
                );

                return;

            }

        }


        try {

            setLoading(true);


            // =================================================
            // FORMDATA
            // =================================================

            const payload =
                new FormData();


            // =================================================
            // USER
            // =================================================

            payload.append(
                "username",
                form.username.trim()
            );


            // =================================================
            // DATA SISWA
            // =================================================

            payload.append(
                "nama_lengkap",
                form.nama_lengkap.trim()
            );


            payload.append(
                "nis",
                form.nis.trim()
            );


            payload.append(
                "jenis_kelamin",
                form.jenis_kelamin
            );


            payload.append(
                "email",
                form.email.trim()
            );


            // DATABASE TETAP no_hp
            payload.append(
                "no_hp",
                form.no_hp.trim()
            );


            payload.append(
                "alamat",
                form.alamat.trim()
            );


            // =================================================
            // PASSWORD
            // =================================================

            if (adaPassword) {

                payload.append(
                    "password_lama",
                    form.password_lama
                );


                payload.append(
                    "password_baru",
                    form.password_baru
                );


                payload.append(
                    "password_baru_confirmation",
                    form.password_baru_confirmation
                );

            }


            // =================================================
            // FOTO BARU
            // =================================================

            if (foto) {

                payload.append(
                    "foto",
                    foto
                );

            }


            // =================================================
            // HAPUS FOTO
            // =================================================

            if (hapusFoto) {

                payload.append(
                    "hapus_foto",
                    "1"
                );

            }


            // =================================================
            // METHOD SPOOFING
            // =================================================

            payload.append(
                "_method",
                "PUT"
            );


            // =================================================
            // REQUEST
            // =================================================

            const response =
                await api.post(
                    "/profile",
                    payload
                );


            const updatedUser =
                response.data?.data;


            // =================================================
            // UPDATE USER
            // =================================================

            if (updatedUser) {

                setUser(
                    updatedUser
                );


                localStorage.setItem(
                    "user",
                    JSON.stringify(
                        updatedUser
                    )
                );


                const updatedSiswa =
                    updatedUser.siswa || {};


                setForm(prev => ({

                    ...prev,

                    username:
                        updatedUser.username || "",

                    nama_lengkap:
                        updatedSiswa.nama_lengkap || "",

                    nis:
                        updatedSiswa.nis || "",

                    jenis_kelamin:
                        updatedSiswa.jenis_kelamin || "",

                    email:
                        updatedSiswa.email || "",

                    no_hp:
                        updatedSiswa.no_hp || "",

                    alamat:
                        updatedSiswa.alamat || ""

                }));

            }


            // =================================================
            // RESET FOTO
            // =================================================

            setFoto(null);

            setFotoPreview(null);

            setHapusFoto(false);


            if (fileInputRef.current) {

                fileInputRef.current.value =
                    "";

            }


            // =================================================
            // RESET PASSWORD
            // =================================================

            setForm(prev => ({

                ...prev,

                password_lama: "",

                password_baru: "",

                password_baru_confirmation: ""

            }));


            alert(
                response.data?.message ||
                "Profil berhasil diperbarui."
            );


        } catch (error) {

            console.error(
                "Gagal memperbarui profil:",
                error
            );


            if (
                error.response?.status === 422 &&
                error.response?.data?.errors
            ) {

                const errors =
                    error.response.data.errors;


                const firstError =
                    Object.values(
                        errors
                    )[0]?.[0];


                alert(
                    firstError ||
                    "Data yang dimasukkan tidak valid."
                );

            } else {

                alert(
                    error.response?.data?.message ||
                    "Gagal memperbarui profil."
                );

            }

        } finally {

            setLoading(false);

        }

    };


    // =====================================================
    // DATA SISWA
    // =====================================================

    const siswa =
        user?.siswa || {};


    // =====================================================
    // AVATAR
    // =====================================================

    const avatarLetter =

        siswa.nama_lengkap

            ? siswa.nama_lengkap
                .charAt(0)
                .toUpperCase()

            : user?.username

                ? user.username
                    .charAt(0)
                    .toUpperCase()

                : "S";


    // =====================================================
    // FOTO
    // =====================================================

    const fotoSrc =

        fotoPreview ||

        (
            !hapusFoto
                ? siswa.foto_url
                : null
        ) ||

        user?.foto_url ||

        null;


    // =====================================================
    // JENIS KELAMIN
    // =====================================================

    const jenisKelaminText =

        siswa.jenis_kelamin === "L"

            ? "Laki-laki"

            : siswa.jenis_kelamin === "P"

                ? "Perempuan"

                : "-";


    // =====================================================
    // RENDER
    // =====================================================

    return (

        <div className="profil-page">


            {/* =================================================
                HEADER
            ================================================= */}

            <div className="profil-header">

                <h1>
                    Profil Siswa
                </h1>

                <p>
                    Kelola informasi akun, data siswa,
                    dan keamanan password.
                </p>

            </div>


            {/* =================================================
                CONTENT
            ================================================= */}

            <form
                className="profil-form"
                onSubmit={handleSubmit}
            >


                {/* =================================================
                    USER CARD
                ================================================= */}

                <div className="profil-user-card">


                    {/* FOTO BESAR DI TENGAH */}

                    <div className="profil-avatar-wrapper">

                        <div className="profil-avatar">

                            {fotoSrc ? (

                                <img
                                    src={fotoSrc}
                                    alt="Foto profil siswa"
                                />

                            ) : (

                                avatarLetter

                            )}

                        </div>


                        {/* CAMERA */}

                        <button
                            type="button"
                            className="profil-camera-button"
                            onClick={() =>
                                fileInputRef.current?.click()
                            }
                            disabled={loading}
                            title="Ganti foto"
                        >

                            <FaCamera />

                        </button>


                        <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={handleFotoChange}
                            hidden
                        />

                    </div>


                    {/* NAMA */}

                    <h2>

                        {siswa.nama_lengkap ||

                            user?.username ||

                            "Siswa"}

                    </h2>


                    {/* ROLE */}

                    <span className="profil-role">

                        {user?.role || "siswa"}

                    </span>


                    <div className="profil-user-divider" />


                    {/* NIS */}

                    <div className="profil-user-info">

                        <span>
                            NIS
                        </span>

                        <strong>
                            {siswa.nis || "-"}
                        </strong>

                    </div>


                    {/* KELAS */}

                    <div className="profil-user-info profil-kelas-info">

                        <span>
                            Kelas
                        </span>

                        <strong>
                            {siswa.kelas?.nama_kelas || "-"}
                        </strong>

                    </div>


                    {/* HAPUS FOTO */}

                    {fotoSrc && !fotoPreview && (

                        <button
                            type="button"
                            className="profil-remove-photo"
                            onClick={handleRemoveFoto}
                            disabled={loading}
                        >

                            <FaTrash />

                            Hapus Foto

                        </button>

                    )}


                    {/* BATAL FOTO BARU */}

                    {fotoPreview && (

                        <button
                            type="button"
                            className="profil-cancel-photo"
                            onClick={handleCancelFoto}
                            disabled={loading}
                        >

                            × Batal Foto Baru

                        </button>

                    )}

                </div>


                {/* =================================================
                    MAIN CARD
                ================================================= */}

                <div className="profil-main-card">


                    {/* =================================================
                        DATA SISWA
                    ================================================= */}

                    <section className="profil-section">

                        <div className="profil-section-header">

                            <div className="profil-section-icon">

                                <FaIdCard />

                            </div>

                            <div>

                                <h2>
                                    Informasi Siswa
                                </h2>

                                <p>
                                    Data pribadi dan informasi
                                    siswa.
                                </p>

                            </div>

                        </div>


                        <div className="profil-fields">


                            {/* NAMA */}

                            <div className="profil-field">

                                <label>
                                    Nama Lengkap
                                </label>

                                <input
                                    type="text"
                                    name="nama_lengkap"
                                    value={
                                        form.nama_lengkap
                                    }
                                    onChange={
                                        handleChange
                                    }
                                    required
                                    disabled={loading}
                                />

                            </div>


                            {/* NIS */}

                            <div className="profil-field">

                                <label>
                                    NIS
                                </label>

                                <input
                                    type="text"
                                    name="nis"
                                    value={
                                        form.nis
                                    }
                                    onChange={
                                        handleChange
                                    }
                                    disabled={loading}
                                />

                            </div>


                            {/* JENIS KELAMIN */}

                            <div className="profil-field">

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
                                    disabled={loading}
                                >

                                    <option value="">
                                        Pilih jenis kelamin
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

                            <div className="profil-field">

                                <label>
                                    Kelas
                                </label>

                                <input
                                    type="text"
                                    value={
                                        siswa.kelas?.nama_kelas ||
                                        "-"
                                    }
                                    disabled
                                />

                            </div>


                            {/* STATUS */}

                            <div className="profil-field">

                                <label>
                                    Status
                                </label>

                                <input
                                    type="text"
                                    value={
                                        siswa.status || "aktif"
                                    }
                                    disabled
                                />

                            </div>


                            {/* EMAIL */}

                            <div className="profil-field">

                                <label>
                                    Email
                                </label>

                                <div className="profil-input-icon">

                                    <FaEnvelope />

                                    <input
                                        type="email"
                                        name="email"
                                        value={
                                            form.email
                                        }
                                        onChange={
                                            handleChange
                                        }
                                        disabled={loading}
                                    />

                                </div>

                            </div>


                            {/* NO TELEPON */}

                            <div className="profil-field">

                                <label>
                                    No. Telepon
                                </label>

                                <div className="profil-input-icon">

                                    <FaPhone />

                                    <input
                                        type="text"
                                        name="no_hp"
                                        value={
                                            form.no_hp
                                        }
                                        onChange={
                                            handleChange
                                        }
                                        disabled={loading}
                                        placeholder="Masukkan nomor telepon"
                                    />

                                </div>

                            </div>


                            {/* ALAMAT */}

                            <div className="profil-field">

                                <label>
                                    Alamat
                                </label>

                                <div className="profil-input-icon profil-textarea-icon">

                                    <FaMapMarkerAlt />

                                    <textarea
                                        name="alamat"
                                        value={
                                            form.alamat
                                        }
                                        onChange={
                                            handleChange
                                        }
                                        disabled={loading}
                                        placeholder="Masukkan alamat"
                                    />

                                </div>

                            </div>

                        </div>

                    </section>


                    <div className="profil-divider" />


                    {/* =================================================
                        AKUN
                    ================================================= */}

                    <section className="profil-section">

                        <div className="profil-section-header">

                            <div className="profil-section-icon">

                                <FaUser />

                            </div>

                            <div>

                                <h2>
                                    Informasi Akun
                                </h2>

                                <p>
                                    Informasi login akun siswa.
                                </p>

                            </div>

                        </div>


                        <div className="profil-fields">


                            {/* USERNAME */}

                            <div className="profil-field">

                                <label>
                                    Username
                                </label>

                                <input
                                    type="text"
                                    name="username"
                                    value={
                                        form.username
                                    }
                                    onChange={
                                        handleChange
                                    }
                                    required
                                    disabled={loading}
                                />

                            </div>


                            {/* ROLE */}

                            <div className="profil-field">

                                <label>
                                    Role
                                </label>

                                <input
                                    type="text"
                                    value={
                                        user?.role ||
                                        "siswa"
                                    }
                                    disabled
                                />

                                <small>
                                    Role hanya dapat diubah
                                    melalui administrator.
                                </small>

                            </div>

                        </div>

                    </section>


                    <div className="profil-divider" />


                    {/* =================================================
                        PASSWORD
                    ================================================= */}

                    <section className="profil-section">

                        <div className="profil-section-header">

                            <div className="profil-section-icon">

                                <FaLock />

                            </div>

                            <div>

                                <h2>
                                    Ubah Password
                                </h2>

                                <p>
                                    Kosongkan semua field jika
                                    tidak ingin mengubah password.
                                </p>

                            </div>

                        </div>


                        <div className="profil-fields">


                            {/* PASSWORD LAMA */}

                            <div className="profil-field">

                                <label>
                                    Password Lama
                                </label>

                                <input
                                    type="password"
                                    name="password_lama"
                                    value={
                                        form.password_lama
                                    }
                                    onChange={
                                        handleChange
                                    }
                                    disabled={loading}
                                />

                            </div>


                            {/* PASSWORD BARU */}

                            <div className="profil-field">

                                <label>
                                    Password Baru
                                </label>

                                <input
                                    type="password"
                                    name="password_baru"
                                    value={
                                        form.password_baru
                                    }
                                    onChange={
                                        handleChange
                                    }
                                    disabled={loading}
                                />

                            </div>


                            {/* KONFIRMASI */}

                            <div className="profil-field">

                                <label>
                                    Konfirmasi Password Baru
                                </label>

                                <input
                                    type="password"
                                    name="password_baru_confirmation"
                                    value={
                                        form.password_baru_confirmation
                                    }
                                    onChange={
                                        handleChange
                                    }
                                    disabled={loading}
                                />

                            </div>

                        </div>

                    </section>


                    {/* =================================================
                        FOOTER
                    ================================================= */}

                    <div className="profil-footer">

                        <button
                            type="submit"
                            className="profil-save-button"
                            disabled={loading}
                        >

                            <FaSave />

                            {loading

                                ? "Menyimpan..."

                                : "Simpan Perubahan"

                            }

                        </button>

                    </div>

                </div>

            </form>

        </div>

    );

}


export default Profile;