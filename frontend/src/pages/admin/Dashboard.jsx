import {
    FaUserGraduate,
    FaChalkboardTeacher,
    FaSchool,
    FaGraduationCap,
    FaCalendarAlt,
    FaUmbrellaBeach,
    FaBook,
    FaArrowRight
} from "react-icons/fa";

import { useNavigate } from "react-router-dom";

import "../../css/admin/dashboard.css";

import KalenderMingguan
    from "../../components/admin/KalenderMingguan";

import {
    useAppData
} from "../../context/AppDataContext";


function Dashboard() {

    const navigate = useNavigate();


    const {
        data
    } = useAppData();


    const dashboard =
        data.dashboard || {};


    const statistik =
        dashboard.statistik || {};


    const semesterList = Array.isArray(data.semester)
        ? data.semester
        : [];

    const semester =
        semesterList.find(item =>
            item.status === "aktif" ||
            item.status === "active" ||
            item.aktif === true ||
            item.is_active === true ||
            item.is_aktif === true
        ) || semesterList[0] || null;


    const jurusan =
        data.jurusan || [];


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


    const formatTanggal = (tanggal) => {

        if (!tanggal) {

            return "-";

        }


        const date =
            new Date(tanggal);


        if (
            Number.isNaN(
                date.getTime()
            )
        ) {

            return "-";

        }


        return date.toLocaleDateString(

            "id-ID",

            {

                day: "numeric",

                month: "long",

                year: "numeric"

            }

        );

    };


    const shortcuts = [

        {
            icon: <FaUserGraduate />,
            title: "Data Siswa",
            description: "Kelola data siswa",
            path: "/siswa",
            className: "blue"
        },

        {
            icon: <FaChalkboardTeacher />,
            title: "Data Guru",
            description: "Kelola data guru",
            path: "/guru",
            className: "green"
        },

        {
            icon: <FaSchool />,
            title: "Kelas",
            description: "Kelola data kelas",
            path: "/kelas",
            className: "orange"
        },

        {
            icon: <FaGraduationCap />,
            title: "Jurusan",
            description: "Kelola jurusan",
            path: "/jurusan",
            className: "purple"
        },

        {
            icon: <FaBook />,
            title: "Semester",
            description: "Kelola semester",
            path: "/semester",
            className: "cyan"
        },

        {
            icon: <FaUmbrellaBeach />,
            title: "Hari Libur",
            description: "Kelola hari libur",
            path: "/hari-libur",
            className: "red"
        },

        {
            icon: <FaCalendarAlt />,
            title: "Kalender",
            description: "Lihat kalender akademik",
            path: "/kalender",
            className: "indigo"
        }

    ];


    return (

        <div className="dashboard-page">


            {/* HEADER */}

            <div className="dashboard-header">

                <div>

                    <h1>
                        Dashboard Admin
                    </h1>

                    <p>
                        Selamat datang di sistem
                        manajemen sekolah.
                    </p>

                </div>


                <div className="dashboard-date">

                    <FaCalendarAlt />

                    {tanggalHariIni}

                </div>

            </div>


            {/* STATISTIK */}

            <div className="stat-grid">


                <div className="stat-card">

                    <div className="stat-icon blue">

                        <FaUserGraduate />

                    </div>

                    <div>

                        <span>
                            Total Siswa
                        </span>

                        <strong>
                            {statistik.siswa ?? 0}
                        </strong>

                    </div>

                </div>


                <div className="stat-card">

                    <div className="stat-icon green">

                        <FaChalkboardTeacher />

                    </div>

                    <div>

                        <span>
                            Total Guru
                        </span>

                        <strong>
                            {statistik.guru ?? 0}
                        </strong>

                    </div>

                </div>


                <div className="stat-card">

                    <div className="stat-icon orange">

                        <FaSchool />

                    </div>

                    <div>

                        <span>
                            Total Kelas
                        </span>

                        <strong>
                            {statistik.kelas ?? 0}
                        </strong>

                    </div>

                </div>


                <div className="stat-card">

                    <div className="stat-icon purple">

                        <FaGraduationCap />

                    </div>

                    <div>

                        <span>
                            Total Jurusan
                        </span>

                        <strong>
                            {statistik.jurusan ?? 0}
                        </strong>

                    </div>

                </div>

            </div>


            {/* KALENDER + SEMESTER */}

            <div className="dashboard-info-grid">


                <div className="dashboard-weekly-wrapper">

                    <KalenderMingguan />

                </div>


                <div className="dashboard-card">


                    <div className="card-title">

                        <div className="title-icon purple">

                            <FaGraduationCap />

                        </div>


                        <div>

                            <h2>
                                Semester Aktif
                            </h2>

                            <p>
                                Periode akademik saat ini
                            </p>

                        </div>

                    </div>


                    {semester ? (

                        <div className="semester-info">

                            <div className="semester-name">

                                {semester.nama_semester}

                            </div>


                            <div className="semester-year">

                                Periode akademik

                            </div>


                            <div className="semester-date">

                                <div>

                                    <span>
                                        Mulai
                                    </span>

                                    <strong>
                                        {formatTanggal(
                                            semester.tanggal_mulai
                                        )}
                                    </strong>

                                </div>


                                <div>

                                    <span>
                                        Selesai
                                    </span>

                                    <strong>
                                        {formatTanggal(
                                            semester.tanggal_selesai
                                        )}
                                    </strong>

                                </div>

                            </div>

                        </div>

                    ) : (

                        <div className="semester-empty">

                            <strong>
                                Belum ada semester
                            </strong>

                            <p>
                                Belum ada semester aktif.
                            </p>

                        </div>

                    )}

                </div>

            </div>


            {/* JURUSAN */}

            <div className="dashboard-card jurusan-card">


                <div className="card-header">


                    <div className="card-title">

                        <div className="title-icon orange">

                            <FaGraduationCap />

                        </div>


                        <div>

                            <h2>
                                Jurusan
                            </h2>

                            <p>
                                Daftar jurusan yang tersedia
                            </p>

                        </div>

                    </div>


                    <button
                        type="button"
                        onClick={() =>
                            navigate("/jurusan")
                        }
                        className="see-all"
                    >

                        Lihat Semua

                        <FaArrowRight />

                    </button>

                </div>


                <div className="jurusan-grid">

                    {jurusan.length > 0 ? (

                        jurusan
                            .slice(0, 6)
                            .map(
                                (item, index) => (

                                    <div
                                        className="jurusan-item"
                                        key={
                                            item.id || index
                                        }
                                    >

                                        <div className="jurusan-icon">

                                            <FaGraduationCap />

                                        </div>


                                        <div>

                                            <strong>

                                                {
                                                    item.nama_jurusan ||

                                                    item.nama ||

                                                    "Jurusan"
                                                }

                                            </strong>


                                            <span>
                                                Program keahlian
                                            </span>

                                        </div>

                                    </div>

                                )
                            )

                    ) : (

                        <div className="empty-data">

                            Belum ada data jurusan.

                        </div>

                    )}

                </div>

            </div>


            {/* SHORTCUT */}

            <div className="dashboard-card">


                <div className="card-title">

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


                <div className="shortcut-grid">

                    {shortcuts.map(item => (

                        <button
                            key={item.path}
                            type="button"
                            className="shortcut-card"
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