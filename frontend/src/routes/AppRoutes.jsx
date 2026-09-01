import { BrowserRouter, Routes, Route } from "react-router-dom";

import Login from "../pages/auth/Login";

import AdminRoutes from "./AdminRoutes";
import GuruRoutes from "./GuruRoutes";
import SiswaRoutes from "./SiswaRoutes";

function AppRoutes() {

    const token = localStorage.getItem("token");

    const userString = localStorage.getItem("user");

    const user = userString ? JSON.parse(userString) : null;

    if (!token) {

        return (

            <BrowserRouter>

                <Routes>

                    <Route path="*" element={<Login />} />

                </Routes>

            </BrowserRouter>

        );

    }

    return (

        <BrowserRouter>

            {

                user.role === "admin"

                ? <AdminRoutes />

                : user.role === "guru"

                ? <GuruRoutes />

                : <SiswaRoutes />

            }

        </BrowserRouter>

    );

}

export default AppRoutes;