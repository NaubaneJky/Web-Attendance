import {
    useState
} from "react";

import {
    Outlet,
    useLocation
} from "react-router-dom";

import Sidebar from "../components/admin/Sidebar.jsx";
import Navbar from "../components/admin/Navbar.jsx";

import "../css/admin/layout.css";


function AdminLayout() {

    const location = useLocation();


    const [
        collapsed,
        setCollapsed
    ] = useState(false);


    return (

        <div className="admin-layout">

            {/* NAVBAR */}

            <Navbar
                collapsed={collapsed}
                setCollapsed={setCollapsed}
            />


            {/* BODY */}

            <div className="admin-body">

                <Sidebar
                    collapsed={collapsed}
                />


                <div className="admin-content">

                    <main className="admin-main">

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


export default AdminLayout;