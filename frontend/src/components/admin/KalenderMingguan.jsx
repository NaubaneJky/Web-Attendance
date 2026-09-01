import { useState } from "react";

import {
    FaChevronLeft,
    FaChevronRight,
    FaCalendarAlt
} from "react-icons/fa";

import {
    useAppData
} from "../../context/AppDataContext";

import "../../components/admin/KalenderMingguan.css";


function formatTanggal(date) {

    return date.toLocaleDateString(
        "id-ID",
        {
            day: "numeric",
            month: "short"
        }
    );

}


function formatKey(date) {

    return `${date.getFullYear()}-${String(
        date.getMonth() + 1
    ).padStart(2, "0")}-${String(
        date.getDate()
    ).padStart(2, "0")}`;

}


const namaHari = [

    "Min",
    "Sen",
    "Sel",
    "Rab",
    "Kam",
    "Jum",
    "Sab"

];


const namaHariSetting = [

    "minggu",
    "senin",
    "selasa",
    "rabu",
    "kamis",
    "jumat",
    "sabtu"

];


function KalenderMingguan() {

    const {
        data
    } = useAppData();


    const hariLibur =
        data.hariLibur || [];


    const setting =
        data.sekolah;


    const [tanggalAwal, setTanggalAwal] =
        useState(() => {

            const today =
                new Date();

            const day =
                today.getDay();

            const start =
                new Date(today);

            start.setDate(
                today.getDate() - day
            );

            start.setHours(
                0,
                0,
                0,
                0
            );

            return start;

        });


    const [tanggalDipilih, setTanggalDipilih] =
        useState(new Date());


    const daftarHari = [];


    for (let i = 0; i < 7; i++) {

        const date =
            new Date(tanggalAwal);

        date.setDate(
            tanggalAwal.getDate() + i
        );

        daftarHari.push(date);

    }


    const getLibur = (date) => {

        const key =
            formatKey(date);


        return hariLibur.find(item => {

            if (!item.tanggal) {

                return false;

            }


            return String(item.tanggal)
                .substring(0, 10) === key;

        });

    };


    const isHariKerja = (date) => {

        if (!setting) {

            return true;

        }


        const namaSetting =
            namaHariSetting[
                date.getDay()
            ];


        return Boolean(
            Number(setting[namaSetting])
        );

    };


    const getStatusHari = (date) => {

        const libur =
            getLibur(date);


        const hariKerja =
            isHariKerja(date);


        if (libur) {

            return {

                status: "holiday",

                label:
                    libur.nama_libur ||
                    "Hari Libur",

                libur: true

            };

        }


        if (!hariKerja) {

            return {

                status: "weekend",

                label: "Libur",

                libur: true

            };

        }


        return {

            status: "workday",

            label: "Hari Masuk",

            libur: false

        };

    };


    const jumlahHariMasuk =
        daftarHari.filter(
            date =>
                getStatusHari(date)
                    .status === "workday"
        ).length;


    const jumlahHariLibur =
        7 - jumlahHariMasuk;


    const mingguSebelumnya = () => {

        const date =
            new Date(tanggalAwal);

        date.setDate(
            date.getDate() - 7
        );

        setTanggalAwal(date);

    };


    const mingguBerikutnya = () => {

        const date =
            new Date(tanggalAwal);

        date.setDate(
            date.getDate() + 7
        );

        setTanggalAwal(date);

    };


    const mingguIni = () => {

        const today =
            new Date();

        const day =
            today.getDay();

        const start =
            new Date(today);

        start.setDate(
            today.getDate() - day
        );

        start.setHours(
            0,
            0,
            0,
            0
        );


        setTanggalAwal(start);

        setTanggalDipilih(today);

    };


    const liburDipilih =
        getLibur(tanggalDipilih);


    const statusDipilih =
        getStatusHari(tanggalDipilih);


    return (

        <div className="weekly-calendar">


            {/* HEADER */}

            <div className="weekly-calendar-header">

                <div>

                    <h2>
                        Kalender 7 Hari
                    </h2>

                    <p>

                        {jumlahHariMasuk}
                        {" "}hari masuk

                        {" • "}

                        {jumlahHariLibur}
                        {" "}hari libur

                    </p>

                </div>


                <div className="weekly-navigation">

                    <button
                        type="button"
                        onClick={mingguSebelumnya}
                    >

                        <FaChevronLeft />

                    </button>


                    <button
                        type="button"
                        className="today-week"
                        onClick={mingguIni}
                    >

                        Hari Ini

                    </button>


                    <button
                        type="button"
                        onClick={mingguBerikutnya}
                    >

                        <FaChevronRight />

                    </button>

                </div>

            </div>


            {/* HARI */}

            <div className="weekly-days">

                {daftarHari.map(date => {

                    const key =
                        formatKey(date);


                    const libur =
                        getLibur(date);


                    const status =
                        getStatusHari(date);


                    const isToday =
                        formatKey(
                            new Date()
                        ) === key;


                    const isSelected =
                        formatKey(
                            tanggalDipilih
                        ) === key;


                    const isSunday =
                        date.getDay() === 0;


                    const isSaturday =
                        date.getDay() === 6;


                    return (

                        <button
                            key={key}
                            type="button"
                            className={`
                                weekly-day
                                ${isToday ? "today" : ""}
                                ${isSelected ? "selected" : ""}
                                ${status.libur ? "holiday" : ""}
                                ${isSunday ? "sunday" : ""}
                                ${isSaturday ? "saturday" : ""}
                                ${status.status === "workday"
                                    ? "workday"
                                    : ""
                                }
                            `}
                            onClick={() =>
                                setTanggalDipilih(date)
                            }
                        >

                            <span className="weekly-day-name">

                                {namaHari[
                                    date.getDay()
                                ]}

                            </span>


                            <span className="weekly-day-number">

                                {date.getDate()}

                            </span>


                            <span className="weekly-day-month">

                                {formatTanggal(date)
                                    .split(" ")
                                    .slice(1)
                                    .join(" ")}

                            </span>


                            <span
                                className={`
                                    weekly-day-status
                                    ${status.libur
                                        ? "status-holiday"
                                        : "status-workday"
                                    }
                                `}
                            />



                            {status.libur && (

                                <span className="holiday-dot" />

                            )}

                        </button>

                    );

                })}

            </div>


            {/* INFORMASI */}

            <div className="weekly-information">


                <div className="weekly-information-icon">

                    <FaCalendarAlt />

                </div>


                <div>

                    <strong>

                        {tanggalDipilih.toLocaleDateString(
                            "id-ID",
                            {
                                weekday: "long",
                                day: "numeric",
                                month: "long",
                                year: "numeric"
                            }
                        )}

                    </strong>


                    {liburDipilih ? (

                        <p className="holiday-text">

                            🔴 {liburDipilih.nama_libur}

                        </p>

                    ) : statusDipilih.libur ? (

                        <p className="holiday-text">

                            🔴 Libur

                        </p>

                    ) : (

                        <p className="workday-text">

                            🟢 Hari masuk

                        </p>

                    )}

                </div>

            </div>


        </div>

    );

}


export default KalenderMingguan;