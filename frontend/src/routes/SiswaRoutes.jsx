import {
    Routes,
    Route,
    Navigate
} from "react-router-dom";

import SiswaLayout from "../layouts/SiswaLayout";

import Dashboard from "../pages/siswa/Dashboard";
import Absensi from "../pages/siswa/Absensi";
import Timeline from "../pages/siswa/Timeline";
import Profile from "../pages/siswa/Profile";
import KelasSiswa from "../pages/siswa/KelasSiswa";

function SiswaRoutes() {

    return (

        <Routes>

            <Route element={<SiswaLayout />}>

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
                    path="/dashboard"
                    element={<Dashboard />}
                />

                <Route
                    path="/absensi"
                    element={<Absensi />}
                />


                <Route
                    path="/kelas"
                    element={<KelasSiswa />}
                />


                <Route
                    path="/timeline"
                    element={<Timeline />}
                />


                <Route
                    path="/profil"
                    element={<Profile />}
                />

            </Route>

            <Route
                path="*"
                element={
                    <Navigate
                        to="/dashboard"
                        replace
                    />
                }
            />

        </Routes>

    );

}

export default SiswaRoutes;