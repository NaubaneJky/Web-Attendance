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
    FaTrash
} from "react-icons/fa";

import api from "../../services/api";

import "../../css/guru/profile.css";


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
            storedUser?.guru?.nama_lengkap || "",

        nip:
            storedUser?.guru?.nip || "",

        email:
            storedUser?.guru?.email || "",

        no_hp:
            storedUser?.guru?.no_hp || "",

        alamat:
            storedUser?.guru?.alamat || "",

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


    // =====================================================
    // LOADING
    // =====================================================

    const [loading, setLoading] =
        useState(false);


    const [deletingFoto, setDeletingFoto] =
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


                console.log(
                    "PROFILE:",
                    profile
                );


                if (!profile) {

                    return;

                }


                setUser(profile);


                const guru =
                    profile.guru || {};


                setForm({

                    username:
                        profile.username || "",

                    nama_lengkap:
                        guru.nama_lengkap || "",

                    nip:
                        guru.nip || "",

                    email:
                        guru.email || "",

                    no_hp:
                        guru.no_hp || "",

                    alamat:
                        guru.alamat || "",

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


        // cleanup preview
        return () => {

            if (fotoPreview) {

                URL.revokeObjectURL(
                    fotoPreview
                );

            }

        };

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


        // =================================================
        // VALIDASI UKURAN
        // =================================================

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


        // =================================================
        // VALIDASI FORMAT
        // =================================================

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


        // =================================================
        // HAPUS PREVIEW LAMA
        // =================================================

        if (fotoPreview) {

            URL.revokeObjectURL(
                fotoPreview
            );

        }


        // =================================================
        // SIMPAN FOTO
        // =================================================

        setFoto(file);


        // =================================================
        // PREVIEW
        // =================================================

        const previewUrl =
            URL.createObjectURL(file);


        setFotoPreview(
            previewUrl
        );

    };


    // =====================================================
    // BATAL FOTO BARU
    // =====================================================

    const handleCancelFoto = () => {

        if (fotoPreview) {

            URL.revokeObjectURL(
                fotoPreview
            );

        }


        setFoto(null);

        setFotoPreview(null);


        if (fileInputRef.current) {

            fileInputRef.current.value =
                "";

        }

    };


    // =====================================================
    // HAPUS FOTO TERSIMPAN
    // =====================================================

    const handleDeleteFoto = async () => {

        if (deletingFoto) {

            return;

        }


        const yakin =
            window.confirm(
                "Apakah kamu yakin ingin menghapus foto profil?"
            );


        if (!yakin) {

            return;

        }


        try {

            setDeletingFoto(true);


            const response =
                await api.delete(
                    "/profile/foto"
                );


            const updatedUser =
                response.data?.data;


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

            } else {

                // fallback
                setUser(prev => {

                    if (!prev) {

                        return prev;

                    }


                    return {

                        ...prev,

                        foto_url: null,

                        guru: {

                            ...prev.guru,

                            foto_url: null

                        }

                    };

                });

            }


            alert(
                response.data?.message ||
                "Foto profil berhasil dihapus."
            );


        } catch (error) {

            console.error(
                "Gagal menghapus foto:",
                error
            );


            alert(
                error.response?.data?.message ||
                "Gagal menghapus foto profil."
            );

        } finally {

            setDeletingFoto(false);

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
        // VALIDASI PASSWORD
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
            // GURU
            // =================================================

            payload.append(
                "nama_lengkap",
                form.nama_lengkap.trim()
            );


            payload.append(
                "nip",
                form.nip.trim()
            );


            payload.append(
                "email",
                form.email.trim()
            );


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
            // FOTO
            // =================================================

            if (foto) {

                payload.append(
                    "foto",
                    foto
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


            console.log(
                "UPDATE PROFILE:",
                response.data
            );


            // =================================================
            // USER TERBARU
            // =================================================

            const updatedUser =
                response.data?.data;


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


                // =================================================
                // DATA GURU TERBARU
                // =================================================

                const updatedGuru =
                    updatedUser.guru || {};


                setForm(prev => ({

                    ...prev,

                    username:
                        updatedUser.username || "",

                    nama_lengkap:
                        updatedGuru.nama_lengkap || "",

                    nip:
                        updatedGuru.nip || "",

                    email:
                        updatedGuru.email || "",

                    no_hp:
                        updatedGuru.no_hp || "",

                    alamat:
                        updatedGuru.alamat || ""

                }));

            }


            // =================================================
            // RESET FOTO
            // =================================================

            if (fotoPreview) {

                URL.revokeObjectURL(
                    fotoPreview
                );

            }


            setFoto(null);

            setFotoPreview(null);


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
    // DATA GURU
    // =====================================================

    const guru =
        user?.guru || {};


    // =====================================================
    // AVATAR LETTER
    // =====================================================

    const avatarLetter =

        guru.nama_lengkap

            ? guru.nama_lengkap
                .charAt(0)
                .toUpperCase()

            : user?.username

                ? user.username
                    .charAt(0)
                    .toUpperCase()

                : "G";


    // =====================================================
    // FOTO PROFILE
    // =====================================================

    const fotoSrc =

        fotoPreview ||

        guru.foto_url ||

        user?.foto_url ||

        null;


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
                    Profil Guru
                </h1>

                <p>
                    Kelola informasi akun, data guru,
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

                    {/* =================================================
                        FOTO BESAR
                    ================================================= */}

                    <div className="profil-avatar-wrapper">

                        <div className="profil-avatar">

                            {fotoSrc ? (

                                <img
                                    src={fotoSrc}
                                    alt="Foto profil guru"
                                />

                            ) : (

                                avatarLetter

                            )}

                        </div>


                        {/* =================================================
                            CAMERA
                        ================================================= */}

                        <button
                            type="button"
                            className="profil-camera-button"
                            onClick={() =>
                                fileInputRef.current?.click()
                            }
                            disabled={
                                loading ||
                                deletingFoto
                            }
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


                    {/* =================================================
                        NAMA
                    ================================================= */}

                    <h2>

                        {guru.nama_lengkap ||

                            user?.username ||

                            "Guru"}

                    </h2>


                    {/* =================================================
                        ROLE
                    ================================================= */}

                    <span className="profil-role">

                        {user?.role || "guru"}

                    </span>


                    {/* =================================================
                        NIP
                    ================================================= */}

                    <div className="profil-user-divider" />


                    <div className="profil-user-info">

                        <span>
                            NIP
                        </span>

                        <strong>

                            {guru.nip || "-"}

                        </strong>

                    </div>


                    {/* =================================================
                        BATAL FOTO BARU
                    ================================================= */}

                    {fotoPreview && (

                        <button
                            type="button"
                            className="profil-cancel-photo"
                            onClick={
                                handleCancelFoto
                            }
                            disabled={
                                loading ||
                                deletingFoto
                            }
                        >

                            × Batal foto baru

                        </button>

                    )}


                    {/* =================================================
                        HAPUS FOTO TERSIMPAN
                    ================================================= */}

                    {!fotoPreview &&
                        fotoSrc && (

                            <button
                                type="button"
                                className="profil-remove-photo"
                                onClick={
                                    handleDeleteFoto
                                }
                                disabled={
                                    loading ||
                                    deletingFoto
                                }
                            >

                                <FaTrash />

                                {deletingFoto
                                    ? "Menghapus..."
                                    : "Hapus Foto"
                                }

                            </button>

                        )}

                </div>


                {/* =================================================
                    MAIN CARD
                ================================================= */}

                <div className="profil-main-card">


                    {/* =================================================
                        INFORMASI GURU
                    ================================================= */}

                    <section className="profil-section">

                        <div className="profil-section-header">

                            <div className="profil-section-icon">

                                <FaIdCard />

                            </div>

                            <div>

                                <h2>
                                    Informasi Guru
                                </h2>

                                <p>
                                    Data pribadi dan informasi
                                    kontak guru.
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


                            {/* NIP */}

                            <div className="profil-field">

                                <label>
                                    NIP
                                </label>

                                <input
                                    type="text"
                                    name="nip"
                                    value={
                                        form.nip
                                    }
                                    onChange={
                                        handleChange
                                    }
                                    disabled={loading}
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


                            {/* HP */}

                            <div className="profil-field">

                                <label>
                                    Nomor HP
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
                                    />

                                </div>

                            </div>

                        </div>

                    </section>


                    <div className="profil-divider" />


                    {/* =================================================
                        INFORMASI AKUN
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
                                    Informasi login akun pengguna.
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
                                        "guru"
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
                            disabled={
                                loading ||
                                deletingFoto
                            }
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