import {
    NavLink
} from "react-router-dom";

import {
    FaHome,
    FaClipboardCheck,
    FaSchool,
    FaCalendarAlt
} from "react-icons/fa";

import "./Sidebar.css";


function Sidebar({
    collapsed
}) {

    return (

        <aside
            className={
                collapsed
                    ? "sidebar collapsed"
                    : "sidebar"
            }
        >

            <nav className="sidebar-nav">


                {/* =========================================
                    DASHBOARD
                ========================================= */}

                <NavLink
                    to="/dashboard"
                    className="sidebar-link"
                    title="Dashboard"
                >

                    <FaHome
                        className="sidebar-link-icon"
                    />

                    {!collapsed && (

                        <span>
                            Dashboard
                        </span>

                    )}

                </NavLink>


                {/* =========================================
                    ABSENSI
                ========================================= */}

                <NavLink
                    to="/absensi"
                    className="sidebar-link"
                    title="Absensi"
                >

                    <FaClipboardCheck
                        className="sidebar-link-icon"
                    />

                    {!collapsed && (

                        <span>
                            Absensi
                        </span>

                    )}

                </NavLink>


                {/* =========================================
                    KELAS
                ========================================= */}

                <NavLink
                    to="/kelas"
                    className="sidebar-link"
                    title="Kelas"
                >

                    <FaSchool
                        className="sidebar-link-icon"
                    />

                    {!collapsed && (

                        <span>
                            Kelas
                        </span>

                    )}

                </NavLink>


                {/* =========================================
                    TIMELINE
                ========================================= */}

                <NavLink
                    to="/timeline"
                    className="sidebar-link"
                    title="Timeline"
                >

                    <FaCalendarAlt
                        className="sidebar-link-icon"
                    />

                    {!collapsed && (

                        <span>
                            Timeline
                        </span>

                    )}

                </NavLink>


            </nav>

        </aside>

    );

}


export default Sidebar;