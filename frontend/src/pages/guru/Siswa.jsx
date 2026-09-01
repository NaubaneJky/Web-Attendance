import { useState } from "react";

import {
    FaSearch,
    FaEdit,
    FaKey,
    FaTimes,
    FaUserGraduate,
    FaSchool
} from "react-icons/fa";

import api from "../../services/api";

import { useAppData } from "../../context/AppDataContext";

import "../../css/guru/siswa.css";


function Siswa() {

    const {
        data,
        loading: appLoading
    } = useAppData();


    // =====================================================
    // DATA SISWA DARI CONTEXT
    // =====================================================

    const siswa = Array.isArray(data?.siswa)
        ? data.siswa
        : [];


    // =====================================================
    // STATE
    // =====================================================

    const [search, setSearch] = useState("");

    const [selectedSiswa, setSelectedSiswa] =
        useState(null);

    const [showModal, setShowModal] =
        useState(false);

    const [resettingPassword, setResettingPassword] =
        useState(false);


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


        return [
            grade,
            kodeJurusan,
            nomor
        ]
            .filter(Boolean)
            .join(" ");

    };


    // =====================================================
    // SEARCH
    // =====================================================

    const filteredSiswa = siswa.filter(
        (item) => {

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

        }
    );


    // =====================================================
    // BUKA MODAL
    // =====================================================

    const handleEdit = (item) => {

        setSelectedSiswa(item);

        setShowModal(true);

    };


    // =====================================================
    // TUTUP MODAL
    // =====================================================

    const closeModal = () => {

        if (resettingPassword) {
            return;
        }

        setShowModal(false);

        setSelectedSiswa(null);

    };


    // =====================================================
    // RESET PASSWORD
    // =====================================================

    const handleResetPassword = async () => {

        if (!selectedSiswa) {
            return;
        }


        const nama =
            selectedSiswa.nama_lengkap ||
            "siswa";


        const yakin =
            window.confirm(
                `Reset password akun ${nama}?`
            );


        if (!yakin) {
            return;
        }


        try {

            setResettingPassword(true);


            const response =
                await api.post(
                    `/guru/siswa/${selectedSiswa.id}/reset-password`
                );


            const passwordBaru =
                response?.data?.password;


            if (passwordBaru) {

                alert(
                    `Password berhasil direset.\n\n` +
                    `Password sementara:\n${passwordBaru}`
                );

            } else {

                alert(
                    "Password siswa berhasil direset."
                );

            }


        } catch (error) {

            console.error(
                "Gagal reset password:",
                error
            );


            alert(
                error?.response?.data?.message ||
                "Gagal melakukan reset password."
            );

        } finally {

            setResettingPassword(false);

        }

    };


    // =====================================================
    // LOADING CONTEXT
    // =====================================================

    if (appLoading) {

        return (

            <div className="guru-siswa-page">

                <div className="guru-siswa-loading">

                    Memuat data siswa...

                </div>

            </div>

        );

    }


    // =====================================================
    // RENDER
    // =====================================================

    return (

        <div className="guru-siswa-page">

            <div className="guru-siswa-header">

                <div>

                    <h1>
                        Data Siswa
                    </h1>

                    <p>
                        Daftar siswa dari kelas
                        yang Anda ajar.
                    </p>

                </div>


                <div className="guru-siswa-info">

                    <FaUserGraduate />

                    <span>
                        {siswa.length} Siswa
                    </span>

                </div>

            </div>


            <div className="guru-siswa-toolbar">

                <div className="guru-search-box">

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


            <div className="guru-siswa-table-container">

                <table>

                    <thead>

                        <tr>

                            <th>No</th>

                            <th>Siswa</th>

                            <th>NIS</th>

                            <th>Kelas</th>

                            <th>Jenis Kelamin</th>

                            <th>Status</th>

                            <th>Aksi</th>

                        </tr>

                    </thead>


                    <tbody>

                        {filteredSiswa.length === 0 ? (

                            <tr>

                                <td
                                    colSpan="7"
                                    className="guru-siswa-empty"
                                >

                                    {search
                                        ? "Siswa tidak ditemukan."
                                        : "Belum ada siswa pada kelas Anda."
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

                                            <div className="guru-student-name">

                                                <div className="guru-student-avatar">

                                                    {item.nama_lengkap
                                                        ?.charAt(0)
                                                        .toUpperCase()
                                                    }

                                                </div>


                                                <div>

                                                    <strong>

                                                        {
                                                            item.nama_lengkap
                                                        }

                                                    </strong>


                                                    {item.email && (

                                                        <span>
                                                            {item.email}
                                                        </span>

                                                    )}

                                                </div>

                                            </div>

                                        </td>


                                        <td>
                                            {item.nis || "-"}
                                        </td>


                                        <td>

                                            <div className="guru-class-name">

                                                <FaSchool />

                                                <strong>

                                                    {
                                                        getNamaKelas(
                                                            item
                                                        )
                                                    }

                                                </strong>

                                            </div>

                                        </td>


                                        <td>

                                            {item.jenis_kelamin === "L"

                                                ? "Laki-laki"

                                                : item.jenis_kelamin === "P"

                                                    ? "Perempuan"

                                                    : "-"

                                            }

                                        </td>


                                        <td>

                                            <span
                                                className={
                                                    item.status === "aktif"
                                                        ? "guru-status aktif"
                                                        : "guru-status nonaktif"
                                                }
                                            >

                                                {
                                                    item.status ||
                                                    "-"
                                                }

                                            </span>

                                        </td>


                                        <td>

                                            <button
                                                type="button"
                                                className="guru-btn-edit"
                                                title="Kelola akun siswa"
                                                onClick={() =>
                                                    handleEdit(item)
                                                }
                                            >

                                                <FaEdit />

                                                <span>
                                                    Kelola
                                                </span>

                                            </button>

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

            {showModal && selectedSiswa && (

                <div
                    className="guru-modal-overlay"
                    onMouseDown={(e) => {

                        if (
                            e.target ===
                            e.currentTarget
                        ) {

                            closeModal();

                        }

                    }}
                >

                    <div className="guru-modal">

                        <div className="guru-modal-header">

                            <div>

                                <h2>
                                    Kelola Siswa
                                </h2>

                                <p>
                                    Kelola akun siswa
                                </p>

                            </div>


                            <button
                                type="button"
                                className="guru-modal-close"
                                onClick={
                                    closeModal
                                }
                            >

                                <FaTimes />

                            </button>

                        </div>


                        <div className="guru-modal-body">

                            <div className="guru-profile-box">

                                <div className="guru-profile-avatar">

                                    {selectedSiswa
                                        .nama_lengkap
                                        ?.charAt(0)
                                        .toUpperCase()
                                    }

                                </div>


                                <div>

                                    <strong>

                                        {
                                            selectedSiswa
                                                .nama_lengkap
                                        }

                                    </strong>


                                    <span>

                                        NIS: {
                                            selectedSiswa.nis ||
                                            "-"
                                        }

                                    </span>


                                    <span>

                                        Kelas: {
                                            getNamaKelas(
                                                selectedSiswa
                                            )
                                        }

                                    </span>

                                </div>

                            </div>


                            <div className="guru-account-section">

                                <div className="guru-section-title">

                                    <FaKey />

                                    <div>

                                        <strong>
                                            Akun Siswa
                                        </strong>

                                        <span>
                                            Pengaturan akses login siswa
                                        </span>

                                    </div>

                                </div>


                                <div className="guru-action-card">

                                    <div>

                                        <strong>
                                            Reset Password
                                        </strong>

                                        <p>
                                            Membuat password sementara
                                            untuk akun siswa.
                                        </p>

                                    </div>


                                    <button
                                        type="button"
                                        className="guru-reset-button"
                                        disabled={
                                            resettingPassword
                                        }
                                        onClick={
                                            handleResetPassword
                                        }
                                    >

                                        <FaKey />

                                        {resettingPassword
                                            ? "Memproses..."
                                            : "Reset Password"
                                        }

                                    </button>

                                </div>

                            </div>

                        </div>


                        <div className="guru-modal-footer">

                            <button
                                type="button"
                                className="guru-close-button"
                                onClick={
                                    closeModal
                                }
                                disabled={
                                    resettingPassword
                                }
                            >

                                Tutup

                            </button>

                        </div>

                    </div>

                </div>

            )}

        </div>

    );

}


export default Siswa;