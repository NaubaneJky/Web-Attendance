import {
    useState
} from "react";

import {
    Outlet,
    useLocation
} from "react-router-dom";

import Sidebar from "../components/siswa/Sidebar.jsx";
import Navbar from "../components/siswa/Navbar.jsx";

import "../css/siswa/layout.css";


function SiswaLayout() {

    const location = useLocation();


    const [
        collapsed,
        setCollapsed
    ] = useState(false);


    return (

        <div className="siswa-layout">

            {/* NAVBAR */}

            <Navbar
                collapsed={collapsed}
                setCollapsed={setCollapsed}
            />


            {/* BODY */}

            <div className="siswa-body">

                <Sidebar
                    collapsed={collapsed}
                />


                <div className="siswa-content">

                    <main className="siswa-main">

                        <div
                            key={location.pathname}
                            className="page-transition"
                        >

                            <Outlet />

                        </div>

                    </main>

                </div>

            </div>

        </div>

    );

}


export default SiswaLayout;