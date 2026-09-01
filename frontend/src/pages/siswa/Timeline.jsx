import { useEffect, useMemo, useState } from "react";
import api from "../../services/api";

import {
    FaChevronLeft,
    FaChevronRight,
    FaCalendarAlt,
    FaSignInAlt,
    FaSignOutAlt,
    FaExclamationCircle,
    FaCheckCircle,
    FaClock,
    FaFileAlt,
    FaBan,
    FaTimesCircle,
    FaHourglassHalf,
    FaInfoCircle
} from "react-icons/fa";

import "../../css/siswa/timeline.css";


// =====================================================
// KONFIGURASI
// =====================================================

// Jam pulang sekolah.
// Alpha baru dihitung setelah jam ini.
const JAM_PULANG_SEKOLAH = "15:00";


// =====================================================
// SEMESTER
// =====================================================

const semester = [
    {
        nama: "Semester Ganjil",
        mulai: "2026-07-13",
        selesai: "2026-12-19"
    },
    {
        nama: "Semester Genap",
        mulai: "2027-01-04",
        selesai: "2027-06-19"
    }
];


// =====================================================
// NAMA BULAN
// =====================================================

const namaBulan = [
    "Januari",
    "Februari",
    "Maret",
    "April",
    "Mei",
    "Juni",
    "Juli",
    "Agustus",
    "September",
    "Oktober",
    "November",
    "Desember"
];


// =====================================================
// NAMA HARI
// =====================================================

const namaHari = [
    "Min",
    "Sen",
    "Sel",
    "Rab",
    "Kam",
    "Jum",
    "Sab"
];


// =====================================================
// FORMAT YYYY-MM-DD
// =====================================================

function formatKey(date) {

    if (!date) {
        return "";
    }

    return `${date.getFullYear()}-${String(
        date.getMonth() + 1
    ).padStart(2, "0")}-${String(
        date.getDate()
    ).padStart(2, "0")}`;
}


// =====================================================
// NORMALIZE TEXT
// =====================================================

function normalizeText(value) {

    return String(value || "")
        .trim()
        .toLowerCase();

}


// =====================================================
// FORMAT JAM
// =====================================================

function formatJam(value) {

    if (!value) {
        return null;
    }

    const stringValue = String(value);

    // HH:MM:SS
    if (
        /^\d{2}:\d{2}:\d{2}$/.test(
            stringValue
        )
    ) {

        return stringValue.substring(
            0,
            5
        );

    }

    // HH:MM
    if (
        /^\d{2}:\d{2}$/.test(
            stringValue
        )
    ) {

        return stringValue;

    }

    try {

        const date = new Date(value);

        if (!isNaN(date.getTime())) {

            return date.toLocaleTimeString(
                "id-ID",
                {
                    hour: "2-digit",
                    minute: "2-digit",
                    hour12: false
                }
            );

        }

    } catch (error) {

        return null;

    }

    return stringValue;
}


// =====================================================
// FORMAT TANGGAL
// =====================================================

function formatTanggal(date) {

    if (!date) {
        return "";
    }

    return date.toLocaleDateString(
        "id-ID",
        {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        }
    );

}


// =====================================================
// FORMAT TANGGAL + JAM
// =====================================================

function formatTanggalJam(value) {

    if (!value) {
        return null;
    }

    try {

        const date = new Date(value);

        if (!isNaN(date.getTime())) {

            return date.toLocaleString(
                "id-ID",
                {
                    weekday: "long",
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                    hour12: false
                }
            );

        }

    } catch (error) {

        return String(value);

    }

    return String(value);
}


// =====================================================
// AMBIL TANGGAL ITEM
// =====================================================

function getTanggalItem(item) {

    if (!item) {
        return null;
    }

    return (
        item.tanggal ||
        item.tanggal_absensi ||
        item.tanggal_izin ||
        item.date ||
        item.waktu ||
        null
    );

}


// =====================================================
// CEK ABSEN MASUK
// =====================================================

function isAbsenMasuk(item) {

    if (!item) {
        return false;
    }

    const jenis = normalizeText(
        item.jenis ||
        item.jenis_absensi ||
        item.tipe_absensi ||
        item.tipe ||
        item.type ||
        item.status_absensi
    );

    const keterangan = normalizeText(
        item.keterangan
    );

    return Boolean(
        item.jam_masuk ||
        item.waktu_masuk ||
        jenis === "masuk" ||
        jenis === "hadir" ||
        keterangan === "masuk" ||
        keterangan.includes("absen masuk") ||
        keterangan.includes("absensi masuk")
    );

}


// =====================================================
// CEK ABSEN PULANG
// =====================================================

function isAbsenPulang(item) {

    if (!item) {
        return false;
    }

    const jenis = normalizeText(
        item.jenis ||
        item.jenis_absensi ||
        item.tipe_absensi ||
        item.tipe ||
        item.type ||
        item.status_absensi
    );

    const keterangan = normalizeText(
        item.keterangan
    );

    return Boolean(
        item.jam_pulang ||
        item.waktu_pulang ||
        jenis === "pulang" ||
        keterangan === "pulang" ||
        keterangan.includes("absen pulang") ||
        keterangan.includes("absensi pulang")
    );

}


// =====================================================
// CEK IZIN
// =====================================================

/*
|--------------------------------------------------------------------------
| PENTING
|--------------------------------------------------------------------------
|
| JANGAN menggunakan:
|
| alasan.length > 0
|
| Karena absensi biasa bisa saja mempunyai field alasan/keterangan.
|
| Izin hanya dianggap izin jika ada indikator yang memang menunjukkan
| bahwa item tersebut adalah data izin/sakit.
|--------------------------------------------------------------------------
*/

function isIzin(item) {

    if (!item) {
        return false;
    }

    const jenis = normalizeText(
        item.jenis_izin ||
        item.jenis ||
        item.jenis_pengajuan ||
        item.tipe_izin ||
        item.status_izin
    );

    const keterangan = normalizeText(
        item.keterangan_izin
    );

    const status = normalizeText(
        item.status_izin ||
        item.status_pengajuan ||
        item.approval_status
    );

    return (
        jenis === "izin" ||
        jenis === "sakit" ||
        jenis === "izin sakit" ||
        keterangan.includes("izin") ||
        keterangan.includes("sakit") ||
        status === "izin" ||
        status === "sakit"
    );

}


// =====================================================
// STATUS IZIN
// =====================================================

function getStatusIzin(item) {

    if (!item) {
        return "unknown";
    }

    // -----------------------------------------------
    // BOOLEAN
    // -----------------------------------------------

    if (
        item.approved === true ||
        item.disetujui === true ||
        item.diterima === true
    ) {

        return "approved";

    }

    if (
        item.approved === false ||
        item.disetujui === false ||
        item.diterima === false
    ) {

        return "rejected";

    }


    // -----------------------------------------------
    // STATUS STRING
    // -----------------------------------------------

    const status = normalizeText(
        item.status ||
        item.status_izin ||
        item.status_pengajuan ||
        item.approval_status
    );


    if (
        status === "approved" ||
        status === "approve" ||
        status === "accepted" ||
        status === "accept" ||
        status === "diterima" ||
        status === "disetujui" ||
        status === "disetujui guru" ||
        status === "acc" ||
        status.includes("diterima") ||
        status.includes("disetujui") ||
        status.includes("setuju")
    ) {

        return "approved";

    }


    if (
        status === "rejected" ||
        status === "reject" ||
        status === "ditolak" ||
        status === "tidak disetujui" ||
        status.includes("ditolak") ||
        status.includes("tolak")
    ) {

        return "rejected";

    }


    if (
        status === "pending" ||
        status === "menunggu" ||
        status === "menunggu persetujuan" ||
        status === "proses" ||
        status === "diproses"
    ) {

        return "pending";

    }


    return "unknown";
}


// =====================================================
// KOMPONEN
// =====================================================

function Timeline() {

    const sekarang = new Date();


    // =================================================
    // STATE
    // =================================================

    const [bulan, setBulan] =
        useState(
            sekarang.getMonth()
        );

    const [tahun, setTahun] =
        useState(
            sekarang.getFullYear()
        );

    const [tanggalDipilih, setTanggalDipilih] =
        useState(
            new Date()
        );

    const [hariLibur, setHariLibur] =
        useState([]);

    const [timelineData, setTimelineData] =
        useState([]);

    const [loading, setLoading] =
        useState(true);

    const [error, setError] =
        useState(null);


    // =================================================
    // LOAD DATA
    // =================================================

    useEffect(() => {

        let mounted = true;

        const loadData = async () => {

            try {

                setLoading(true);
                setError(null);

                const [
                    timelineResponse,
                    liburResponse
                ] = await Promise.all([
                    api.get("/timeline"),
                    api.get("/hari-libur")
                ]);


                if (!mounted) {
                    return;
                }


                const timeline =
                    Array.isArray(
                        timelineResponse.data
                    )
                        ? timelineResponse.data
                        : timelineResponse.data?.data || [];


                const libur =
                    Array.isArray(
                        liburResponse.data
                    )
                        ? liburResponse.data
                        : liburResponse.data?.data || [];


                setTimelineData(
                    timeline
                );

                setHariLibur(
                    libur
                );

            } catch (err) {

                console.error(
                    "Gagal mengambil timeline:",
                    err
                );

                if (mounted) {

                    setError(
                        "Gagal mengambil data timeline."
                    );

                }

            } finally {

                if (mounted) {

                    setLoading(false);

                }

            }

        };


        loadData();


        return () => {

            mounted = false;

        };

    }, []);


    // =================================================
    // JUMLAH HARI
    // =================================================

    const jumlahHari =
        new Date(
            tahun,
            bulan + 1,
            0
        ).getDate();


    // =================================================
    // HARI PERTAMA
    // =================================================

    const hariPertama =
        new Date(
            tahun,
            bulan,
            1
        ).getDay();


    // =================================================
    // KALENDER
    // =================================================

    const kalender =
        useMemo(() => {

            const result = [];

            for (
                let i = 0;
                i < hariPertama;
                i++
            ) {

                result.push(null);

            }


            for (
                let tanggal = 1;
                tanggal <= jumlahHari;
                tanggal++
            ) {

                result.push(
                    tanggal
                );

            }

            return result;

        }, [
            tahun,
            bulan,
            jumlahHari,
            hariPertama
        ]);


    // =================================================
    // CARI HARI LIBUR
    // =================================================

    const getLibur = (key) => {

        return hariLibur.find(
            item => {

                const tanggal =
                    item?.tanggal ||
                    item?.date;

                if (!tanggal) {
                    return false;
                }

                return String(
                    tanggal
                ).substring(0, 10) === key;

            }
        );

    };


    // =================================================
    // CARI TIMELINE
    // =================================================

    const getTimeline = (key) => {

        return timelineData.filter(
            item => {

                const tanggal =
                    getTanggalItem(item);

                if (!tanggal) {
                    return false;
                }

                return String(
                    tanggal
                ).substring(0, 10) === key;

            }
        );

    };


    // =================================================
    // DATA ABSENSI
    // =================================================

    const getAttendance = (key) => {

        const data =
            getTimeline(key);


        let masuk = null;
        let pulang = null;

        const izinList = [];


        data.forEach(item => {

            // -----------------------------------------
            // MASUK
            // -----------------------------------------

            if (
                isAbsenMasuk(item) &&
                !masuk
            ) {

                masuk = item;

            }


            // -----------------------------------------
            // PULANG
            // -----------------------------------------

            if (
                isAbsenPulang(item) &&
                !pulang
            ) {

                pulang = item;

            }


            // -----------------------------------------
            // IZIN
            // -----------------------------------------

            if (
                isIzin(item)
            ) {

                izinList.push(
                    item
                );

            }

        });


        // =================================================
        // FALLBACK ABSEN MASUK
        // =================================================

        if (!masuk) {

            masuk =
                data.find(
                    item =>
                        item?.jam_masuk ||
                        item?.waktu_masuk
                ) || null;

        }


        // =================================================
        // FALLBACK ABSEN PULANG
        // =================================================

        if (!pulang) {

            pulang =
                data.find(
                    item =>
                        item?.jam_pulang ||
                        item?.waktu_pulang
                ) || null;

        }


        // =================================================
        // IZIN TERBARU
        // =================================================

        const izin =
            izinList.length > 0
                ? izinList[
                    izinList.length - 1
                ]
                : null;


        // =================================================
        // IZIN APPROVED
        // =================================================

        const izinDisetujui =
            izinList.find(
                item =>
                    getStatusIzin(item) ===
                    "approved"
            ) || null;


        // =================================================
        // IZIN REJECTED
        // =================================================

        const izinDitolak =
            izinList.find(
                item =>
                    getStatusIzin(item) ===
                    "rejected"
            ) || null;


        // =================================================
        // IZIN PENDING
        // =================================================

        const izinMenunggu =
            izinList.find(
                item =>
                    getStatusIzin(item) ===
                    "pending"
            ) || null;


        return {
            masuk,
            pulang,
            izin,
            izinList,
            izinDisetujui,
            izinDitolak,
            izinMenunggu
        };

    };


    // =================================================
    // SEMESTER
    // =================================================

    const getSemester = (key) => {

        return semester.find(
            item =>
                key >= item.mulai &&
                key <= item.selesai
        );

    };


    // =================================================
    // CEK SUDAH LEWAT JAM PULANG
    // =================================================

    const sudahLewatJamPulang = (date) => {

        const today =
            new Date();

        const key =
            formatKey(date);

        const todayKey =
            formatKey(today);


        // Hari lampau
        if (key < todayKey) {

            return true;

        }


        // Hari masa depan
        if (key > todayKey) {

            return false;

        }


        // Hari ini
        const sekarangMenit =
            today.getHours() * 60 +
            today.getMinutes();

        const [
            jam,
            menit
        ] =
            JAM_PULANG_SEKOLAH
                .split(":")
                .map(Number);


        const jamPulangMenit =
            jam * 60 + menit;


        return (
            sekarangMenit >=
            jamPulangMenit
        );

    };


    // =================================================
    // STATUS TANGGAL
    // =================================================

    const getStatusTanggal = (date) => {

        const key =
            formatKey(date);

        const day =
            date.getDay();

        const libur =
            getLibur(key);

        const semesterAktif =
            getSemester(key);

        const attendance =
            getAttendance(key);


        // ---------------------------------------------
        // MINGGU
        // ---------------------------------------------

        if (day === 0) {

            return {
                type: "weekend",
                label: "Minggu"
            };

        }


        // ---------------------------------------------
        // SABTU
        // ---------------------------------------------

        if (day === 6) {

            return {
                type: "weekend",
                label: "Sabtu"
            };

        }


        // ---------------------------------------------
        // LIBUR
        // ---------------------------------------------

        if (libur) {

            return {
                type: "holiday",
                label:
                    libur.nama_libur ||
                    libur.nama ||
                    "Hari Libur"
            };

        }


        // ---------------------------------------------
        // LUAR SEMESTER
        // ---------------------------------------------

        if (!semesterAktif) {

            return {
                type: "outside",
                label: "Di luar semester"
            };

        }


        // =================================================
        // PRIORITAS 1: SUDAH MASUK
        // =================================================

        /*
        |--------------------------------------------------------------------------
        | Kalau sudah masuk, STATUS SELALU HADIR.
        |
        | Contoh:
        |
        | 07:13  -> Absen masuk
        | 08:00  -> Izin sakit
        |
        | Kalender tetap HADIR.
        |--------------------------------------------------------------------------
        */

        if (attendance.masuk) {

            return {
                type: "hadir",
                label: "Hadir"
            };

        }


        // =================================================
        // PRIORITAS 2: IZIN DISETUJUI
        // =================================================

        if (attendance.izinDisetujui) {

            return {
                type: "izin",
                label: "Izin"
            };

        }


        // =================================================
        // PRIORITAS 3: IZIN PENDING
        // =================================================

        if (attendance.izinMenunggu) {

            return {
                type: "izin-pending",
                label: "Menunggu"
            };

        }


        // =================================================
        // PRIORITAS 4: IZIN DITOLAK
        // =================================================

        if (attendance.izinDitolak) {

            /*
            | Kalau pengajuan ditolak dan tidak ada absen,
            | baru menjadi Alpha setelah jam pulang.
            */

            if (
                sudahLewatJamPulang(date)
            ) {

                return {
                    type: "alpha",
                    label: "Alpha"
                };

            }


            return {
                type: "upcoming",
                label: "Belum Hadir"
            };

        }


        // =================================================
        // TIDAK ADA DATA
        // =================================================

        /*
        |--------------------------------------------------------------------------
        | JANGAN LANGSUNG ALPHA.
        |
        | Sebelum jam pulang:
        | "Belum Absen"
        |
        | Setelah jam pulang:
        | "Alpha"
        |--------------------------------------------------------------------------
        */

        if (
            sudahLewatJamPulang(date)
        ) {

            return {
                type: "alpha",
                label: "Alpha"
            };

        }


        return {
            type: "upcoming",
            label: "Belum Absen"
        };

    };


    // =================================================
    // REKAP SEMESTER
    // =================================================

    const semesterDipilih =
        tanggalDipilih
            ? getSemester(
                formatKey(
                    tanggalDipilih
                )
            )
            : null;


    // =================================================
    // HITUNG REKAP
    // =================================================

    const rekapSemester =
        useMemo(() => {

            if (!semesterDipilih) {

                return {
                    hadir: 0,
                    alpha: 0,
                    izin: 0,
                    total: 0
                };

            }


            let hadir = 0;
            let alpha = 0;
            let izin = 0;
            let total = 0;


            const mulai =
                new Date(
                    `${semesterDipilih.mulai}T00:00:00`
                );

            const selesai =
                new Date(
                    `${semesterDipilih.selesai}T00:00:00`
                );


            const hari =
                new Date(
                    mulai
                );


            while (
                hari <= selesai
            ) {

                const day =
                    hari.getDay();


                // Hanya Senin-Jumat
                if (
                    day !== 0 &&
                    day !== 6
                ) {

                    const key =
                        formatKey(
                            hari
                        );

                    const libur =
                        getLibur(key);


                    if (!libur) {

                        /*
                        |--------------------------------------------------------------------------
                        | Hari masa depan tidak dihitung.
                        |--------------------------------------------------------------------------
                        */

                        const today =
                            new Date();

                        const todayKey =
                            formatKey(
                                today
                            );


                        if (
                            key <= todayKey
                        ) {

                            /*
                            |--------------------------------------------------------------------------
                            | Untuk hari ini:
                            | Alpha baru dihitung setelah jam pulang.
                            |--------------------------------------------------------------------------
                            */

                            const status =
                                getStatusTanggal(
                                    hari
                                );


                            if (
                                status.type ===
                                "hadir"
                            ) {

                                hadir++;
                                total++;

                            } else if (
                                status.type ===
                                "izin"
                            ) {

                                izin++;
                                total++;

                            } else if (
                                status.type ===
                                "alpha"
                            ) {

                                /*
                                | Jangan hitung Alpha hari ini
                                | sebelum jam pulang.
                                */

                                if (
                                    sudahLewatJamPulang(
                                        hari
                                    )
                                ) {

                                    alpha++;
                                    total++;

                                }

                            }

                        }

                    }

                }


                hari.setDate(
                    hari.getDate() + 1
                );

            }


            return {
                hadir,
                alpha,
                izin,
                total
            };

        }, [
            timelineData,
            hariLibur,
            tanggalDipilih
        ]);


    // =================================================
    // NAVIGASI BULAN
    // =================================================

    const bulanSebelumnya = () => {

        if (bulan === 0) {

            setBulan(11);
            setTahun(
                tahun - 1
            );

        } else {

            setBulan(
                bulan - 1
            );

        }

        setTanggalDipilih(null);

    };


    const bulanBerikutnya = () => {

        if (bulan === 11) {

            setBulan(0);
            setTahun(
                tahun + 1
            );

        } else {

            setBulan(
                bulan + 1
            );

        }

        setTanggalDipilih(null);

    };


    // =================================================
    // HARI INI
    // =================================================

    const kembaliHariIni = () => {

        const today =
            new Date();

        setBulan(
            today.getMonth()
        );

        setTahun(
            today.getFullYear()
        );

        setTanggalDipilih(
            today
        );

    };


    // =================================================
    // DETAIL
    // =================================================

    const detailTanggal =
        tanggalDipilih
            ? getAttendance(
                formatKey(
                    tanggalDipilih
                )
            )
            : {
                masuk: null,
                pulang: null,
                izin: null,
                izinList: [],
                izinDisetujui: null,
                izinDitolak: null,
                izinMenunggu: null
            };


    const statusDipilih =
        tanggalDipilih
            ? getStatusTanggal(
                tanggalDipilih
            )
            : null;


    // =================================================
    // LOADING
    // =================================================

    if (loading) {

        return (

            <div className="timeline-page">

                <div className="timeline-loading">

                    Memuat timeline...

                </div>

            </div>

        );

    }


    // =================================================
    // RENDER
    // =================================================

    return (

        <div className="timeline-page">


            {/* =================================================
                HEADER
            ================================================= */}

            <div className="timeline-header">

                <div>

                    <h1>
                        Timeline
                    </h1>

                    <p>
                        Riwayat kehadiran dan aktivitas
                        absensi Anda.
                    </p>

                </div>


                <button
                    type="button"
                    className="timeline-today-button"
                    onClick={
                        kembaliHariIni
                    }
                >

                    <FaCalendarAlt />

                    Hari Ini

                </button>

            </div>


            {/* =================================================
                ERROR
            ================================================= */}

            {error && (

                <div className="timeline-error">

                    {error}

                </div>

            )}


            {/* =================================================
                REKAP SEMESTER
            ================================================= */}

            {semesterDipilih && (

                <div className="timeline-summary">

                    <div className="timeline-summary-header">

                        <div>

                            <span>
                                Rekap Semester
                            </span>

                            <strong>
                                {semesterDipilih.nama}
                            </strong>

                        </div>

                    </div>


                    <div className="timeline-summary-grid">


                        {/* HADIR */}

                        <div className="timeline-summary-item hadir">

                            <div className="timeline-summary-icon">

                                <FaCheckCircle />

                            </div>

                            <div>

                                <span>
                                    Hadir
                                </span>

                                <strong>
                                    {rekapSemester.hadir}
                                </strong>

                                <small>
                                    hari
                                </small>

                            </div>

                        </div>


                        {/* ALPHA */}

                        <div className="timeline-summary-item alpha">

                            <div className="timeline-summary-icon">

                                <FaExclamationCircle />

                            </div>

                            <div>

                                <span>
                                    Alpha
                                </span>

                                <strong>
                                    {rekapSemester.alpha}
                                </strong>

                                <small>
                                    hari
                                </small>

                            </div>

                        </div>


                        {/* IZIN */}

                        <div className="timeline-summary-item izin">

                            <div className="timeline-summary-icon">

                                <FaFileAlt />

                            </div>

                            <div>

                                <span>
                                    Izin
                                </span>

                                <strong>
                                    {rekapSemester.izin}
                                </strong>

                                <small>
                                    hari
                                </small>

                            </div>

                        </div>


                        {/* TOTAL */}

                        <div className="timeline-summary-item total">

                            <div className="timeline-summary-icon">

                                <FaCalendarAlt />

                            </div>

                            <div>

                                <span>
                                    Hari Sekolah
                                </span>

                                <strong>
                                    {rekapSemester.total}
                                </strong>

                                <small>
                                    hari
                                </small>

                            </div>

                        </div>

                    </div>

                </div>

            )}


            {/* =================================================
                KALENDER
            ================================================= */}

            {/* =================================================
                KALENDER
            ================================================= */}

            <div className="timeline-calendar-card">

                {/* HEADER */}
                <div className="timeline-calendar-header">

                    <button
                        type="button"
                        onClick={bulanSebelumnya}
                        aria-label="Bulan sebelumnya"
                    >
                        <FaChevronLeft />
                    </button>

                    <h2>
                        {namaBulan[bulan]} {tahun}
                    </h2>

                    <button
                        type="button"
                        onClick={bulanBerikutnya}
                        aria-label="Bulan berikutnya"
                    >
                        <FaChevronRight />
                    </button>

                </div>


                {/* LEGEND */}
                <div className="timeline-legend">

                    <span>
                        <i className="hadir"></i>
                        Hadir
                    </span>

                    <span>
                        <i className="izin"></i>
                        Izin
                    </span>

                    <span>
                        <i className="alpha"></i>
                        Alpha
                    </span>

                    <span>
                        <i className="holiday"></i>
                        Libur
                    </span>

                    <span>
                        <i className="upcoming"></i>
                        Belum Absen
                    </span>

                </div>


                {/* NAMA HARI */}
                <div className="timeline-week">

                    {namaHari.map((hari, index) => (

                        <div
                            key={hari}
                            className={index === 0 ? "sunday" : ""}
                        >
                            {hari}
                        </div>

                    ))}

                </div>


                {/* GRID KALENDER */}
                <div className="timeline-calendar-grid">

                    {kalender.map((tanggal, index) => {

                        {/* CELL KOSONG */}
                        if (!tanggal) {

                            return (
                                <div
                                    key={`empty-${index}`}
                                    className="timeline-day empty"
                                    aria-hidden="true"
                                />
                            );

                        }


                        const date = new Date(
                            tahun,
                            bulan,
                            tanggal
                        );

                        const key = formatKey(date);

                        const status = getStatusTanggal(date);

                        const attendance = getAttendance(key);

                        const today =
                            formatKey(sekarang) === key;

                        const selected =
                            tanggalDipilih &&
                            formatKey(tanggalDipilih) === key;


                        return (

                            <button
                                type="button"
                                key={key}
                                className={[
                                    "timeline-day",
                                    status.type,
                                    today ? "today" : "",
                                    selected ? "selected" : ""
                                ]
                                    .filter(Boolean)
                                    .join(" ")
                                }
                                onClick={() =>
                                    setTanggalDipilih(date)
                                }
                            >

                                {/* NOMOR TANGGAL */}
                                <span className="timeline-day-number">
                                    {tanggal}
                                </span>


                                {/* STATUS */}
                                <span className="timeline-day-status">
                                    {status.label}
                                </span>


                                {/* JAM ABSEN MASUK */}
                                {attendance.masuk && (

                                    <span className="timeline-day-time">

                                        {formatJam(
                                            attendance.masuk.jam_masuk ||
                                            attendance.masuk.waktu_masuk ||
                                            attendance.masuk.waktu ||
                                            attendance.masuk.created_at
                                        )}

                                    </span>

                                )}

                            </button>

                        );

                    })}

                </div>

            </div>

            {/* =================================================
                DETAIL TIMELINE
            ================================================= */}

            {tanggalDipilih && (

                <div className="timeline-detail-card">


                    {/* HEADER */}

                    <div className="timeline-detail-header">

                        <div>

                            <span>
                                Timeline tanggal
                            </span>

                            <h2>
                                {formatTanggal(
                                    tanggalDipilih
                                )}
                            </h2>

                        </div>


                        <div
                            className={`
                                timeline-status-badge
                                ${statusDipilih.type}
                            `}
                        >

                            {statusDipilih.type ===
                                "hadir" && (
                                <FaCheckCircle />
                            )}

                            {(
                                statusDipilih.type ===
                                    "izin" ||
                                statusDipilih.type ===
                                    "izin-pending"
                            ) && (
                                <FaFileAlt />
                            )}

                            {statusDipilih.type ===
                                "alpha" && (
                                <FaExclamationCircle />
                            )}

                            {(
                                statusDipilih.type ===
                                    "holiday" ||
                                statusDipilih.type ===
                                    "weekend"
                            ) && (
                                <FaBan />
                            )}

                            {statusDipilih.type ===
                                "upcoming" && (
                                <FaClock />
                            )}

                            {statusDipilih.type ===
                                "outside" && (
                                <FaInfoCircle />
                            )}

                            {statusDipilih.label}

                        </div>

                    </div>


                    {/* =================================================
                        TIMELINE ITEMS
                    ================================================= */}

                    <div className="attendance-timeline">


                        {/* =================================================
                            IZIN
                        ================================================= */}

                        {detailTanggal.izinList?.map(
                            (
                                izin,
                                index
                            ) => {

                                const status =
                                    getStatusIzin(
                                        izin
                                    );


                                const jenisIzin =
                                    izin.jenis_izin ||
                                    izin.jenis ||
                                    izin.tipe_izin ||
                                    "Izin / Sakit";


                                const alasan =
                                    izin.alasan ||
                                    izin.keterangan_izin ||
                                    izin.keperluan ||
                                    izin.keterangan ||
                                    "Tidak ada keterangan";


                                const waktuPengajuan =
                                    izin.created_at ||
                                    izin.waktu_pengajuan ||
                                    izin.diajukan_pada ||
                                    izin.tanggal_pengajuan;


                                const waktuDiproses =
                                    izin.approved_at ||
                                    izin.rejected_at ||
                                    izin.updated_at ||
                                    izin.waktu_diproses ||
                                    izin.diproses_pada ||
                                    izin.disetujui_pada ||
                                    izin.diterima_pada;


                                const keteranganGuru =
                                    izin.keterangan_guru ||
                                    izin.catatan_guru ||
                                    izin.catatan ||
                                    izin.alasan_penolakan ||
                                    izin.keterangan_admin ||
                                    null;


                                return (

                                    <div
                                        className={`
                                            timeline-item
                                            izin
                                            izin-${status}
                                        `}
                                        key={
                                            izin.id ||
                                            `izin-${index}`
                                        }
                                    >

                                        <div className="timeline-icon">

                                            {status ===
                                                "approved" && (
                                                <FaCheckCircle />
                                            )}

                                            {status ===
                                                "rejected" && (
                                                <FaTimesCircle />
                                            )}

                                            {status ===
                                                "pending" && (
                                                <FaHourglassHalf />
                                            )}

                                            {status ===
                                                "unknown" && (
                                                <FaFileAlt />
                                            )}

                                        </div>


                                        <div className="timeline-content">

                                            <strong>

                                                {jenisIzin}

                                                {" - "}

                                                {status ===
                                                    "approved"
                                                    ? "Diterima"
                                                    : status ===
                                                        "rejected"
                                                        ? "Ditolak"
                                                        : status ===
                                                            "pending"
                                                            ? "Menunggu Persetujuan"
                                                            : "Pengajuan"}

                                            </strong>


                                            {/* ALASAN */}

                                            <span>

                                                <b>
                                                    Alasan:
                                                </b>{" "}

                                                {alasan}

                                            </span>


                                            {/* WAKTU PENGAJUAN */}

                                            {waktuPengajuan && (

                                                <small>

                                                    <FaClock />

                                                    Diajukan:{" "}

                                                    {formatTanggalJam(
                                                        waktuPengajuan
                                                    )}

                                                </small>

                                            )}


                                            {/* STATUS */}

                                            {status ===
                                                "approved" && (

                                                <small className="timeline-success-text">

                                                    <FaCheckCircle />

                                                    Diterima oleh guru

                                                </small>

                                            )}


                                            {status ===
                                                "rejected" && (

                                                <small className="timeline-danger-text">

                                                    <FaTimesCircle />

                                                    Ditolak oleh guru

                                                </small>

                                            )}


                                            {status ===
                                                "pending" && (

                                                <small>

                                                    <FaHourglassHalf />

                                                    Belum diproses oleh guru

                                                </small>

                                            )}


                                            {/* WAKTU DIPROSES */}

                                            {(
                                                status ===
                                                    "approved" ||
                                                status ===
                                                    "rejected"
                                            ) &&
                                                waktuDiproses && (

                                                <small>

                                                    <FaClock />

                                                    Diproses:{" "}

                                                    {formatTanggalJam(
                                                        waktuDiproses
                                                    )}

                                                </small>

                                            )}


                                            {/* KETERANGAN GURU */}

                                            {keteranganGuru && (

                                                <span>

                                                    <b>
                                                        Keterangan guru:
                                                    </b>{" "}

                                                    {keteranganGuru}

                                                </span>

                                            )}

                                        </div>

                                    </div>

                                );

                            }
                        )}


                        {/* =================================================
                            ABSEN MASUK
                        ================================================= */}

                        {detailTanggal.masuk && (

                            <div className="timeline-item masuk">

                                <div className="timeline-icon">

                                    <FaSignInAlt />

                                </div>


                                <div className="timeline-content">

                                    <strong>
                                        Absen Masuk
                                    </strong>


                                    <span>
                                        Berhasil melakukan
                                        absen masuk.
                                    </span>


                                    <small>

                                        <FaClock />

                                        {formatJam(
                                            detailTanggal.masuk.jam_masuk ||
                                            detailTanggal.masuk.waktu_masuk ||
                                            detailTanggal.masuk.waktu ||
                                            detailTanggal.masuk.created_at
                                        )}

                                    </small>

                                </div>

                            </div>

                        )}


                        {/* =================================================
                            ABSEN PULANG
                        ================================================= */}

                        {detailTanggal.pulang ? (

                            <div className="timeline-item pulang">

                                <div className="timeline-icon">

                                    <FaSignOutAlt />

                                </div>


                                <div className="timeline-content">

                                    <strong>
                                        Absen Pulang
                                    </strong>


                                    <span>
                                        Berhasil melakukan
                                        absen pulang.
                                    </span>


                                    <small>

                                        <FaClock />

                                        {formatJam(
                                            detailTanggal.pulang.jam_pulang ||
                                            detailTanggal.pulang.waktu_pulang ||
                                            detailTanggal.pulang.waktu ||
                                            detailTanggal.pulang.created_at
                                        )}

                                    </small>


                                    <span className="timeline-complete">

                                        <FaCheckCircle />

                                        Sudah melakukan absen pulang.

                                    </span>

                                </div>

                            </div>

                        ) : (

                            /*
                            |--------------------------------------------------------------------------
                            | TIDAK ADA PULANG
                            |--------------------------------------------------------------------------
                            */

                            detailTanggal.masuk && (

                                <div className="timeline-item pending">

                                    <div className="timeline-icon">

                                        <FaClock />

                                    </div>


                                    <div className="timeline-content">

                                        <strong>
                                            Belum Absen Pulang
                                        </strong>


                                        <span>
                                            Anda sudah melakukan
                                            absen masuk tetapi
                                            belum melakukan
                                            absen pulang.
                                        </span>


                                        <small>

                                            <FaClock />

                                            Status pulang:
                                            {" "}
                                            Belum

                                        </small>

                                    </div>

                                </div>

                            )

                        )}


                        {/* =================================================
                            IZIN DITERIMA + TIDAK MASUK
                        ================================================= */}

                        {!detailTanggal.masuk &&
                            detailTanggal.izinDisetujui && (

                            <div className="timeline-item izin">

                                <div className="timeline-icon">

                                    <FaCheckCircle />

                                </div>


                                <div className="timeline-content">

                                    <strong>
                                        Tidak Perlu Absen
                                    </strong>


                                    <span>
                                        Izin/sakit telah
                                        diterima oleh guru.
                                        Hari ini dihitung
                                        sebagai izin.
                                    </span>


                                    <small>

                                        <FaCheckCircle />

                                        Status:
                                        {" "}
                                        Izin diterima

                                    </small>


                                    <span>

                                        <b>
                                            Status pulang:
                                        </b>{" "}

                                        Tidak ada absen pulang
                                        karena tidak melakukan
                                        absen masuk.

                                    </span>

                                </div>

                            </div>

                        )}


                        {/* =================================================
                            IZIN PENDING
                        ================================================= */}

                        {!detailTanggal.masuk &&
                            detailTanggal.izinMenunggu && (

                            <div className="timeline-item pending">

                                <div className="timeline-icon">

                                    <FaHourglassHalf />

                                </div>


                                <div className="timeline-content">

                                    <strong>
                                        Menunggu Persetujuan Izin
                                    </strong>


                                    <span>
                                        Pengajuan izin/sakit
                                        masih menunggu
                                        pemeriksaan guru.
                                    </span>


                                    <small>

                                        <FaHourglassHalf />

                                        Status:
                                        {" "}
                                        Menunggu

                                    </small>


                                    <span>

                                        <b>
                                            Status pulang:
                                        </b>{" "}

                                        Belum ada absen pulang.

                                    </span>

                                </div>

                            </div>

                        )}


                        {/* =================================================
                            IZIN DITOLAK
                        ================================================= */}

                        {!detailTanggal.masuk &&
                            detailTanggal.izinDitolak && (

                            <div className="timeline-item alpha">

                                <div className="timeline-icon">

                                    <FaTimesCircle />

                                </div>


                                <div className="timeline-content">

                                    <strong>
                                        Izin Ditolak
                                    </strong>


                                    <span>
                                        Pengajuan izin/sakit
                                        ditolak oleh guru.
                                    </span>


                                    <small>

                                        <FaTimesCircle />

                                        Status:
                                        {" "}
                                        Ditolak

                                    </small>


                                    <span>

                                        <b>
                                            Status kehadiran:
                                        </b>{" "}

                                        Alpha setelah
                                        jam pulang sekolah.

                                    </span>


                                    <span>

                                        <b>
                                            Status pulang:
                                        </b>{" "}

                                        Tidak ada absen pulang.

                                    </span>

                                </div>

                            </div>

                        )}


                        {/* =================================================
                            ALPHA
                        ================================================= */}

                        {statusDipilih.type ===
                            "alpha" &&
                            !detailTanggal.masuk &&
                            !detailTanggal.izinDisetujui &&
                            !detailTanggal.izinMenunggu &&
                            !detailTanggal.izinDitolak && (

                            <div className="timeline-item alpha">

                                <div className="timeline-icon">

                                    <FaExclamationCircle />

                                </div>


                                <div className="timeline-content">

                                    <strong>
                                        Alpha
                                    </strong>


                                    <span>
                                        Sampai melewati
                                        jam pulang sekolah,
                                        tidak ditemukan
                                        absen masuk maupun
                                        izin yang diterima.
                                    </span>


                                    <small>

                                        <FaExclamationCircle />

                                        Jam pemeriksaan:
                                        {" "}
                                        {JAM_PULANG_SEKOLAH}
                                        {" "}
                                        WIB

                                    </small>


                                    <span>

                                        <b>
                                            Status pulang:
                                        </b>{" "}

                                        Tidak ada absen pulang.

                                    </span>

                                </div>

                            </div>

                        )}


                        {/* =================================================
                            BELUM ABSEN
                        ================================================= */}

                        {statusDipilih.type ===
                            "upcoming" &&
                            !detailTanggal.masuk &&
                            !detailTanggal.izinList?.length && (

                            <div className="timeline-item pending">

                                <div className="timeline-icon">

                                    <FaClock />

                                </div>


                                <div className="timeline-content">

                                    <strong>
                                        Belum Absen
                                    </strong>


                                    <span>
                                        Hari sekolah masih
                                        berlangsung atau
                                        belum melewati jam
                                        pulang sekolah.
                                    </span>


                                    <small>

                                        <FaClock />

                                        Alpha akan diperiksa
                                        setelah pukul
                                        {" "}
                                        {JAM_PULANG_SEKOLAH}
                                        {" "}
                                        WIB.

                                    </small>

                                </div>

                            </div>

                        )}


                        {/* =================================================
                            HARI LIBUR
                        ================================================= */}

                        {statusDipilih.type ===
                            "holiday" && (

                            <div className="timeline-item holiday">

                                <div className="timeline-icon">

                                    <FaBan />

                                </div>


                                <div className="timeline-content">

                                    <strong>
                                        Hari Libur
                                    </strong>


                                    <span>
                                        {statusDipilih.label}
                                    </span>

                                </div>

                            </div>

                        )}


                        {/* =================================================
                            WEEKEND
                        ================================================= */}

                        {statusDipilih.type ===
                            "weekend" && (

                            <div className="timeline-item weekend">

                                <div className="timeline-icon">

                                    <FaBan />

                                </div>


                                <div className="timeline-content">

                                    <strong>
                                        Hari Tidak Masuk
                                    </strong>


                                    <span>
                                        {statusDipilih.label}
                                    </span>

                                </div>

                            </div>

                        )}


                        {/* =================================================
                            OUTSIDE SEMESTER
                        ================================================= */}

                        {statusDipilih.type ===
                            "outside" && (

                            <div className="timeline-item weekend">

                                <div className="timeline-icon">

                                    <FaInfoCircle />

                                </div>


                                <div className="timeline-content">

                                    <strong>
                                        Di luar semester
                                    </strong>


                                    <span>
                                        Tanggal ini berada
                                        di luar periode
                                        semester aktif.
                                    </span>

                                </div>

                            </div>

                        )}

                    </div>

                </div>

            )}

        </div>

    );

}


export default Timeline;