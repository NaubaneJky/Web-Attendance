import { NavLink } from "react-router-dom";

import {
    FaHome,
    FaUserGraduate,
    FaClipboardCheck,
    FaSchool,
    FaCalendarAlt
} from "react-icons/fa";

import "./Sidebar.css";


function SidebarGuru({ collapsed }) {

    return (

        <aside
            className={
                collapsed
                    ? "guru-sidebar collapsed"
                    : "guru-sidebar"
            }
        >

            {/* =====================================================
                NAVIGATION
            ===================================================== */}

            <nav className="guru-sidebar-nav">


                {/* DASHBOARD */}

                <NavLink
                    to="/dashboard"
                    className="guru-sidebar-link"
                    title="Dashboard"
                >

                    <FaHome className="guru-sidebar-icon" />

                    {!collapsed && (

                        <span>
                            Dashboard
                        </span>

                    )}

                </NavLink>


                {/* DATA SISWA */}

                <NavLink
                    to="/siswa"
                    className="guru-sidebar-link"
                    title="Data Siswa"
                >

                    <FaUserGraduate className="guru-sidebar-icon" />

                    {!collapsed && (

                        <span>
                            Data Siswa
                        </span>

                    )}

                </NavLink>


                {/* ABSENSI */}

                <NavLink
                    to="/absensi"
                    className="guru-sidebar-link"
                    title="Absensi"
                >

                    <FaClipboardCheck className="guru-sidebar-icon" />

                    {!collapsed && (

                        <span>
                            Absensi
                        </span>

                    )}

                </NavLink>


                {/* KELAS */}

                <NavLink
                    to="/kelas-saya"
                    className="guru-sidebar-link"
                    title="Kelas Saya"
                >

                    <FaSchool className="guru-sidebar-icon" />

                    {!collapsed && (

                        <span>
                            Kelas Saya
                        </span>

                    )}

                </NavLink>


                {/* KALENDER */}

                <NavLink
                    to="/kalender"
                    className="guru-sidebar-link"
                    title="Kalender"
                >

                    <FaCalendarAlt className="guru-sidebar-icon" />

                    {!collapsed && (

                        <span>
                            Kalender
                        </span>

                    )}

                </NavLink>


            </nav>

        </aside>

    );

}


export default SidebarGuru;