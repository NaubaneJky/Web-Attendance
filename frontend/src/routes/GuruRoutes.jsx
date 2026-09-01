import {
    Routes,
    Route,
    Navigate
} from "react-router-dom";

import GuruLayout from "../layouts/GuruLayout";

import Dashboard from "../pages/guru/Dashboard";
import Siswa from "../pages/guru/Siswa";
import Absensi from "../pages/guru/Absensi";
import Kalender from "../pages/guru/Kalender";
import Timeline from "../pages/guru/Timeline";
import IzinSakit from "../pages/guru/IzinSakit";
import Profil from "../pages/guru/Profile";
import KelasSaya from "../pages/guru/KelasSaya";


function GuruRoutes() {

    return (

        <Routes>

            <Route element={<GuruLayout />}>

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
                    path="/siswa"
                    element={<Siswa />}
                />

                <Route
                    path="/absensi"
                    element={<Absensi />}
                />

                <Route
                    path="/kelas-saya"
                    element={<KelasSaya />}
                />

                <Route
                    path="/kalender"
                    element={<Kalender />}
                />

                <Route
                    path="/timeline"
                    element={<Timeline />}
                />

                <Route
                    path="/izin-sakit"
                    element={<IzinSakit />}
                />

                <Route
                    path="/profil"
                    element={<Profil />}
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


export default GuruRoutes;