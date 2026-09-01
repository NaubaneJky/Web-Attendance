import { useState } from "react";
import { Outlet, useLocation } from "react-router-dom";

import Sidebar from "../components/guru/Sidebar.jsx";
import Navbar from "../components/guru/Navbar.jsx";

import "../css/guru/layout.css";

function GuruLayout() {
  const location = useLocation();

  // Tambahkan state collapsed agar sinkron dengan Navbar & Sidebar
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="guru-layout">
      {/* NAVBAR (Kirim state & setter) */}
      <Navbar collapsed={collapsed} setCollapsed={setCollapsed} />

      {/* BODY */}
      <div className="guru-body">
        {/* SIDEBAR (Kirim state collapsed) */}
        <Sidebar collapsed={collapsed} />

        {/* CONTENT */}
        <div className="guru-content">
          <main className="guru-main">
            <div key={location.pathname} className="page-transition">
              <Outlet />
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}

export default GuruLayout;