import { useEffect, useMemo, useState } from "react";

import api from "../../services/api";

import {
    FaChevronLeft,
    FaChevronRight,
    FaCalendarAlt
} from "react-icons/fa";

import "../../css/guru/kalender.css";


// =====================================================
// CACHE
// =====================================================

const CACHE_KEY = "kalender_hari_libur_cache";


// =====================================================
// PERIODE SEMESTER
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
// Minggu → Sabtu
//
// Sesuai JavaScript getDay()
// 0 = Minggu
// 1 = Senin
// 2 = Selasa
// 3 = Rabu
// 4 = Kamis
// 5 = Jumat
// 6 = Sabtu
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
// AMBIL CACHE
// =====================================================

function getCachedHariLibur() {

    try {

        const cached =
            sessionStorage.getItem(CACHE_KEY);

        if (!cached) {
            return null;
        }

        const data = JSON.parse(cached);

        if (!Array.isArray(data)) {
            return null;
        }

        return data;

    } catch (error) {

        console.error(
            "Gagal membaca cache kalender:",
            error
        );

        return null;
    }
}


// =====================================================
// SIMPAN CACHE
// =====================================================

function saveCachedHariLibur(data) {

    try {

        sessionStorage.setItem(
            CACHE_KEY,
            JSON.stringify(data)
        );

    } catch (error) {

        console.error(
            "Gagal menyimpan cache kalender:",
            error
        );

    }
}


// =====================================================
// FORMAT TANGGAL
// =====================================================

function formatTanggal(date) {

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
// FORMAT BULAN
// =====================================================

function formatBulan(date) {

    return date.toLocaleDateString(
        "id-ID",
        {
            month: "long"
        }
    );

}


// =====================================================
// FORMAT KEY YYYY-MM-DD
// =====================================================

function formatKey(date) {

    return `${date.getFullYear()}-${String(
        date.getMonth() + 1
    ).padStart(2, "0")}-${String(
        date.getDate()
    ).padStart(2, "0")}`;

}


// =====================================================
// KOMPONEN
// =====================================================

function Kalender() {


    // =================================================
    // TANGGAL SEKARANG
    // =================================================

    const sekarang = new Date();


    // =================================================
    // CACHE AWAL
    // =================================================

    const cachedHariLibur =
        getCachedHariLibur();


    // =================================================
    // STATE HARI LIBUR
    //
    // Kalau cache ada:
    // langsung tampilkan cache.
    //
    // Kalau belum ada:
    // array kosong terlebih dahulu.
    // =================================================

    const [hariLibur, setHariLibur] =
        useState(
            cachedHariLibur || []
        );


    // =================================================
    // STATE LOADING
    //
    // Hanya loading jika cache belum tersedia.
    // =================================================

    const [loading, setLoading] =
        useState(
            !cachedHariLibur
        );


    // =================================================
    // STATE BULAN
    // =================================================

    const [bulan, setBulan] =
        useState(
            sekarang.getMonth()
        );


    // =================================================
    // STATE TAHUN
    // =================================================

    const [tahun, setTahun] =
        useState(
            sekarang.getFullYear()
        );


    // =================================================
    // STATE TANGGAL DIPILIH
    // =================================================

    const [tanggalDipilih, setTanggalDipilih] =
        useState(
            new Date()
        );


    // =================================================
    // AMBIL DATA HARI LIBUR
    // =================================================

    useEffect(() => {

        let mounted = true;


        const getHariLibur = async () => {

            try {

                const response =
                    await api.get(
                        "/hari-libur"
                    );


                const data =
                    Array.isArray(
                        response.data
                    )
                        ? response.data
                        : response.data?.data || [];


                if (!mounted) {
                    return;
                }


                // =====================================
                // UPDATE STATE
                // =====================================

                setHariLibur(data);


                // =====================================
                // UPDATE CACHE
                // =====================================

                saveCachedHariLibur(data);


            } catch (error) {

                console.error(
                    "Gagal mengambil hari libur:",
                    error
                );


                // =====================================
                // JIKA BELUM ADA CACHE
                // MAKA SELESAIKAN LOADING
                // =====================================

                if (
                    mounted &&
                    !cachedHariLibur
                ) {

                    setHariLibur([]);

                }


            } finally {

                if (
                    mounted &&
                    !cachedHariLibur
                ) {

                    setLoading(false);

                }

            }

        };


        getHariLibur();


        return () => {

            mounted = false;

        };

    }, []);


    // =================================================
    // JUMLAH HARI DALAM BULAN
    // =================================================

    const jumlahHari =
        new Date(
            tahun,
            bulan + 1,
            0
        ).getDate();


    // =================================================
    // HARI PERTAMA BULAN
    //
    // 0 = Minggu
    // 1 = Senin
    // ...
    // 6 = Sabtu
    // =================================================

    const hariPertama =
        new Date(
            tahun,
            bulan,
            1
        ).getDay();


    // =================================================
    // DATA KALENDER
    // =================================================

    const kalender =
        useMemo(() => {

            const data = [];


            // =========================================
            // CELL KOSONG SEBELUM TANGGAL 1
            // =========================================

            for (
                let i = 0;
                i < hariPertama;
                i++
            ) {

                data.push(null);

            }


            // =========================================
            // TANGGAL
            // =========================================

            for (
                let tanggal = 1;
                tanggal <= jumlahHari;
                tanggal++
            ) {

                data.push(tanggal);

            }


            return data;

        }, [
            tahun,
            bulan,
            jumlahHari,
            hariPertama
        ]);


    // =================================================
    // NAVIGASI BULAN SEBELUMNYA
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


    // =================================================
    // NAVIGASI BULAN BERIKUTNYA
    // =================================================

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
    // KEMBALI KE HARI INI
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
    // CEK HARI LIBUR
    // =================================================

    const getLibur = (key) => {

        return hariLibur.find(
            (item) => {

                if (!item.tanggal) {
                    return false;
                }


                return (
                    String(
                        item.tanggal
                    ).substring(0, 10) ===
                    key
                );

            }
        );

    };


    // =================================================
    // CEK SEMESTER
    // =================================================

    const getSemester = (key) => {

        return semester.find(
            (item) =>
                key >= item.mulai &&
                key <= item.selesai
        );

    };


    // =================================================
    // CEK EVENT
    // =================================================

    const getEvent = (key) => {

        const events = [];


        // =============================================
        // HARI LIBUR
        // =============================================

        const libur =
            getLibur(key);


        if (libur) {

            events.push({

                type: "libur",

                nama:
                    libur.nama_libur ||
                    "Hari Libur",

                keterangan:
                    "Hari libur sekolah"

            });

        }


        // =============================================
        // SEMESTER
        // =============================================

        semester.forEach(
            (item) => {


                // -------------------------------------
                // AWAL SEMESTER
                // -------------------------------------

                if (
                    key ===
                    item.mulai
                ) {

                    events.push({

                        type: "awal",

                        nama:
                            `Awal ${item.nama}`,

                        keterangan:
                            "Awal periode semester"

                    });

                }


                // -------------------------------------
                // AKHIR SEMESTER
                // -------------------------------------

                if (
                    key ===
                    item.selesai
                ) {

                    events.push({

                        type: "akhir",

                        nama:
                            `Akhir ${item.nama}`,

                        keterangan:
                            "Akhir periode semester"

                    });

                }

            }
        );


        return events;

    };


    // =================================================
    // HITUNG LIBUR DALAM BULAN
    // =================================================

    const jumlahLiburBulan =
        kalender.filter(
            (tanggal) => {

                if (!tanggal) {
                    return false;
                }


                const date =
                    new Date(
                        tahun,
                        bulan,
                        tanggal
                    );


                const key =
                    formatKey(date);


                return Boolean(
                    getLibur(key)
                );

            }
        ).length;


    // =================================================
    // LOADING
    //
    // INI YANG MEMBUAT PERILAKU SAMA SEPERTI
    // HALAMAN HARI LIBUR.
    // =================================================

    if (loading) {

        return (

            <div className="kalender-page">

                <div className="calendar-loading">

                    Memuat kalender...

                </div>

            </div>

        );

    }


    // =================================================
    // RENDER
    // =================================================

    return (

        <div className="kalender-page">


            {/* =========================================
                HEADER
            ========================================= */}

            <div className="kalender-header">

                

                {/* =====================================
                    NAVIGASI
                ===================================== */}

                <div className="kalender-navigation">


                    <button
                        type="button"
                        onClick={
                            bulanSebelumnya
                        }
                        title="Bulan sebelumnya"
                    >

                        <FaChevronLeft />

                    </button>


                    <button
                        type="button"
                        className="btn-today"
                        onClick={
                            kembaliHariIni
                        }
                    >

                        <FaCalendarAlt />

                        <span>
                            Hari Ini
                        </span>

                    </button>


                    <button
                        type="button"
                        onClick={
                            bulanBerikutnya
                        }
                        title="Bulan berikutnya"
                    >

                        <FaChevronRight />

                    </button>


                </div>

            </div>


            {/* =========================================
                KALENDER
            ========================================= */}

            <div className="kalender-card">


                {/* =====================================
                    JUDUL BULAN
                ===================================== */}

                <div className="calendar-month-title">

                    <h2>

                        {namaBulan[bulan]}{" "}
                        {tahun}

                        {" • "}

                        {jumlahLiburBulan}

                        {" hari libur"}

                    </h2>


                    <div className="calendar-legend">


                        <span>

                            <i className="dot libur"></i>

                            Hari Libur

                        </span>


                        <span>

                            <i className="dot awal"></i>

                            Awal Semester

                        </span>


                        <span>

                            <i className="dot akhir"></i>

                            Akhir Semester

                        </span>


                    </div>

                </div>


                {/* =====================================
                    NAMA HARI
                ===================================== */}

                <div className="calendar-week">

                    {namaHari.map(
                        (hari, index) => (

                            <div
                                key={hari}
                                className={`
                                    calendar-week-day
                                    ${
                                        index === 0
                                            ? "sunday-header"
                                            : ""
                                    }
                                `}
                            >

                                {hari}

                            </div>

                        )
                    )}

                </div>


                {/* =====================================
                    GRID TANGGAL
                ===================================== */}

                <div className="calendar-grid">


                    {kalender.map(
                        (
                            tanggal,
                            index
                        ) => {


                            // =================================
                            // CELL KOSONG
                            // =================================

                            if (!tanggal) {

                                return (

                                    <div
                                        key={
                                            `empty-${index}`
                                        }
                                        className="calendar-day empty"
                                    />

                                );

                            }


                            // =================================
                            // TANGGAL
                            // =================================

                            const currentDate =
                                new Date(
                                    tahun,
                                    bulan,
                                    tanggal
                                );


                            const key =
                                formatKey(
                                    currentDate
                                );


                            // =================================
                            // EVENT
                            // =================================

                            const events =
                                getEvent(key);


                            // =================================
                            // SEMESTER
                            // =================================

                            const semesterAktif =
                                getSemester(key);


                            // =================================
                            // LIBUR
                            // =================================

                            const libur =
                                getLibur(key);


                            // =================================
                            // HARI INI
                            // =================================

                            const today =
                                new Date();


                            const isToday =
                                formatKey(today) ===
                                key;


                            // =================================
                            // SELECTED
                            // =================================

                            const isSelected =
                                tanggalDipilih &&
                                formatKey(
                                    tanggalDipilih
                                ) === key;


                            // =================================
                            // HARI
                            // =================================

                            const dayOfWeek =
                                currentDate.getDay();


                            const isSunday =
                                dayOfWeek === 0;


                            const isSaturday =
                                dayOfWeek === 6;


                            const isLibur =
                                Boolean(libur);


                            // =================================
                            // RENDER TANGGAL
                            // =================================

                            return (

                                <button
                                    key={key}
                                    type="button"
                                    className={`
                                        calendar-day

                                        ${
                                            isToday
                                                ? "today"
                                                : ""
                                        }

                                        ${
                                            isSelected
                                                ? "selected"
                                                : ""
                                        }

                                        ${
                                            isSunday
                                                ? "sunday"
                                                : ""
                                        }

                                        ${
                                            isSaturday
                                                ? "saturday"
                                                : ""
                                        }

                                        ${
                                            isLibur
                                                ? "holiday"
                                                : ""
                                        }
                                    `}
                                    onClick={() =>
                                        setTanggalDipilih(
                                            currentDate
                                        )
                                    }
                                >


                                    {/* =====================
                                        NOMOR
                                    ===================== */}

                                    <span className="day-number">

                                        {tanggal}

                                    </span>


                                    {/* =====================
                                        BULAN
                                    ===================== */}

                                    <span className="day-month">

                                        {formatBulan(
                                            currentDate
                                        )}

                                    </span>


                                    {/* =====================
                                        STATUS
                                    ===================== */}

                                    {isLibur ? (

                                        <span className="day-status holiday-status">

                                            Libur

                                        </span>

                                    ) : (

                                        <span className="day-status workday-status">

                                            Hari Masuk

                                        </span>

                                    )}


                                    {/* =====================
                                        EVENT DOT
                                    ===================== */}

                                    {events.length > 0 && (

                                        <div className="day-events">

                                            {events.map(
                                                (
                                                    event,
                                                    i
                                                ) => (

                                                    <span
                                                        key={i}
                                                        className={`
                                                            event-dot
                                                            ${event.type}
                                                        `}
                                                        title={
                                                            event.nama
                                                        }
                                                    />

                                                )
                                            )}

                                        </div>

                                    )}


                                    {/* =====================
                                        SEMESTER
                                    ===================== */}

                                    {semesterAktif && (

                                        <span className="semester-indicator">

                                            {
                                                semesterAktif.nama
                                            }

                                        </span>

                                    )}

                                </button>

                            );

                        }
                    )}

                </div>


                {/* =========================================
                    INFORMASI TANGGAL
                ========================================= */}

                <div className="calendar-information">


                    <div className="information-icon">

                        <FaCalendarAlt />

                    </div>


                    <div className="information-content">


                        {!tanggalDipilih ? (

                            <>

                                <strong>
                                    Pilih tanggal
                                </strong>


                                <p>
                                    Klik tanggal pada
                                    kalender untuk
                                    melihat informasi.
                                </p>

                            </>

                        ) : (

                            <>

                                <strong>

                                    {formatTanggal(
                                        tanggalDipilih
                                    )}

                                </strong>


                                {(() => {

                                    const key =
                                        formatKey(
                                            tanggalDipilih
                                        );


                                    const events =
                                        getEvent(key);


                                    const libur =
                                        getLibur(key);


                                    // =========================
                                    // LIBUR
                                    // =========================

                                    if (libur) {

                                        return (

                                            <p className="holiday-text">

                                                🔴{" "}

                                                {
                                                    libur.nama_libur ||
                                                    "Hari Libur"
                                                }

                                            </p>

                                        );

                                    }


                                    // =========================
                                    // AWAL SEMESTER
                                    // =========================

                                    if (
                                        events.some(
                                            (event) =>
                                                event.type ===
                                                "awal"
                                        )
                                    ) {

                                        return (

                                            <p className="semester-text">

                                                🟣 Awal semester

                                            </p>

                                        );

                                    }


                                    // =========================
                                    // AKHIR SEMESTER
                                    // =========================

                                    if (
                                        events.some(
                                            (event) =>
                                                event.type ===
                                                "akhir"
                                        )
                                    ) {

                                        return (

                                            <p className="semester-text">

                                                🟠 Akhir semester

                                            </p>

                                        );

                                    }


                                    // =========================
                                    // HARI MASUK
                                    // =========================

                                    return (

                                        <p className="workday-text">

                                            🟢 Hari masuk

                                        </p>

                                    );

                                })()}

                            </>

                        )}

                    </div>

                </div>

            </div>

        </div>

    );

}


export default Kalender;