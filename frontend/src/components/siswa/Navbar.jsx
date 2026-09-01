import {
    useEffect,
    useRef,
    useState
} from "react";

import {
    useLocation,
    useNavigate
} from "react-router-dom";

import {
    FaBars,
    FaSignOutAlt,
    FaUser
} from "react-icons/fa";

import api from "../../services/api";

import logo from "../../assets/images/logo.svg";

import "./Navbar.css";


function Navbar({
    collapsed,
    setCollapsed
}) {

    const location =
        useLocation();

    const navigate =
        useNavigate();


    /* =====================================================
       REF
    ===================================================== */

    const dropdownRef =
        useRef(null);


    /* =====================================================
       USER
    ===================================================== */

    const [
        user,
        setUser
    ] = useState(() => {

        try {

            const storedUser =
                localStorage.getItem("user");

            return storedUser
                ? JSON.parse(storedUser)
                : null;

        } catch (error) {

            console.error(
                "Gagal membaca user:",
                error
            );

            return null;

        }

    });


    /* =====================================================
       STATE
    ===================================================== */

    const [
        currentTime,
        setCurrentTime
    ] = useState(
        new Date()
    );


    const [
        profileOpen,
        setProfileOpen
    ] = useState(false);


    /* =====================================================
       LOAD PROFILE
    ===================================================== */

    useEffect(() => {

        const loadProfile =
            async () => {

                try {

                    const response =
                        await api.get(
                            "/profile"
                        );


                    const profile =
                        response.data?.data;


                    if (profile) {

                        setUser(profile);

                        localStorage.setItem(
                            "user",
                            JSON.stringify(profile)
                        );

                    }

                } catch (error) {

                    console.error(
                        "Gagal mengambil profile:",
                        error
                    );

                }

            };


        loadProfile();

    }, []);


    /* =====================================================
       PROFILE UPDATED
    ===================================================== */

    useEffect(() => {

        const handleProfileUpdated =
            () => {

                try {

                    const storedUser =
                        localStorage.getItem(
                            "user"
                        );


                    if (storedUser) {

                        setUser(
                            JSON.parse(
                                storedUser
                            )
                        );

                    }

                } catch (error) {

                    console.error(
                        "Gagal update navbar:",
                        error
                    );

                }

            };


        window.addEventListener(
            "profileUpdated",
            handleProfileUpdated
        );


        return () => {

            window.removeEventListener(
                "profileUpdated",
                handleProfileUpdated
            );

        };

    }, []);


    /* =====================================================
       CLOCK
    ===================================================== */

    useEffect(() => {

        const timer =
            setInterval(() => {

                setCurrentTime(
                    new Date()
                );

            }, 1000);


        return () => {

            clearInterval(timer);

        };

    }, []);


    /* =====================================================
       CLOSE DROPDOWN
    ===================================================== */

    useEffect(() => {

        const handleClickOutside =
            (event) => {

                if (
                    dropdownRef.current &&
                    !dropdownRef.current.contains(
                        event.target
                    )
                ) {

                    setProfileOpen(false);

                }

            };


        document.addEventListener(
            "mousedown",
            handleClickOutside
        );


        return () => {

            document.removeEventListener(
                "mousedown",
                handleClickOutside
            );

        };

    }, []);


    /* =====================================================
       PAGE TITLE
    ===================================================== */

    const pages = {

        "/":
            "Dashboard",

        "/dashboard":
            "Dashboard",

        "/absensi":
            "Absensi",

        "/kelas":
            "Kelas Saya",

        "/timeline":
            "Timeline",

        "/profil":
            "Profil Saya"

    };


    const pageTitle =
        pages[location.pathname] ||
        "Dashboard";


    /* =====================================================
       DATE
    ===================================================== */

    const tanggal =
        currentTime.toLocaleDateString(
            "id-ID",
            {
                weekday: "long",
                day: "2-digit",
                month: "long",
                year: "numeric"
            }
        );


    /* =====================================================
       TIME
    ===================================================== */

    const jam =
        currentTime.toLocaleTimeString(
            "id-ID",
            {
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
                hour12: false
            }
        );


    /* =====================================================
       AVATAR
    ===================================================== */

    const avatarLetter =
        user?.username
            ? user.username
                .charAt(0)
                .toUpperCase()
            : "S";


    /* =====================================================
       LOGOUT
    ===================================================== */

    const logout = () => {

        localStorage.removeItem(
            "token"
        );

        localStorage.removeItem(
            "user"
        );

        window.location.href =
            "/login";

    };


    /* =====================================================
       PROFILE
    ===================================================== */

    const openProfile = () => {

        setProfileOpen(false);

        navigate("/profil");

    };


    /* =====================================================
       RENDER
    ===================================================== */

    return (

        <header className="navbar">


            {/* =================================================
                LEFT
            ================================================= */}

            <div className="navbar-left">


                {/* MENU */}

                <button
                    type="button"
                    className="navbar-menu-button"
                    onClick={() =>
                        setCollapsed(
                            !collapsed
                        )
                    }
                    title={
                        collapsed
                            ? "Buka sidebar"
                            : "Tutup sidebar"
                    }
                >

                    <FaBars />

                </button>


                {/* LOGO */}

                <div className="navbar-brand">

                    <img
                        src={logo}
                        alt="Logo Absensi"
                        className="navbar-logo"
                    />


                    <div className="navbar-brand-text">

                        <strong>
                            Web Absensi Siswa
                        </strong>

                    </div>

                </div>


                {/* PAGE TITLE */}

                <div className="navbar-page-title">

                    <span>
                        {pageTitle}
                    </span>

                </div>


            </div>


            {/* =================================================
                RIGHT
            ================================================= */}

            <div className="navbar-right">


                {/* DATE TIME */}

                <div className="navbar-datetime">

                    <span className="navbar-date">
                        {tanggal}
                    </span>

                    <span className="navbar-time">
                        {jam} WIB
                    </span>

                </div>


                {/* PROFILE */}

                <div
                    className="navbar-profile-wrapper"
                    ref={dropdownRef}
                >

                    <button
                        type="button"
                        className="navbar-profile"
                        onClick={() =>
                            setProfileOpen(
                                prev =>
                                    !prev
                            )
                        }
                    >

                        {/* AVATAR */}

                        <div className="navbar-avatar">

                            {user?.foto ? (

                                <img
                                    src={user.foto}
                                    alt="Foto Profil"
                                    className="navbar-avatar-image"
                                />

                            ) : (

                                avatarLetter

                            )}

                        </div>


                        {/* INFO */}

                        <div className="navbar-profile-info">

                            <strong>

                                {user?.username ||
                                    user?.name ||
                                    "Siswa"}

                            </strong>

                            <span>
                                Siswa
                            </span>

                        </div>

                    </button>


                    {/* DROPDOWN */}

                    {profileOpen && (

                        <div className="profile-dropdown">

                            <button
                                type="button"
                                className="profile-dropdown-item"
                                onClick={openProfile}
                            >

                                <FaUser />

                                <span>
                                    Profil Saya
                                </span>

                            </button>


                            <div className="profile-dropdown-divider" />


                            <button
                                type="button"
                                className="profile-dropdown-item logout"
                                onClick={logout}
                            >

                                <FaSignOutAlt />

                                <span>
                                    Logout
                                </span>

                            </button>

                        </div>

                    )}

                </div>

            </div>

        </header>

    );

}


export default Navbar;