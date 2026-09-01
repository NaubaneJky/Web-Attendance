import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import {
  FaBars,
  FaSignOutAlt,
  FaUser
} from "react-icons/fa";

import api from "../../services/api";

import logo from "../../assets/images/logo.svg";

import "./Navbar.css";


function Navbar({ collapsed, setCollapsed }) {

  // =====================================================
  // ROUTER
  // =====================================================

  const location = useLocation();
  const navigate = useNavigate();


  // =====================================================
  // REF
  // =====================================================

  const dropdownRef = useRef(null);


  // =====================================================
  // USER
  // =====================================================

  const [user, setUser] = useState(() => {

    try {

      const storedUser =
        localStorage.getItem("user");

      return storedUser
        ? JSON.parse(storedUser)
        : null;

    } catch (error) {

      console.error(
        "Gagal membaca user dari localStorage:",
        error
      );

      return null;

    }

  });


  // =====================================================
  // STATE
  // =====================================================

  const [currentTime, setCurrentTime] =
    useState(new Date());

  const [profileOpen, setProfileOpen] =
    useState(false);

  const [profileLoading, setProfileLoading] =
    useState(true);


  // =====================================================
  // LOAD PROFILE
  // =====================================================

  useEffect(() => {

    const loadProfile = async () => {

      try {

        const response =
          await api.get("/profile");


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
          "Gagal mengambil data profile:",
          error
        );

      } finally {

        setProfileLoading(false);

      }

    };


    loadProfile();

  }, []);


  // =====================================================
  // PROFILE UPDATED EVENT
  // =====================================================
  //
  // Digunakan agar Navbar langsung berubah
  // ketika data profil/foto di halaman Profil
  // berhasil diperbarui.
  //
  // =====================================================

  useEffect(() => {

    const handleProfileUpdated = () => {

      try {

        const storedUser =
          localStorage.getItem("user");


        if (storedUser) {

          const updatedUser =
            JSON.parse(storedUser);


          setUser(updatedUser);

        }

      } catch (error) {

        console.error(
          "Gagal memperbarui data user Navbar:",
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


  // =====================================================
  // REALTIME CLOCK
  // =====================================================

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


  // =====================================================
  // CLOSE DROPDOWN
  // =====================================================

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


  // =====================================================
  // TITLE MAPPING
  // =====================================================

  const pages = {

    "/":
      "Dashboard",

    "/dashboard":
      "Dashboard",

    "/siswa":
      "Data Siswa",

    "/guru":
      "Data Guru",

    "/jurusan":
      "Data Jurusan",

    "/kelas":
      "Daftar Kelas",

    "/semester":
      "Daftar Semester",

    "/hari-libur":
      "Hari Libur",

    "/kalender":
      "Kalender",

    "/setting":
      "Pengaturan",

    "/profil":
      "Profil Saya"

    

  };


  const pageTitle =
    pages[location.pathname] ||
    "Dashboard";


  // =====================================================
  // DATE
  // =====================================================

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


  // =====================================================
  // TIME
  // =====================================================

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


  // =====================================================
  // AVATAR LETTER
  // =====================================================

  const avatarLetter =
    user?.username
      ? user.username
          .charAt(0)
          .toUpperCase()
      : "G";


  // =====================================================
  // LOGOUT
  // =====================================================

  const logout = () => {
      localStorage.removeItem("token");
      localStorage.removeItem("user");

      window.location.href = "/login";
  };


  // =====================================================
  // OPEN PROFILE
  // =====================================================

  const openProfile = () => {

    setProfileOpen(false);

    navigate("/profil");

  };


  // =====================================================
  // TOGGLE PROFILE
  // =====================================================

  const toggleProfile = () => {

    setProfileOpen(
      prev => !prev
    );

  };


  // =====================================================
  // RENDER
  // =====================================================

  return (

    <header className="guru-navbar">


      {/* =================================================
          KIRI
      ================================================= */}

      <div className="guru-navbar-left">


        {/* COLLAPSE BUTTON */}

        <button
          type="button"
          className="guru-collapse-button"
          onClick={() =>
            setCollapsed(!collapsed)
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

        <div className="guru-navbar-logo">

          <img
            src={logo}
            alt="Logo Absensi"
          />

          

        </div>

        <div className="navbar-brand-text">

                        <strong>
                            Web Absensi Siswa
                        </strong>

                    </div>


        {/* TITLE */}

        <div className="navbar-page-title">

                    <span>
                        {pageTitle}
                    </span>

                </div>


      </div>


      {/* =================================================
          KANAN
      ================================================= */}

      <div className="guru-navbar-right">


        {/* =================================================
            DATE & TIME
        ================================================= */}

        <div className="guru-navbar-datetime">

          <span className="guru-navbar-date">

            {tanggal}

          </span>


          <span className="guru-navbar-time">

            {jam} WIB

          </span>

        </div>


        {/* =================================================
            PROFILE
        ================================================= */}

        <div
          className="guru-profile-wrapper"
          ref={dropdownRef}
        >


          {/* PROFILE BUTTON */}

          <button
            type="button"
            className="guru-profile-button"
            onClick={toggleProfile}
          >


            {/* =================================================
                AVATAR
            ================================================= */}

            <div className="guru-profile-avatar">

              {user?.foto ? (

                <img
                  src={user.foto}
                  alt="Foto Profil"
                  className="guru-profile-avatar-image"
                />

              ) : (

                avatarLetter

              )}

            </div>


            {/* =================================================
                USER INFO
            ================================================= */}

            <div className="guru-profile-info">

              <strong>

                {user?.username ||
                  user?.name ||
                  "Admin"}

              </strong>


              <span>

                Administrator

              </span>

            </div>


          </button>


          {/* =================================================
              DROPDOWN
          ================================================= */}

          {profileOpen && (

            <div className="guru-profile-dropdown">


              {/* PROFIL */}

              <button
                type="button"
                onClick={openProfile}
              >

                <FaUser />

                <span>
                  Profil Saya
                </span>

              </button>


              {/* DIVIDER */}

              <div
                className="guru-dropdown-divider"
              />


              {/* LOGOUT */}

              <button
                type="button"
                className="guru-logout"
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