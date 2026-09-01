import { Routes, Route, Navigate } from "react-router-dom";

import AdminLayout from "../layouts/AdminLayout";

import Dashboard from "../pages/admin/Dashboard";
import Siswa from "../pages/admin/Siswa";
import Guru from "../pages/admin/Guru";
import Jurusan from "../pages/admin/Jurusan";
import Kelas from "../pages/admin/Kelas";
import Semester from "../pages/admin/Semester";
import HariLibur from "../pages/admin/HariLibur";
import Kalender from "../pages/admin/Kalender";
import Setting from "../pages/admin/SekolahSetting";
import Profile from "../pages/admin/Profile";


function AdminRoutes() {

    return (

        <Routes>

            {/* ADMIN LAYOUT */}

            <Route element={<AdminLayout />}>

                <Route
                    path="/"
                    element={
                        <Navigate
                            to="/dashboard"
                            replace
                        />
                    }
                />

                <Route
                    path="/profil"
                    element={<Profile />}
                />

                <Route
                    path="/dashboard"
                    element={<Dashboard />}
                />

                <Route
                    path="/siswa"
                    element={<Siswa />}
                />

                <Route
                    path="/guru"
                    element={<Guru />}
                />

                <Route
                    path="/jurusan"
                    element={<Jurusan />}
                />

                <Route
                    path="/kelas"
                    element={<Kelas />}
                />

                <Route
                    path="/semester"
                    element={<Semester />}
                />

                <Route
                    path="/hari-libur"
                    element={<HariLibur />}
                />

                <Route
                    path="/kalender"
                    element={<Kalender />}
                />

                <Route
                    path="/setting"
                    element={<Setting />}
                />

            </Route>

        </Routes>

    );

}

export default AdminRoutes;