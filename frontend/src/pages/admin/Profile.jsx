import { useEffect, useState } from "react";

import {
    FaUser,
    FaLock,
    FaSave
} from "react-icons/fa";

import api from "../../services/api";

import "../../css/admin/profile.css";


function Profil() {

    // =====================================================
    // USER
    // =====================================================

    const storedUser =
        JSON.parse(
            localStorage.getItem("user")
        );


    // =====================================================
    // STATE
    // =====================================================

    const [user, setUser] =
        useState(storedUser || null);


    const [form, setForm] = useState({

        username:
            storedUser?.username || "",

        password_lama: "",

        password_baru: "",

        password_baru_confirmation: ""

    });


    const [loading, setLoading] =
        useState(false);


    // =====================================================
    // LOAD PROFILE
    // =====================================================

    useEffect(() => {

        const getProfile = async () => {

            try {

                const response =
                    await api.get("/profile");


                const profile =
                    response.data?.data ||
                    response.data;


                if (profile) {

                    setUser(profile);


                    setForm(prev => ({

                        ...prev,

                        username:
                            profile.username || ""

                    }));


                    localStorage.setItem(
                        "user",
                        JSON.stringify(profile)
                    );

                }

            } catch (error) {

                console.error(
                    "Gagal mengambil profile:",
                    error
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
    // SUBMIT
    // =====================================================

    const handleSubmit = async (e) => {

        e.preventDefault();


        if (loading) {
            return;
        }


        // =================================================
        // VALIDASI FRONTEND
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
            // PAYLOAD
            // =================================================

            const payload = {

                username:
                    form.username.trim()

            };


            // =================================================
            // PASSWORD
            // =================================================

            if (adaPassword) {

                payload.password_lama =
                    form.password_lama;

                payload.password_baru =
                    form.password_baru;

                payload.password_baru_confirmation =
                    form.password_baru_confirmation;

            }


            console.log(
                "Payload:",
                payload
            );


            // =================================================
            // REQUEST
            // =================================================

            const response =
                await api.put(
                    "/profile",
                    payload
                );


            // =================================================
            // USER TERBARU
            // =================================================

            const updatedUser =
                response.data?.data ||
                response.data?.user ||
                response.data;


            if (
                updatedUser &&
                typeof updatedUser === "object"
            ) {

                setUser(updatedUser);


                localStorage.setItem(
                    "user",
                    JSON.stringify(updatedUser)
                );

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
                    "Data yang dimasukkan tidak valid."
                );

            }

            else {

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
    // AVATAR
    // =====================================================

    const avatarLetter =
        user?.username
            ? user.username
                .charAt(0)
                .toUpperCase()
            : "A";


    // =====================================================
    // ROLE
    // =====================================================

    const roleName = {

        admin: "Administrator",

        guru: "Guru",

        siswa: "Siswa"

    };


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
                    Profil User
                </h1>

                <p>
                    Kelola informasi akun dan
                    keamanan password.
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

                    <div className="profil-avatar">

                        {avatarLetter}

                    </div>


                    <h2>
                        {user?.username || "User"}
                    </h2>


                    <span className="profil-role">

                        {roleName[user?.role] ||
                            user?.role ||
                            "User"}

                    </span>


                    <div className="profil-user-divider" />


                    <div className="profil-user-info">

                        <span>
                            Akun pengguna
                        </span>

                        <strong>
                            ID: {user?.id || "-"}
                        </strong>

                    </div>

                </div>


                {/* =================================================
                    MAIN CARD
                ================================================= */}

                <div className="profil-main-card">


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
                                    Informasi dasar akun pengguna.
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
                                        "-"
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
                                    autoComplete="current-password"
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
                                    autoComplete="new-password"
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
                                    autoComplete="new-password"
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


export default Profil;