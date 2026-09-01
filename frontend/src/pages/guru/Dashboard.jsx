import {
    useEffect,
    useMemo,
    useState
} from "react";

import {
    FaUserGraduate,
    FaUserCheck,
    FaUserClock,
    FaUserTimes,
    FaCalendarAlt,
    FaClipboardCheck,
    FaHistory,
    FaFileMedical,
    FaArrowRight,
    FaSchool,
    FaSpinner,
    FaExclamationCircle
} from "react-icons/fa";

import { useNavigate } from "react-router-dom";

import "../../css/guru/dashboard.css";

import KalenderMingguan from "../../components/guru/KalenderMingguan";

import { useAppData } from "../../context/AppDataContext";

import api from "../../services/api";


function Dashboard() {

    const navigate = useNavigate();

    const {
        data,
        loading: appLoading
    } = useAppData();


    // =========================================================
    // STATE
    // =========================================================

    const [attendanceData, setAttendanceData] =
        useState([]);

    const [izinData, setIzinData] =
        useState([]);

    const [loadingAttendance, setLoadingAttendance] =
        useState(true);

    const [error, setError] =
        useState("");


    // =========================================================
    // DATA DARI APP CONTEXT
    // =========================================================

    const dashboard =
        data?.dashboard || {};

    const sekolah =
        data?.sekolah || {};

    const kelasList =
        Array.isArray(data?.kelasSaya)
            ? data.kelasSaya
            : Array.isArray(data?.kelas)
                ? data.kelas
                : [];


    // =========================================================
    // TOTAL SISWA
    // =========================================================

    const totalSiswa = useMemo(() => {

        const statistik =
            dashboard?.statistik || {};

        return Number(
            statistik?.siswa ??
            statistik?.total_siswa ??
            dashboard?.total_siswa ??
            data?.siswa?.length ??
            0
        );

    }, [
        dashboard,
        data
    ]);


    // =========================================================
// LOAD ABSENSI GURU
// =========================================================

useEffect(() => {

    let mounted = true;

    const loadAttendance = async () => {

        setLoadingAttendance(true);
        setError("");

        try {

            // Jangan pakai Promise.all supaya kalau izin error,
            // absensi tetap bisa ditampilkan.
            const absensiPromise =
                api.get("/absensi/guru");

            const izinPromise =
                api.get("/izin-sakit");

            const [
                absensiResult,
                izinResult
            ] = await Promise.allSettled([
                absensiPromise,
                izinPromise
            ]);


            if (!mounted) {
                return;
            }


            // =================================================
            // ABSENSI
            // =================================================

            if (
                absensiResult.status === "fulfilled"
            ) {

                const response =
                    absensiResult.value;

                const responseData =
                    response?.data;


                let result =
                    responseData?.data ??
                    responseData ??
                    [];


                // Laravel pagination
                if (
                    result &&
                    Array.isArray(result.data)
                ) {

                    result =
                        result.data;

                }


                if (Array.isArray(result)) {

                    setAttendanceData(result);

                } else {

                    console.warn(
                        "Format response absensi tidak dikenali:",
                        responseData
                    );

                    setAttendanceData([]);

                }

            } else {

                console.error(
                    "Gagal mengambil absensi:",
                    absensiResult.reason
                );

                setAttendanceData([]);

                setError(
                    absensiResult.reason?.response?.data?.message ||
                    "Gagal memuat data absensi."
                );

            }


            // =================================================
            // IZIN / SAKIT
            // =================================================

            if (
                izinResult.status === "fulfilled"
            ) {

                const response =
                    izinResult.value;

                const responseData =
                    response?.data;


                let result =
                    responseData?.data ??
                    responseData ??
                    [];


                if (
                    result &&
                    Array.isArray(result.data)
                ) {

                    result =
                        result.data;

                }


                if (Array.isArray(result)) {

                    setIzinData(result);

                } else {

                    console.warn(
                        "Format response izin tidak dikenali:",
                        responseData
                    );

                    setIzinData([]);

                }

            } else {

                console.error(
                    "Gagal mengambil izin:",
                    izinResult.reason
                );

                setIzinData([]);

            }

        } catch (err) {

            console.error(
                "Gagal memuat dashboard absensi:",
                err
            );

            if (!mounted) {
                return;
            }

            setError(
                err?.response?.data?.message ||
                "Gagal memuat data absensi."
            );

        } finally {

            if (mounted) {

                setLoadingAttendance(false);

            }

        }

    };


    loadAttendance();


    return () => {

        mounted = false;

    };

}, []);


// =========================================================
// HELPER TANGGAL
// =========================================================

const getDateOnly = (value) => {

    if (!value) {
        return null;
    }


    // Kalau Laravel mengirim:
    // 2026-08-30
    // 2026-08-30 08:15:00
    // 2026-08-30T08:15:00
    if (
        typeof value === "string"
    ) {

        const match =
            value.match(
                /^(\d{4})-(\d{2})-(\d{2})/
            );

        if (match) {

            return (
                `${match[1]}-${match[2]}-${match[3]}`
            );

        }

    }


    const date =
        new Date(value);


    if (
        Number.isNaN(
            date.getTime()
        )
    ) {

        return null;

    }


    const year =
        date.getFullYear();

    const month =
        String(
            date.getMonth() + 1
        ).padStart(
            2,
            "0"
        );

    const day =
        String(
            date.getDate()
        ).padStart(
            2,
            "0"
        );


    return `${year}-${month}-${day}`;

};


// =========================================================
// TANGGAL HARI INI
// =========================================================

const today = (() => {

    const now =
        new Date();

    const year =
        now.getFullYear();

    const month =
        String(
            now.getMonth() + 1
        ).padStart(
            2,
            "0"
        );

    const day =
        String(
            now.getDate()
        ).padStart(
            2,
            "0"
        );

    return `${year}-${month}-${day}`;

})();


// =========================================================
// AMBIL TANGGAL ABSENSI
// =========================================================

const getAttendanceDate = (item) => {

    return (
        item?.tanggal ??
        item?.tgl_absensi ??
        item?.tanggal_absensi ??
        item?.date ??
        item?.attendance_date ??
        item?.created_at ??
        item?.waktu ??
        item?.jam_masuk ??
        item?.waktu_masuk ??
        null
    );

};


// =========================================================
// FILTER ABSENSI HARI INI
// =========================================================

const attendanceToday =
    useMemo(() => {

        if (
            !Array.isArray(attendanceData)
        ) {

            return [];

        }


        return attendanceData.filter(
            item => {

                const tanggal =
                    getAttendanceDate(
                        item
                    );

                const itemDate =
                    getDateOnly(
                        tanggal
                    );


                return (
                    itemDate === today
                );

            }
        );

    }, [
        attendanceData,
        today
    ]);


    // =========================================================
    // FILTER IZIN / SAKIT HARI INI
    // =========================================================

    const izinToday =
        useMemo(() => {

            return izinData.filter(
                item => {

                    const tanggal =
                        item?.tanggal ??
                        item?.tanggal_mulai ??
                        item?.date ??
                        item?.created_at;


                    const itemDate =
                        getDateOnly(
                            tanggal
                        );


                    return (
                        itemDate ===
                        today
                    );

                }
            );

        }, [
            izinData,
            today
        ]);


    // =========================================================
    // NORMALISASI STATUS IZIN / SAKIT
    // =========================================================

    const izinApprovedToday =
        useMemo(() => {

            return izinToday.filter(
                item => {

                    const status =
                        String(
                            item?.status ??
                            ""
                        ).toLowerCase();


                    return (
                        status ===
                            "disetujui" ||
                        status ===
                            "approved" ||
                        status ===
                            "diterima"
                    );

                }
            );

        }, [
            izinToday
        ]);


    // =========================================================
    // HITUNG IZIN
    // =========================================================

    const jumlahIzin =
        useMemo(() => {

            return izinApprovedToday.filter(
                item => {

                    const jenis =
                        String(
                            item?.jenis ??
                            item?.type ??
                            item?.tipe ??
                            ""
                        ).toLowerCase();


                    return (
                        jenis === "izin"
                    );

                }
            ).length;

        }, [
            izinApprovedToday
        ]);


    // =========================================================
    // HITUNG SAKIT
    // =========================================================

    const jumlahSakit =
        useMemo(() => {

            return izinApprovedToday.filter(
                item => {

                    const jenis =
                        String(
                            item?.jenis ??
                            item?.type ??
                            item?.tipe ??
                            ""
                        ).toLowerCase();


                    return (
                        jenis === "sakit"
                    );

                }
            ).length;

        }, [
            izinApprovedToday
        ]);


    // =========================================================
// HITUNG HADIR
// =========================================================

const jumlahHadir =
    useMemo(() => {

        const siswaIds =
            new Set();


        attendanceToday.forEach(
            item => {

                const status =
                    String(
                        item?.status ??
                        item?.status_absensi ??
                        item?.kehadiran ??
                        ""
                    ).toLowerCase();


                // Kalau status tersedia,
                // hanya hitung yang benar-benar hadir.
                if (status) {

                    const isHadir =
                        status === "hadir" ||
                        status === "present" ||
                        status === "masuk";

                    if (!isHadir) {
                        return;
                    }

                }


                const siswaId =
                    item?.siswa_id ??
                    item?.id_siswa ??
                    item?.siswa?.id;


                if (
                    siswaId !== null &&
                    siswaId !== undefined
                ) {

                    siswaIds.add(
                        String(
                            siswaId
                        )
                    );

                }

            }
        );


        return siswaIds.size;

    }, [
        attendanceToday
    ]);


    // =========================================================
    // TOTAL YANG SUDAH MEMILIKI STATUS
    // =========================================================

    const sudahBerstatus =
        jumlahHadir +
        jumlahIzin +
        jumlahSakit;


    // =========================================================
    // BELUM ABSEN
    // =========================================================

    const jumlahBelumAbsen =
        Math.max(
            totalSiswa -
            sudahBerstatus,
            0
        );


    // =========================================================
    // FORMAT WAKTU
    // =========================================================

    const formatTime = (
        value
    ) => {

        if (!value) {
            return "-";
        }


        if (
            typeof value === "string" &&
            /^\d{2}:\d{2}/.test(value)
        ) {

            return value.substring(
                0,
                5
            );

        }


        const date =
            new Date(value);


        if (
            Number.isNaN(
                date.getTime()
            )
        ) {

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
    // SHORTCUT
    // =========================================================

    const shortcuts = [

        {
            icon:
                <FaClipboardCheck />,

            title:
                "Absensi",

            description:
                "Kelola absensi siswa",

            path:
                "/absensi",

            className:
                "blue"
        },

        {
            icon:
                <FaUserGraduate />,

            title:
                "Data Siswa",

            description:
                "Lihat data siswa",

            path:
                "/siswa",

            className:
                "green"
        },

        {
            icon:
                <FaCalendarAlt />,

            title:
                "Kalender",

            description:
                "Lihat kalender akademik",

            path:
                "/kalender",

            className:
                "orange"
        },

        {
            icon:
                <FaHistory />,

            title:
                "Timeline",

            description:
                "Lihat riwayat aktivitas",

            path:
                "/timeline",

            className:
                "purple"
        },

        {
            icon:
                <FaFileMedical />,

            title:
                "Izin & Sakit",

            description:
                "Kelola izin dan sakit",

            path:
                "/izin-sakit",

            className:
                "red"
        }

    ];


    // =========================================================
    // LOADING
    // =========================================================

    if (
        appLoading ||
        loadingAttendance
    ) {

        return (

            <div className="guru-dashboard-page">

                <div className="guru-dashboard-loading">

                    <FaSpinner />

                    <span>
                        Memuat dashboard guru...
                    </span>

                </div>

            </div>

        );

    }


    // =========================================================
    // RENDER
    // =========================================================

    return (

        <div className="guru-dashboard-page">


            {/* =================================================
                HEADER
            ================================================= */}

            <div className="guru-dashboard-header">

                <div>

                    <h1>
                        Dashboard Guru
                    </h1>

                    <p>
                        Ringkasan aktivitas dan kehadiran siswa.
                    </p>

                </div>


                <div className="guru-dashboard-date">

                    <FaCalendarAlt />

                    <span>
                        {tanggalHariIni}
                    </span>

                </div>

            </div>


            {/* =================================================
                STATISTIK
            ================================================= */}

            <div className="guru-stat-grid">


                <div className="guru-stat-card">

                    <div className="guru-stat-icon blue">
                        <FaUserGraduate />
                    </div>

                    <div>

                        <span>
                            Total Siswa
                        </span>

                        <strong>
                            {totalSiswa}
                        </strong>

                    </div>

                </div>


                <div className="guru-stat-card">

                    <div className="guru-stat-icon green">
                        <FaUserCheck />
                    </div>

                    <div>

                        <span>
                            Hadir Hari Ini
                        </span>

                        <strong>
                            {jumlahHadir}
                        </strong>

                    </div>

                </div>


                <div className="guru-stat-card">

                    <div className="guru-stat-icon orange">
                        <FaUserClock />
                    </div>

                    <div>

                        <span>
                            Belum Absen
                        </span>

                        <strong>
                            {jumlahBelumAbsen}
                        </strong>

                    </div>

                </div>


                <div className="guru-stat-card">

                    <div className="guru-stat-icon blue">
                        <FaFileMedical />
                    </div>

                    <div>

                        <span>
                            Izin
                        </span>

                        <strong>
                            {jumlahIzin}
                        </strong>

                    </div>

                </div>


                <div className="guru-stat-card">

                    <div className="guru-stat-icon red">
                        <FaUserTimes />
                    </div>

                    <div>

                        <span>
                            Sakit
                        </span>

                        <strong>
                            {jumlahSakit}
                        </strong>

                    </div>

                </div>

            </div>


            {/* =================================================
                KALENDER + ABSENSI
            ================================================= */}

            <div className="guru-main-grid">


                {/* =================================================
                    KALENDER
                ================================================= */}

                <div className="guru-card calendar-wrapper">

                    <div className="guru-card-header">

                        <div className="guru-card-title">

                            <div className="guru-title-icon blue">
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

                <div className="guru-card attendance-today-card">

                    <div className="guru-card-header">

                        <div className="guru-card-title">

                            <div className="guru-title-icon green">
                                <FaClipboardCheck />
                            </div>

                            <div>

                                <h2>
                                    Absensi Hari Ini
                                </h2>

                                <p>
                                    Ringkasan kehadiran siswa
                                </p>

                            </div>

                        </div>

                    </div>


                    {error ? (

                        <div className="guru-attendance-error">

                            <FaExclamationCircle />

                            <span>
                                {error}
                            </span>

                        </div>

                    ) : (

                        <div className="guru-attendance-list">


                            {/* HADIR */}

                            <div className="guru-attendance-row">

                                <div>

                                    <span className="attendance-label">

                                        <FaUserCheck />

                                        Hadir

                                    </span>

                                </div>

                                <strong className="attendance-green">
                                    {jumlahHadir}
                                </strong>

                            </div>


                            {/* BELUM ABSEN */}

                            <div className="guru-attendance-row">

                                <div>

                                    <span className="attendance-label">

                                        <FaUserClock />

                                        Belum Absen

                                    </span>

                                </div>

                                <strong className="attendance-orange">
                                    {jumlahBelumAbsen}
                                </strong>

                            </div>


                            {/* IZIN */}

                            <div className="guru-attendance-row">

                                <div>

                                    <span className="attendance-label">

                                        <FaFileMedical />

                                        Izin

                                    </span>

                                </div>

                                <strong className="attendance-blue">
                                    {jumlahIzin}
                                </strong>

                            </div>


                            {/* SAKIT */}

                            <div className="guru-attendance-row">

                                <div>

                                    <span className="attendance-label">

                                        <FaUserTimes />

                                        Sakit

                                    </span>

                                </div>

                                <strong className="attendance-red">
                                    {jumlahSakit}
                                </strong>

                            </div>


                        </div>

                    )}


                    <button
                        type="button"
                        className="guru-see-all"
                        onClick={() =>
                            navigate(
                                "/absensi"
                            )
                        }
                    >

                        Lihat Absensi

                        <FaArrowRight />

                    </button>

                </div>

            </div>


            {/* =================================================
                KELAS YANG DIAMPU
            ================================================= */}

            <div className="guru-card">

                <div className="guru-card-header">

                    <div className="guru-card-title">

                        <div className="guru-title-icon orange">
                            <FaSchool />
                        </div>

                        <div>

                            <h2>
                                Kelas yang Diampu
                            </h2>

                            <p>
                                Daftar kelas yang menjadi tanggung jawab Anda
                            </p>

                        </div>

                    </div>


                    <button
                        type="button"
                        className="guru-see-all"
                        onClick={() =>
                            navigate(
                                "/kelas-saya"
                            )
                        }
                    >

                        Lihat Kelas

                        <FaArrowRight />

                    </button>

                </div>


                <div className="guru-class-grid">

                    {kelasList.length === 0 ? (

                        <div className="guru-empty-data">

                            Belum ada data kelas.

                        </div>

                    ) : (

                        kelasList
                            .slice(0, 6)
                            .map(
                                (
                                    item,
                                    index
                                ) => (

                                    <div
                                        className="guru-class-item clickable"
                                        key={
                                            item?.id ??
                                            item?.id_kelas ??
                                            index
                                        }
                                        onClick={() =>
                                            navigate(
                                                "/kelas-saya",
                                                {
                                                    state: {
                                                        kelasId:
                                                            item?.id ??
                                                            item?.id_kelas
                                                    }
                                                }
                                            )
                                        }
                                        role="button"
                                        tabIndex={0}
                                        onKeyDown={event => {

                                            if (
                                                event.key ===
                                                "Enter"
                                            ) {

                                                navigate(
                                                    "/kelas-saya",
                                                    {
                                                        state: {
                                                            kelasId:
                                                                item?.id ??
                                                                item?.id_kelas
                                                        }
                                                    }
                                                );

                                            }

                                        }}
                                    >

                                        <div className="guru-class-icon">

                                            <FaSchool />

                                        </div>


                                        <div>

                                            <strong>
                                                {
                                                    item?.nama_kelas ??
                                                    item?.nama ??
                                                    item?.kelas ??
                                                    "Kelas"
                                                }
                                            </strong>

                                            <span>
                                                {
                                                    item?.jumlah_siswa ??
                                                    item?.total_siswa ??
                                                    item?.siswa_count ??
                                                    0
                                                } siswa
                                            </span>

                                        </div>

                                    </div>

                                )
                            )

                    )}

                </div>

            </div>


            {/* =================================================
                AKSES CEPAT
            ================================================= */}

            <div className="guru-card">

                <div className="guru-card-header">

                    <div className="guru-card-title">

                        <div className="guru-title-icon purple">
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


                <div className="guru-shortcut-grid">

                    {shortcuts.map(
                        item => (

                            <button
                                key={
                                    item.path
                                }
                                type="button"
                                className="guru-shortcut-card"
                                onClick={() =>
                                    navigate(
                                        item.path
                                    )
                                }
                            >

                                <div
                                    className={
                                        `guru-shortcut-icon ${item.className}`
                                    }
                                >
                                    {item.icon}
                                </div>


                                <div className="guru-shortcut-content">

                                    <strong>
                                        {item.title}
                                    </strong>

                                    <span>
                                        {item.description}
                                    </span>

                                </div>


                                <FaArrowRight className="guru-shortcut-arrow" />

                            </button>

                        )
                    )}

                </div>

            </div>

        </div>

    );

}


export default Dashboard;