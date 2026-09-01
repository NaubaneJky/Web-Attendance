import { NavLink } from "react-router-dom";

import {
    FaHome,
    FaUserGraduate,
    FaChalkboardTeacher,
    FaSchool,
    FaGraduationCap,
    FaBook,
    FaUmbrellaBeach,
    FaCog,
    FaCalendarAlt
} from "react-icons/fa";

import "./Sidebar.css";


function SidebarAdmin({ collapsed }) {

    return (

        <aside
            className={
                collapsed
                    ? "admin-sidebar collapsed"
                    : "admin-sidebar"
            }
        >

            {/* =====================================================
                NAVIGATION
            ===================================================== */}

            <nav className="sidebar-nav">


                {/* DASHBOARD */}

                <NavLink
                    to="/dashboard"
                    className="sidebar-link"
                >

                    <FaHome className="sidebar-link-icon" />

                    {!collapsed && (

                    <span>
                        Dashboard
                    </span>

                    )}

                </NavLink>


                {/* DATA SISWA */}

                <NavLink
                    to="/siswa"
                    className="sidebar-link"
                >

                    <FaUserGraduate className="sidebar-link-icon" />

                    {!collapsed && (

                    <span>
                        Data Siswa
                    </span>

                    )}

                </NavLink>


                {/* DATA GURU */}

                <NavLink
                    to="/guru"
                    className="sidebar-link"
                >

                    <FaChalkboardTeacher className="sidebar-link-icon" />

                    {!collapsed && (

                    <span>
                        Data Guru
                    </span>

                    )}

                </NavLink>


                {/* JURUSAN */}

                <NavLink
                    to="/jurusan"
                    className="sidebar-link"
                >

                    <FaGraduationCap className="sidebar-link-icon" />

                    {!collapsed && (

                    <span>
                        Jurusan
                    </span>

                    )}

                </NavLink>


                {/* KELAS */}

                <NavLink
                    to="/kelas"
                    className="sidebar-link"
                >

                    <FaSchool className="sidebar-link-icon" />

                    {!collapsed && (

                    <span>
                        Kelas
                    </span>

                    )}

                </NavLink>


                {/* SEMESTER */}

                <NavLink
                    to="/semester"
                    className="sidebar-link"
                >

                    <FaBook className="sidebar-link-icon" />

                    {!collapsed && (

                    <span>
                        Semester
                    </span>

                    )}

                </NavLink>


                {/* HARI LIBUR */}

                <NavLink
                    to="/hari-libur"
                    className="sidebar-link"
                >

                    <FaUmbrellaBeach className="sidebar-link-icon" />

                    {!collapsed && (

                    <span>
                        Hari Libur
                    </span>

                    )}

                </NavLink>


                {/* KALENDER */}

                <NavLink
                    to="/kalender"
                    className="sidebar-link"
                >

                    <FaCalendarAlt className="sidebar-link-icon" />

                    {!collapsed && (

                    <span>
                        Kalender
                    </span>

                    )}

                </NavLink>


                {/* PENGATURAN */}

                <NavLink
                    to="/setting"
                    className="sidebar-link"
                >

                    <FaCog className="sidebar-link-icon" />

                    {!collapsed && (

                    <span>
                        Pengaturan
                    </span>

                    )}

                </NavLink>


            </nav>

        </aside>

    );

}


export default SidebarAdmin;