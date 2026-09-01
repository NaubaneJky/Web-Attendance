import { useEffect, useMemo, useState } from "react";

import api from "../../services/api";

import {
    FaChevronLeft,
    FaChevronRight,
    FaCalendarAlt,
    FaInfoCircle
} from "react-icons/fa";

import "../../css/kalender.css";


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

        const data =
            JSON.parse(cached);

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
// KOMPONEN
// =====================================================

function Kalender() {

    // =================================================
    // TANGGAL SEKARANG
    // =================================================

    const sekarang =
        new Date();


    // =================================================
    // CACHE
    // =================================================

    const cachedHariLibur =
        getCachedHariLibur();


    // =================================================
    // STATE HARI LIBUR
    // =================================================

    const [
        hariLibur,
        setHariLibur
    ] = useState(
        cachedHariLibur || []
    );


    // =================================================
    // STATE LOADING
    // =================================================

    const [
        loading,
        setLoading
    ] = useState(
        !cachedHariLibur
    );


    // =================================================
    // STATE BULAN
    // =================================================

    const [
        bulan,
        setBulan
    ] = useState(
        sekarang.getMonth()
    );


    // =================================================
    // STATE TAHUN
    // =================================================

    const [
        tahun,
        setTahun
    ] = useState(
        sekarang.getFullYear()
    );


    // =================================================
    // STATE TANGGAL DIPILIH
    //
    // DEFAULT = HARI INI
    // =================================================

    const [
        tanggalDipilih,
        setTanggalDipilih
    ] = useState(
        sekarang
    );


    // =================================================
    // AMBIL DATA HARI LIBUR
    // =================================================

    useEffect(() => {

        let mounted = true;


        const getHariLibur =
            async () => {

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


                    setHariLibur(data);

                    saveCachedHariLibur(data);


                } catch (error) {

                    console.error(
                        "Gagal mengambil hari libur:",
                        error
                    );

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


            for (
                let i = 0;
                i < hariPertama;
                i++
            ) {

                data.push(null);

            }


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


        semester.forEach(
            (item) => {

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
    // HITUNG LIBUR BULAN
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


                return Boolean(
                    getLibur(
                        formatKey(date)
                    )
                );

            }
        ).length;


    // =================================================
    // DATA TANGGAL TERPILIH
    // =================================================

    const informasiTanggal =
        tanggalDipilih
            ? (() => {

                const key =
                    formatKey(
                        tanggalDipilih
                    );


                const libur =
                    getLibur(key);


                const semesterAktif =
                    getSemester(key);


                const events =
                    getEvent(key);


                const hari =
                    tanggalDipilih.getDay();


                return {

                    key,

                    libur,

                    semesterAktif,

                    events,

                    hari,

                    isSunday:
                        hari === 0,

                    isSaturday:
                        hari === 6

                };

            })()
            : null;


    // =================================================
    // LOADING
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


            {/* =================================================
                HEADER
            ================================================= */}

            <div className="kalender-header">

                <div>

                    <h1>
                        Kalender Akademik
                    </h1>

                    <p>

                        {namaBulan[bulan]}{" "}
                        {tahun}

                        {" • "}

                        {jumlahLiburBulan}

                        {" hari libur"}

                    </p>

                </div>


                {/* =================================================
                    NAVIGASI
                ================================================= */}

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


            {/* =================================================
                LAYOUT KIRI KANAN
            ================================================= */}

            <div className="calendar-layout">


                {/* =================================================
                    BAGIAN KIRI
                ================================================= */}

                <div className="kalender-card">


                    {/* =================================================
                        JUDUL BULAN
                    ================================================= */}

                    <div className="calendar-month-title">

                        <h2>

                            {namaBulan[bulan]}{" "}
                            {tahun}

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


                    {/* =================================================
                        NAMA HARI
                    ================================================= */}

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


                    {/* =================================================
                        GRID
                    ================================================= */}

                    <div className="calendar-grid">

                        {kalender.map(
                            (
                                tanggal,
                                index
                            ) => {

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


                                const events =
                                    getEvent(key);


                                const semesterAktif =
                                    getSemester(key);


                                const libur =
                                    getLibur(key);


                                const today =
                                    new Date();


                                const isToday =
                                    formatKey(today) ===
                                    key;


                                const isSelected =
                                    tanggalDipilih &&
                                    formatKey(
                                        tanggalDipilih
                                    ) === key;


                                const dayOfWeek =
                                    currentDate.getDay();


                                const isSunday =
                                    dayOfWeek === 0;


                                const isSaturday =
                                    dayOfWeek === 6;


                                const isLibur =
                                    Boolean(libur);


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

                                        <span className="day-number">

                                            {tanggal}

                                        </span>


                                        <span className="day-month">

                                            {formatBulan(
                                                currentDate
                                            )}

                                        </span>


                                        {isLibur ? (

                                            <span className="day-status holiday-status">

                                                Libur

                                            </span>

                                        ) : (

                                            <span className="day-status workday-status">

                                                Hari Masuk

                                            </span>

                                        )}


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

                </div>


                {/* =================================================
                    BAGIAN KANAN
                ================================================= */}

                <aside className="calendar-information-panel">


                    {/* =================================================
                        HEADER PANEL
                    ================================================= */}

                    <div className="information-panel-header">

                        <div className="information-panel-icon">

                            <FaInfoCircle />

                        </div>


                        <div>

                            <h3>
                                Informasi Tanggal
                            </h3>

                            <p>
                                Detail hari yang dipilih
                            </p>

                        </div>

                    </div>


                    {/* =================================================
                        DETAIL
                    ================================================= */}

                    {informasiTanggal ? (

                        <div className="information-panel-content">


                            {/* =========================================
                                TANGGAL
                            ========================================= */}

                            <div className="information-date">

                                <span className="information-date-label">
                                    Tanggal
                                </span>

                                <strong>
                                    {formatTanggal(
                                        tanggalDipilih
                                    )}
                                </strong>

                            </div>


                            {/* =========================================
                                STATUS HARI
                            ========================================= */}

                            <div className="information-item">

                                <span className="information-item-label">
                                    Status
                                </span>


                                {informasiTanggal.libur ? (

                                    <div className="information-status holiday">

                                        <span className="status-dot"></span>

                                        <div>

                                            <strong>
                                                Hari Libur
                                            </strong>

                                            <p>

                                                {
                                                    informasiTanggal
                                                        .libur
                                                        .nama_libur ||
                                                    "Hari libur sekolah"
                                                }

                                            </p>

                                        </div>

                                    </div>

                                ) : informasiTanggal.isSunday ? (

                                    <div className="information-status holiday">

                                        <span className="status-dot"></span>

                                        <div>

                                            <strong>
                                                Hari Minggu
                                            </strong>

                                            <p>
                                                Hari libur
                                            </p>

                                        </div>

                                    </div>

                                ) : informasiTanggal.isSaturday ? (

                                    <div className="information-status weekend">

                                        <span className="status-dot"></span>

                                        <div>

                                            <strong>
                                                Hari Sabtu
                                            </strong>

                                            <p>
                                                Akhir pekan
                                            </p>

                                        </div>

                                    </div>

                                ) : (

                                    <div className="information-status workday">

                                        <span className="status-dot"></span>

                                        <div>

                                            <strong>
                                                Hari Masuk
                                            </strong>

                                            <p>
                                                Kegiatan belajar mengajar
                                            </p>

                                        </div>

                                    </div>

                                )}

                            </div>


                            {/* =========================================
                                SEMESTER
                            ========================================= */}

                            <div className="information-item">

                                <span className="information-item-label">
                                    Periode Akademik
                                </span>


                                {informasiTanggal.semesterAktif ? (

                                    <div className="semester-info">

                                        <FaCalendarAlt />

                                        <div>

                                            <strong>
                                                {
                                                    informasiTanggal
                                                        .semesterAktif
                                                        .nama
                                                }
                                            </strong>

                                            <p>

                                                {
                                                    informasiTanggal
                                                        .semesterAktif
                                                        .mulai
                                                }

                                                {" — "}

                                                {
                                                    informasiTanggal
                                                        .semesterAktif
                                                        .selesai
                                                }

                                            </p>

                                        </div>

                                    </div>

                                ) : (

                                    <div className="semester-info empty">

                                        <FaCalendarAlt />

                                        <div>

                                            <strong>
                                                Di luar periode semester
                                            </strong>

                                            <p>
                                                Tidak ada periode akademik aktif.
                                            </p>

                                        </div>

                                    </div>

                                )}

                            </div>


                            {/* =========================================
                                EVENT
                            ========================================= */}

                            {informasiTanggal.events.length > 0 && (

                                <div className="information-item">

                                    <span className="information-item-label">
                                        Event
                                    </span>


                                    <div className="information-events">

                                        {informasiTanggal.events.map(
                                            (
                                                event,
                                                index
                                            ) => (

                                                <div
                                                    key={index}
                                                    className={`
                                                        information-event
                                                        ${event.type}
                                                    `}
                                                >

                                                    <span className="event-indicator"></span>


                                                    <div>

                                                        <strong>
                                                            {
                                                                event.nama
                                                            }
                                                        </strong>

                                                        <p>
                                                            {
                                                                event.keterangan
                                                            }
                                                        </p>

                                                    </div>

                                                </div>

                                            )
                                        )}

                                    </div>

                                </div>

                            )}


                            {/* =========================================
                                BUTTON HARI INI
                            ========================================= */}

                            <button
                                type="button"
                                className="information-today-button"
                                onClick={
                                    kembaliHariIni
                                }
                            >

                                <FaCalendarAlt />

                                Kembali ke Hari Ini

                            </button>

                        </div>

                    ) : (

                        <div className="information-empty">

                            <div className="information-empty-icon">

                                <FaCalendarAlt />

                            </div>


                            <strong>
                                Pilih tanggal
                            </strong>


                            <p>
                                Klik salah satu tanggal
                                pada kalender untuk
                                melihat detail.
                            </p>

                        </div>

                    )}

                </aside>

            </div>

        </div>

    );

}


export default Kalender;