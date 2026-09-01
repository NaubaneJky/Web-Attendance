import { useEffect, useMemo, useState } from "react";

import {
    FaSearch,
    FaUsers,
    FaChalkboardTeacher
} from "react-icons/fa";

import {
    useAppData
} from "../../context/AppDataContext";

import "../../css/siswa/kelas-siswa.css";


function KelasSiswa() {

    // =====================================================
    // APP DATA
    // =====================================================

    const {
        data,
        loading,
        refreshKelasSiswa
    } = useAppData();


    const kelasData = data.kelas || [];

    const siswaData = data.siswa || [];


    // =====================================================
    // STATE
    // =====================================================

    const [search, setSearch] = useState("");


    // =====================================================
    // KELAS SAYA
    // =====================================================

    const kelasSaya = useMemo(() => {

        if (!kelasData.length) {
            return null;
        }

        return kelasData[0];

    }, [kelasData]);


    // =====================================================
    // DATA SISWA
    // =====================================================

    const siswaKelasSaya = useMemo(() => {

        if (!kelasSaya) {
            return siswaData;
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


    // =====================================================
    // SEARCH
    // =====================================================

    const filteredSiswa = useMemo(() => {

        const keyword =
            search
                .toLowerCase()
                .trim();


        if (!keyword) {
            return siswaKelasSaya;
        }


        return siswaKelasSaya.filter(item => {

            const nama =
                item.nama_lengkap
                    ?.toLowerCase() || "";


            const nis =
                String(
                    item.nis || ""
                ).toLowerCase();


            return (
                nama.includes(keyword) ||
                nis.includes(keyword)
            );

        });

    }, [
        siswaKelasSaya,
        search
    ]);


    // =====================================================
    // FORMAT KELAS
    // =====================================================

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


    // =====================================================
    // LOAD DATA
    // =====================================================

    useEffect(() => {

        const loadData = async () => {

            try {

                await refreshKelasSiswa();

            } catch (error) {

                console.error(
                    "Gagal memuat data kelas siswa:",
                    error
                );

            }

        };


        loadData();

    }, []);


    // =====================================================
    // LOADING
    // =====================================================

    if (loading) {

        return (

            <div className="kelas-siswa-page">

                <div className="kelas-siswa-loading">

                    Memuat data kelas...

                </div>

            </div>

        );

    }


    // =====================================================
    // TIDAK ADA KELAS
    // =====================================================

    if (!kelasSaya) {

        return (

            <div className="kelas-siswa-page">

                <div className="kelas-siswa-header">

                    <div>

                        <h1>
                            Kelas Saya
                        </h1>

                        <p>
                            Informasi kelas dan teman sekelas Anda.
                        </p>

                    </div>

                </div>


                <div className="kelas-siswa-empty">

                    <FaUsers />


                    <h3>
                        Belum memiliki kelas
                    </h3>


                    <p>
                        Anda belum terdaftar pada kelas.
                    </p>

                </div>

            </div>

        );

    }


    // =====================================================
    // RENDER
    // =====================================================

    return (

        <div className="kelas-siswa-page">


            {/* =================================================
                HEADER
            ================================================= */}

            <div className="kelas-siswa-header">

                <div>

                    <h1>
                        Kelas Saya
                    </h1>


                    <p>
                        Informasi kelas dan teman sekelas Anda.
                    </p>

                </div>

            </div>


            {/* =================================================
                CLASS INFORMATION
            ================================================= */}

            <div className="kelas-siswa-info-card">


                {/* KELAS */}

                <div className="kelas-siswa-info-main">

                    <div className="kelas-siswa-icon">

                        <FaUsers />

                    </div>


                    <div>

                        <span className="kelas-siswa-label">
                            Kelas
                        </span>


                        <h2>
                            {getNamaKelas()}
                        </h2>


                        <p>
                            {
                                kelasSaya.jurusan
                                    ?.nama_jurusan ||
                                "-"
                            }
                        </p>

                    </div>

                </div>


                {/* INFO */}

                <div className="kelas-siswa-info-items">


                    {/* WALI KELAS */}

                    <div className="kelas-siswa-info-item">

                        <span>
                            Wali Kelas
                        </span>


                        <strong>

                            {
                                kelasSaya.guru
                                    ?.nama_lengkap ||
                                "-"
                            }

                        </strong>

                    </div>


                    {/* TAHUN AJARAN */}

                    <div className="kelas-siswa-info-item">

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


                    {/* JUMLAH SISWA */}

                    <div className="kelas-siswa-info-item">

                        <span>
                            Jumlah Siswa
                        </span>


                        <strong>

                            {siswaKelasSaya.length}

                        </strong>

                    </div>


                    {/* STATUS */}

                    <div className="kelas-siswa-info-item">

                        <span>
                            Status
                        </span>


                        <strong
                            className={
                                kelasSaya.status === "aktif"
                                    ? "kelas-siswa-status aktif"
                                    : "kelas-siswa-status nonaktif"
                            }
                        >

                            {
                                kelasSaya.status ||
                                "-"
                            }

                        </strong>

                    </div>

                </div>

            </div>


            {/* =================================================
                WALI KELAS CARD
            ================================================= */}

            <div className="wali-kelas-card">

                <div className="wali-kelas-icon">

                    <FaChalkboardTeacher />

                </div>


                <div className="wali-kelas-content">

                    <span>
                        Wali Kelas
                    </span>


                    <strong>

                        {
                            kelasSaya.guru
                                ?.nama_lengkap ||
                            "-"
                        }

                    </strong>


                    <p>

                        NIP:{" "}

                        {
                            kelasSaya.guru?.nip ||
                            "-"
                        }

                    </p>

                </div>

            </div>


            {/* =================================================
                SEARCH
            ================================================= */}

            <div className="kelas-siswa-toolbar">

                <div className="kelas-siswa-search">

                    <FaSearch />


                    <input

                        type="text"

                        placeholder="Cari nama atau NIS..."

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

            <div className="kelas-siswa-table-container">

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
                                Status
                            </th>

                        </tr>

                    </thead>


                    <tbody>

                        {filteredSiswa.length === 0 ? (

                            <tr>

                                <td
                                    colSpan="5"
                                    className="kelas-siswa-empty-table"
                                >

                                    {
                                        search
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

                                        {/* NO */}

                                        <td>
                                            {index + 1}
                                        </td>


                                        {/* SISWA */}

                                        <td>

                                            <div className="kelas-siswa-name">

                                                <div className="kelas-siswa-avatar">

                                                    {
                                                        item.nama_lengkap
                                                            ?.charAt(0)
                                                            .toUpperCase()
                                                    }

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
                                            {item.nis || "-"}
                                        </td>


                                        {/* JENIS KELAMIN */}

                                        <td>

                                            {
                                                item.jenis_kelamin === "L"

                                                    ? "Laki-laki"

                                                    : item.jenis_kelamin === "P"

                                                        ? "Perempuan"

                                                        : "-"
                                            }

                                        </td>


                                        {/* STATUS */}

                                        <td>

                                            <span
                                                className={
                                                    item.status === "aktif"
                                                        ? "kelas-siswa-status-badge aktif"
                                                        : "kelas-siswa-status-badge nonaktif"
                                                }
                                            >

                                                {
                                                    item.status ||
                                                    "-"
                                                }

                                            </span>

                                        </td>

                                    </tr>

                                )

                            )

                        )}

                    </tbody>

                </table>

            </div>

        </div>

    );

}


export default KelasSiswa;