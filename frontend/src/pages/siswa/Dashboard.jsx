import {
    useEffect,
    useMemo,
    useState
} from "react";

import {
    FaUserGraduate,
    FaSchool,
    FaGraduationCap,
    FaUserTie,
    FaSignInAlt,
    FaSignOutAlt,
    FaCalendarAlt,
    FaHistory,
    FaArrowRight,
    FaClock,
    FaCheckCircle,
    FaExclamationCircle,
    FaBook,
    FaSpinner
} from "react-icons/fa";

import { useNavigate } from "react-router-dom";

import api from "../../services/api";

import "../../css/siswa/dashboard.css";

import KalenderMingguan from "../../components/siswa/KalenderMingguan";


function Dashboard() {

    const navigate = useNavigate();

    // =========================================================
    // STATE
    // =========================================================

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [profile, setProfile] = useState(null);
    const [kelas, setKelas] = useState(null);
    const [absensi, setAbsensi] = useState(null);
    const [izin, setIzin] = useState(null);
    const [timeline, setTimeline] = useState([]);


    // =========================================================
    // LOAD DASHBOARD
    // =========================================================

    useEffect(() => {

        let mounted = true;

        const loadDashboard = async () => {

            try {

                setLoading(true);
                setError("");

                const [
                    profileResponse,
                    kelasResponse,
                    timelineResponse
                ] = await Promise.all([
                    api.get("/profile"),
                    api.get("/kelas-siswa"),
                    api.get("/timeline-hari-ini")
                ]);

                if (!mounted) {
                    return;
                }

                // =================================================
                // PROFILE
                // =================================================

                const profileData =
                    profileResponse?.data?.data ??
                    profileResponse?.data ??
                    null;

                setProfile(profileData);


                // =================================================
                // KELAS
                // =================================================

                const kelasData =
                    kelasResponse?.data?.data ??
                    kelasResponse?.data ??
                    null;

                setKelas(kelasData);


                // =================================================
                // TIMELINE
                // =================================================

                const timelineData =
                    timelineResponse?.data?.data ??
                    timelineResponse?.data ??
                    {};

                setAbsensi(
                    timelineData?.absensi ??
                    null
                );

                setIzin(
                    timelineData?.izin ??
                    null
                );

                setTimeline(
                    Array.isArray(timelineData?.timeline)
                        ? timelineData.timeline
                        : []
                );

            } catch (err) {

                console.error(
                    "Gagal memuat dashboard siswa:",
                    err
                );

                if (!mounted) {
                    return;
                }

                setError(
                    err?.response?.data?.message ||
                    "Gagal memuat data dashboard."
                );

            } finally {

                if (mounted) {
                    setLoading(false);
                }

            }

        };

        loadDashboard();

        return () => {
            mounted = false;
        };

    }, []);


    // =========================================================
    // DATA SISWA
    // =========================================================

    const siswa = useMemo(() => {

        const profileSiswa =
            profile?.siswa ??
            profile?.data?.siswa ??
            null;

        if (profileSiswa) {
            return profileSiswa;
        }

        const siswaKelas =
            Array.isArray(kelas?.siswa)
                ? kelas.siswa
                : [];

        const userId =
            profile?.user?.id ??
            profile?.id ??
            null;

        if (userId) {

            const siswaLogin =
                siswaKelas.find(
                    item =>
                        Number(item?.user_id) ===
                        Number(userId)
                );

            if (siswaLogin) {
                return siswaLogin;
            }

        }

        return siswaKelas[0] ?? null;

    }, [
        profile,
        kelas
    ]);


    // =========================================================
    // NAMA SISWA
    // =========================================================

    const namaSiswa =
        siswa?.nama_lengkap ??
        siswa?.nama_siswa ??
        siswa?.nama ??
        profile?.nama_lengkap ??
        profile?.nama ??
        profile?.user?.name ??
        profile?.user?.nama ??
        "Siswa";


    // =========================================================
    // NIS
    // =========================================================

    const nis =
        siswa?.nis ??
        siswa?.NIS ??
        profile?.nis ??
        "-";


    // =========================================================
    // NAMA KELAS
    // =========================================================

    const namaKelas = useMemo(() => {

        if (!kelas) {
            return "-";
        }

        if (kelas.nama_kelas) {
            return kelas.nama_kelas;
        }

        if (kelas.nama) {
            return kelas.nama;
        }

        if (kelas.name) {
            return kelas.name;
        }

        const grade =
            kelas.grade ??
            kelas.tingkat ??
            "";

        const kodeJurusan =
            kelas.jurusan?.kode_jurusan ??
            kelas.jurusan?.kode ??
            "";

        const nomor =
            kelas.nomor_kelas ??
            kelas.nomor ??
            kelas.no_kelas ??
            "";

        return [
            grade,
            kodeJurusan,
            nomor
        ]
            .filter(
                value =>
                    value !== null &&
                    value !== undefined &&
                    String(value).trim() !== ""
            )
            .join(" ") || "-";

    }, [kelas]);


    // =========================================================
    // JURUSAN
    // =========================================================

    const namaJurusan =
        kelas?.jurusan?.nama_jurusan ??
        kelas?.jurusan?.nama ??
        kelas?.jurusan?.kode_jurusan ??
        kelas?.jurusan?.kode ??
        "-";


    // =========================================================
    // GURU / WALI
    // =========================================================

    const namaGuru =
        kelas?.guru?.nama_lengkap ??
        kelas?.guru?.nama_guru ??
        kelas?.guru?.nama ??
        kelas?.guru?.user?.name ??
        kelas?.guru?.user?.nama ??
        "-";


    // =========================================================
    // STATUS ABSENSI
    // =========================================================

    const sudahMasuk =
        Boolean(absensi?.jam_masuk) ||
        absensi?.sudah_masuk === true;

    const sudahPulang =
        Boolean(absensi?.jam_pulang) ||
        absensi?.sudah_pulang === true;


    // =========================================================
    // STATUS UTAMA
    // =========================================================

    const statusAbsensi = useMemo(() => {

        if (izin?.status === "disetujui") {

            return {
                text:
                    izin?.jenis === "sakit"
                        ? "Sakit"
                        : "Izin",
                type: "izin"
            };

        }

        if (izin?.status === "pending") {

            return {
                text: "Menunggu Persetujuan",
                type: "pending"
            };

        }

        if (sudahPulang || sudahMasuk) {

            return {
                text: "Hadir",
                type: "hadir"
            };

        }

        return {
            text: "Belum Absen",
            type: "belum"
        };

    }, [
        izin,
        sudahMasuk,
        sudahPulang
    ]);


    // =========================================================
    // FORMAT WAKTU
    // =========================================================

    const formatTime = (value) => {

        if (!value) {
            return "-";
        }

        // Backend mengirim HH:mm:ss
        if (
            typeof value === "string" &&
            /^\d{2}:\d{2}/.test(value)
        ) {
            return value.substring(0, 5);
        }

        const date = new Date(value);

        if (Number.isNaN(date.getTime())) {
            return "-";
        }

        return date.toLocaleTimeString(
            "id-ID",
            {
                hour: "2-digit",
                minute: "2-digit"
            }
        );

    };


    // =========================================================
    // TANGGAL
    // =========================================================

    const tanggalHariIni =
        new Date().toLocaleDateString(
            "id-ID",
            {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric"
            }
        );


    // =========================================================
    // AKSES CEPAT
    // =========================================================

    const shortcuts = [

        {
            icon: <FaSignInAlt />,
            title: "Absensi",
            description: "Lakukan absensi hari ini",
            path: "/absensi",
            className: "blue"
        },

        {
            icon: <FaSchool />,
            title: "Kelas",
            description: "Lihat informasi kelas",
            path: "/kelas",
            className: "green"
        },

        {
            icon: <FaHistory />,
            title: "Timeline",
            description: "Lihat aktivitas absensi",
            path: "/timeline",
            className: "purple"
        },

        {
            icon: <FaCalendarAlt />,
            title: "Kalender",
            description: "Lihat kalender akademik",
            path: "/kalender",
            className: "orange"
        }

    ];


    // =========================================================
    // LOADING
    // =========================================================

    if (loading) {

        return (

            <div className="siswa-dashboard-page">

                <div className="dashboard-loading">

                    <FaSpinner className="dashboard-spin" />

                    <span>
                        Memuat dashboard siswa...
                    </span>

                </div>

            </div>

        );

    }


    // =========================================================
    // ERROR
    // =========================================================

    if (error) {

        return (

            <div className="siswa-dashboard-page">

                <div className="dashboard-error">

                    <FaExclamationCircle />

                    <div>

                        <strong>
                            Gagal memuat dashboard
                        </strong>

                        <p>
                            {error}
                        </p>

                        <button
                            type="button"
                            onClick={() =>
                                window.location.reload()
                            }
                        >
                            Coba Lagi
                        </button>

                    </div>

                </div>

            </div>

        );

    }


    // =========================================================
    // RENDER
    // =========================================================

    return (

        <div className="siswa-dashboard-page">

            {/* =================================================
                HEADER
            ================================================= */}

            <div className="siswa-dashboard-header">

                <div className="dashboard-header-text">

                    <h1>
                        Dashboard Siswa
                    </h1>

                    <p>
                        Selamat datang kembali, {namaSiswa}.
                    </p>

                </div>

                <div className="dashboard-date">

                    <FaCalendarAlt />

                    <span>
                        {tanggalHariIni}
                    </span>

                </div>

            </div>


            {/* =================================================
                PROFILE SISWA
            ================================================= */}

            <div className="student-profile-card">

                <div className="student-profile-left">

                    <div className="student-avatar">

                        <FaUserGraduate />

                    </div>

                    <div className="student-main-info">

                        <strong>
                            {namaSiswa}
                        </strong>

                        <span>
                            NIS: {nis}
                        </span>

                    </div>

                </div>


                <div className="student-meta">

                    <div>

                        <span>
                            Kelas
                        </span>

                        <strong title={namaKelas}>
                            {namaKelas}
                        </strong>

                    </div>


                    <div>

                        <span>
                            Jurusan
                        </span>

                        <strong title={namaJurusan}>
                            {namaJurusan}
                        </strong>

                    </div>


                    <div>

                        <span>
                            Wali / Guru
                        </span>

                        <strong title={namaGuru}>
                            {namaGuru}
                        </strong>

                    </div>

                </div>

            </div>


            {/* =================================================
                STATUS CARDS
            ================================================= */}

            <div className="dashboard-status-grid">

                {/* KELAS */}

                <div className="status-card">

                    <div className="status-icon blue">
                        <FaSchool />
                    </div>

                    <div className="status-content">

                        <span>
                            Kelas
                        </span>

                        <strong title={namaKelas}>
                            {namaKelas}
                        </strong>

                    </div>

                </div>


                {/* ABSEN MASUK */}

                <div className="status-card">

                    <div className="status-icon green">
                        <FaSignInAlt />
                    </div>

                    <div className="status-content">

                        <span>
                            Absen Masuk
                        </span>

                        <strong
                            className={
                                sudahMasuk
                                    ? "status-success"
                                    : "status-warning"
                            }
                        >
                            {sudahMasuk
                                ? "Sudah Absen"
                                : "Belum"
                            }
                        </strong>

                        {absensi?.jam_masuk && (

                            <small>
                                {formatTime(
                                    absensi.jam_masuk
                                )}
                            </small>

                        )}

                    </div>

                </div>


                {/* ABSEN PULANG */}

                <div className="status-card">

                    <div className="status-icon orange">
                        <FaSignOutAlt />
                    </div>

                    <div className="status-content">

                        <span>
                            Absen Pulang
                        </span>

                        <strong
                            className={
                                sudahPulang
                                    ? "status-success"
                                    : "status-warning"
                            }
                        >
                            {sudahPulang
                                ? "Sudah Absen"
                                : "Belum"
                            }
                        </strong>

                        {absensi?.jam_pulang && (

                            <small>
                                {formatTime(
                                    absensi.jam_pulang
                                )}
                            </small>

                        )}

                    </div>

                </div>


                {/* JURUSAN */}

                <div className="status-card">

                    <div className="status-icon purple">
                        <FaGraduationCap />
                    </div>

                    <div className="status-content">

                        <span>
                            Jurusan
                        </span>

                        <strong title={namaJurusan}>
                            {namaJurusan}
                        </strong>

                    </div>

                </div>

            </div>


            {/* =================================================
                KALENDER + ABSENSI
            ================================================= */}

            <div className="dashboard-main-grid">

                {/* =================================================
                    KALENDER 7 HARI
                ================================================= */}

                <div className="dashboard-card calendar-wrapper">

                    <div className="dashboard-card-header">

                        <div className="dashboard-title">

                            <div className="title-icon blue">
                                <FaCalendarAlt />
                            </div>

                            <div>

                                <h2>
                                    Kalender 7 Hari
                                </h2>

                                <p>
                                    Jadwal dan hari sekolah
                                </p>

                            </div>

                        </div>

                    </div>


                    <KalenderMingguan />

                </div>


                {/* =================================================
                    ABSENSI HARI INI
                ================================================= */}

                <div className="dashboard-card attendance-today-card">

                    <div className="dashboard-card-header">

                        <div className="dashboard-title">

                            <div className="title-icon green">
                                <FaUserGraduate />
                            </div>

                            <div>

                                <h2>
                                    Absensi Hari Ini
                                </h2>

                                <p>
                                    Status kehadiran Anda
                                </p>

                            </div>

                        </div>

                    </div>


                    <div className="attendance-status">

                        <div
                            className={
                                `attendance-status-icon ${statusAbsensi.type}`
                            }
                        >

                            {statusAbsensi.type === "hadir" && (
                                <FaCheckCircle />
                            )}

                            {statusAbsensi.type === "pending" && (
                                <FaClock />
                            )}

                            {statusAbsensi.type === "izin" && (
                                <FaBook />
                            )}

                            {statusAbsensi.type === "belum" && (
                                <FaClock />
                            )}

                        </div>


                        <div>

                            <span>
                                Status Kehadiran
                            </span>

                            <strong>
                                {statusAbsensi.text}
                            </strong>

                        </div>

                    </div>


                    <div className="attendance-detail-list">

                        <div>

                            <span>
                                <FaSignInAlt />
                                Jam Masuk
                            </span>

                            <strong>
                                {formatTime(
                                    absensi?.jam_masuk
                                )}
                            </strong>

                        </div>


                        <div>

                            <span>
                                <FaSignOutAlt />
                                Jam Pulang
                            </span>

                            <strong>
                                {formatTime(
                                    absensi?.jam_pulang
                                )}
                            </strong>

                        </div>

                    </div>


                    <button
                        type="button"
                        className="dashboard-link"
                        onClick={() =>
                            navigate("/absensi")
                        }
                    >

                        Lihat Absensi

                        <FaArrowRight />

                    </button>

                </div>

            </div>


            {/* =================================================
                INFORMASI KELAS
            ================================================= */}

            <div className="dashboard-card class-information-card">

                <div className="dashboard-card-header">

                    <div className="dashboard-title">

                        <div className="title-icon green">
                            <FaSchool />
                        </div>

                        <div>

                            <h2>
                                Informasi Kelas
                            </h2>

                            <p>
                                Informasi kelas dan guru
                            </p>

                        </div>

                    </div>


                    <button
                        type="button"
                        className="dashboard-link"
                        onClick={() =>
                            navigate("/kelas")
                        }
                    >

                        Detail Kelas

                        <FaArrowRight />

                    </button>

                </div>


                <div className="class-info-grid">

                    <div className="class-info-item">

                        <div className="class-info-icon blue">
                            <FaSchool />
                        </div>

                        <div>

                            <span>
                                Kelas
                            </span>

                            <strong title={namaKelas}>
                                {namaKelas}
                            </strong>

                        </div>

                    </div>


                    <div className="class-info-item">

                        <div className="class-info-icon purple">
                            <FaGraduationCap />
                        </div>

                        <div>

                            <span>
                                Jurusan
                            </span>

                            <strong title={namaJurusan}>
                                {namaJurusan}
                            </strong>

                        </div>

                    </div>


                    <div className="class-info-item">

                        <div className="class-info-icon green">
                            <FaUserTie />
                        </div>

                        <div>

                            <span>
                                Guru / Wali
                            </span>

                            <strong title={namaGuru}>
                                {namaGuru}
                            </strong>

                        </div>

                    </div>

                </div>

            </div>


            {/* =================================================
                RIWAYAT ABSENSI
            ================================================= */}

            <div className="dashboard-card history-card">

                <div className="dashboard-card-header">

                    <div className="dashboard-title">

                        <div className="title-icon purple">
                            <FaHistory />
                        </div>

                        <div>

                            <h2>
                                Riwayat Absensi
                            </h2>

                            <p>
                                Aktivitas absensi terbaru
                            </p>

                        </div>

                    </div>


                    <button
                        type="button"
                        className="dashboard-link"
                        onClick={() =>
                            navigate("/timeline")
                        }
                    >

                        Lihat Semua

                        <FaArrowRight />

                    </button>

                </div>


                {timeline.length === 0 ? (

                    <div className="history-empty">

                        <FaHistory />

                        <span>
                            Belum ada riwayat absensi.
                        </span>

                    </div>

                ) : (

                    <div className="history-list">

                        {timeline
                            .slice(-6)
                            .reverse()
                            .map(
                                (item, index) => (

                                    <div
                                        className="history-item"
                                        key={
                                            item.id ??
                                            index
                                        }
                                    >

                                        <div className="history-icon">
                                            <FaCheckCircle />
                                        </div>


                                        <div className="history-content">

                                            <strong>
                                                {
                                                    item.keterangan ||
                                                    "Aktivitas Absensi"
                                                }
                                            </strong>

                                            <span>
                                                {formatTime(
                                                    item.waktu
                                                )}
                                            </span>

                                        </div>

                                    </div>

                                )
                            )}

                    </div>

                )}

            </div>


            {/* =================================================
                AKSES CEPAT
            ================================================= */}

            <div className="dashboard-card shortcut-card-container">

                <div className="dashboard-card-header">

                    <div className="dashboard-title">

                        <div className="title-icon blue">
                            <FaArrowRight />
                        </div>

                        <div>

                            <h2>
                                Akses Cepat
                            </h2>

                            <p>
                                Menu yang sering digunakan
                            </p>

                        </div>

                    </div>

                </div>


                <div className="shortcut-grid">

                    {shortcuts.map(item => (

                        <button
                            key={item.path}
                            type="button"
                            className="shortcut-item"
                            onClick={() =>
                                navigate(item.path)
                            }
                        >

                            <div
                                className={
                                    `shortcut-icon ${item.className}`
                                }
                            >
                                {item.icon}
                            </div>


                            <div className="shortcut-content">

                                <strong>
                                    {item.title}
                                </strong>

                                <span>
                                    {item.description}
                                </span>

                            </div>


                            <FaArrowRight
                                className="shortcut-arrow"
                            />

                        </button>

                    ))}

                </div>

            </div>

        </div>

    );

}


export default Dashboard;