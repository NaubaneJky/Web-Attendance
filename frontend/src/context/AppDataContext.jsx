import {
    createContext,
    useContext,
    useEffect,
    useState
} from "react";

import api from "../services/api";

const AppDataContext = createContext(null);


export function AppDataProvider({ children }) {

    const [data, setData] = useState({

        dashboard: null,

        // Data siswa
        siswa: [],

        // Data guru
        guru: [],

        // Data jurusan
        jurusan: [],

        // Semua kelas
        kelas: [],

        // Kelas milik user
        kelasSaya: [],

        // Semester
        semester: [],

        // Hari libur
        hariLibur: [],

        // Data sekolah
        sekolah: null,

        // Profile
        profile: null

    });


    const [role, setRole] =
        useState(null);


    const [loading, setLoading] =
        useState(true);


    const [error, setError] =
        useState("");


    // =========================================================
    // HELPER ARRAY
    // =========================================================

    const getArrayData = (response) => {

        const result =
            response?.data?.data ??
            response?.data;


        if (Array.isArray(result)) {

            return result;

        }


        if (
            result &&
            typeof result === "object"
        ) {

            return [result];

        }


        return [];

    };


    // =========================================================
    // HELPER OBJECT
    // =========================================================

    const getObjectData = (response) => {

        const result =
            response?.data?.data ??
            response?.data ??
            null;


        if (
            result &&
            typeof result === "object" &&
            !Array.isArray(result)
        ) {

            return result;

        }


        return null;

    };


    // =========================================================
    // GET ROLE
    // =========================================================

    const getUserRole = (response) => {

        const result =
            response?.data?.data ??
            response?.data ??
            null;


        if (!result) {

            return null;

        }


        if (result.user?.role) {

            return result.user.role;

        }


        if (result.role) {

            return result.role;

        }


        if (result.data?.user?.role) {

            return result.data.user.role;

        }


        return null;

    };


    // =========================================================
    // LOAD APP DATA
    // =========================================================

    const loadAppData = async () => {

        const token =
            localStorage.getItem("token");


        if (
            !token ||
            token === "null" ||
            token === "undefined"
        ) {

            setLoading(false);

            return;

        }


        try {

            setLoading(true);

            setError("");


            // =================================================
            // PROFILE
            // =================================================

            const profileResponse =
                await api.get("/profile");


            const currentRole =
                getUserRole(
                    profileResponse
                );


            const profile =
                getObjectData(
                    profileResponse
                );


            setRole(
                currentRole
            );


            // =================================================
            // DATA UMUM
            // =================================================

            const [

                dashboardResponse,

                semesterResponse,

                hariLiburResponse,

                sekolahResponse

            ] = await Promise.all([

                api.get("/dashboard"),

                api.get("/semester"),

                api.get("/hari-libur"),

                api.get("/sekolah-setting")

            ]);


            const dashboard =
                dashboardResponse?.data || {};


            const semester =
                getArrayData(
                    semesterResponse
                );


            const hariLibur =
                getArrayData(
                    hariLiburResponse
                );


            const sekolah =
                getObjectData(
                    sekolahResponse
                );


            // =================================================
            // ADMIN
            // =================================================

            if (
                currentRole === "admin"
            ) {

                const [

                    siswaResponse,

                    guruResponse,

                    jurusanResponse,

                    kelasResponse

                ] = await Promise.all([

                    api.get("/siswa"),

                    api.get("/guru"),

                    api.get("/jurusan"),

                    api.get("/kelas")

                ]);


                setData({

                    dashboard,

                    siswa:
                        getArrayData(
                            siswaResponse
                        ),

                    guru:
                        getArrayData(
                            guruResponse
                        ),

                    jurusan:
                        getArrayData(
                            jurusanResponse
                        ),

                    kelas:
                        getArrayData(
                            kelasResponse
                        ),

                    kelasSaya: [],

                    semester,

                    hariLibur,

                    sekolah,

                    profile

                });


                return;

            }


            // =================================================
            // GURU
            // =================================================

            if (
                currentRole === "guru"
            ) {

                let kelasSaya = [];

                let siswaGuru = [];


                try {

                    const [

                        kelasResponse,

                        siswaResponse

                    ] = await Promise.all([

                        api.get(
                            "/kelas-saya"
                        ),

                        api.get(
                            "/guru/siswa"
                        )

                    ]);


                    kelasSaya =
                        getArrayData(
                            kelasResponse
                        );


                    siswaGuru =
                        getArrayData(
                            siswaResponse
                        );


                } catch (error) {

                    console.warn(
                        "Gagal mengambil data guru:",
                        error?.response?.data ||
                        error
                    );


                    kelasSaya = [];

                    siswaGuru = [];

                }


                // =================================================
                // JURUSAN DARI KELAS GURU
                // =================================================

                const jurusanGuru =
                    kelasSaya
                        .map(
                            kelas =>
                                kelas?.jurusan
                        )
                        .filter(Boolean);


                // Hapus duplikat jurusan
                const jurusanUnik =
                    jurusanGuru.filter(
                        (jurusan, index, array) => {

                            const id =
                                jurusan?.id ??
                                jurusan?.kode_jurusan ??
                                jurusan?.kode ??
                                jurusan?.nama_jurusan ??
                                jurusan?.nama;


                            return (
                                array.findIndex(
                                    item => {

                                        const itemId =
                                            item?.id ??
                                            item?.kode_jurusan ??
                                            item?.kode ??
                                            item?.nama_jurusan ??
                                            item?.nama;

                                        return (
                                            itemId === id
                                        );

                                    }
                                )
                                ===
                                index
                            );

                        }
                    );


                // =================================================
                // DASHBOARD GURU
                // =================================================

                const dashboardGuru = {

                    ...dashboard,

                    kelas:
                        kelasSaya

                };


                // =================================================
                // SIMPAN DATA GURU
                // =================================================

                setData({

                    dashboard:
                        dashboardGuru,

                    siswa:
                        siswaGuru,

                    guru: [],

                    jurusan:
                        jurusanUnik,

                    kelas:
                        kelasSaya,

                    kelasSaya:
                        kelasSaya,

                    semester,

                    hariLibur,

                    sekolah,

                    profile

                });


                return;

            }


            // =================================================
            // SISWA
            // =================================================

            if (
                currentRole === "siswa"
            ) {

                let kelasSaya = null;


                try {

                    const response =
                        await api.get(
                            "/kelas-siswa"
                        );


                    kelasSaya =
                        getObjectData(
                            response
                        );


                } catch (error) {

                    console.error(
                        "Gagal mengambil kelas siswa:",
                        error?.response?.data ||
                        error
                    );

                }


                const siswa =
                    Array.isArray(
                        kelasSaya?.siswa
                    )
                        ? kelasSaya.siswa
                        : [];


                const guru =
                    kelasSaya?.guru
                        ? [kelasSaya.guru]
                        : [];


                const jurusan =
                    kelasSaya?.jurusan
                        ? [kelasSaya.jurusan]
                        : [];


                setData({

                    dashboard,

                    siswa,

                    guru,

                    jurusan,

                    kelas:
                        kelasSaya
                            ? [kelasSaya]
                            : [],

                    kelasSaya:
                        kelasSaya
                            ? [kelasSaya]
                            : [],

                    semester,

                    hariLibur,

                    sekolah,

                    profile

                });


                return;

            }


            // =================================================
            // DEFAULT
            // =================================================

            setData({

                dashboard,

                siswa: [],

                guru: [],

                jurusan: [],

                kelas: [],

                kelasSaya: [],

                semester,

                hariLibur,

                sekolah,

                profile

            });


        } catch (error) {

            console.error(
                "Gagal preload data aplikasi:",
                error
            );


            const message =
                error?.response?.data?.message ||
                "Gagal memuat data aplikasi.";


            setError(
                message
            );


        } finally {

            setLoading(false);

        }

    };


    // =========================================================
    // REFRESH KELAS GURU
    // =========================================================

    const refreshKelasSaya = async () => {

        try {

            const response =
                await api.get(
                    "/kelas-saya"
                );


            const kelasSayaBaru =
                getArrayData(
                    response
                );


            setData(prev => {

                // Ambil jurusan dari response baru
                const jurusanBaru =
                    kelasSayaBaru
                        .map(
                            kelas =>
                                kelas?.jurusan
                        )
                        .filter(Boolean);


                // Kalau response baru punya jurusan,
                // gunakan jurusan baru.
                // Kalau tidak punya, jangan hapus jurusan lama.
                const jurusanFinal =
                    jurusanBaru.length > 0
                        ? jurusanBaru
                        : prev.jurusan;


                return {

                    ...prev,

                    kelasSaya:
                        kelasSayaBaru,

                    kelas:
                        kelasSayaBaru,

                    jurusan:
                        jurusanFinal,

                    dashboard: {

                        ...(prev.dashboard || {}),

                        kelas:
                            kelasSayaBaru

                    }

                };

            });


            return kelasSayaBaru;


        } catch (error) {

            console.error(
                "Gagal mengambil kelas guru:",
                error?.response?.data ||
                error
            );


            // JANGAN menghapus jurusan
            // hanya karena refresh kelas gagal.

            throw error;

        }

    };


    // =========================================================
    // REFRESH SISWA GURU
    // =========================================================

    const refreshSiswaGuru = async () => {

        try {

            const response =
                await api.get(
                    "/guru/siswa"
                );


            const siswa =
                getArrayData(
                    response
                );


            setData(prev => ({

                ...prev,

                siswa

            }));


            return siswa;


        } catch (error) {

            console.error(
                "Gagal mengambil siswa guru:",
                error?.response?.data ||
                error
            );


            throw error;

        }

    };


    // =========================================================
    // REFRESH KELAS SISWA
    // =========================================================

    const refreshKelasSiswa = async () => {

        try {

            const response =
                await api.get(
                    "/kelas-siswa"
                );


            const kelasSaya =
                getObjectData(
                    response
                );


            const siswa =
                Array.isArray(
                    kelasSaya?.siswa
                )
                    ? kelasSaya.siswa
                    : [];


            const guru =
                kelasSaya?.guru
                    ? [kelasSaya.guru]
                    : [];


            const jurusan =
                kelasSaya?.jurusan
                    ? [kelasSaya.jurusan]
                    : [];


            setData(prev => ({

                ...prev,

                kelasSaya:
                    kelasSaya
                        ? [kelasSaya]
                        : [],

                kelas:
                    kelasSaya
                        ? [kelasSaya]
                        : [],

                siswa,

                guru,

                jurusan

            }));


            return kelasSaya;


        } catch (error) {

            console.error(
                "Gagal mengambil kelas siswa:",
                error?.response?.data ||
                error
            );


            throw error;

        }

    };


    // =========================================================
    // REFRESH KELAS
    // =========================================================

    const refreshKelas = async () => {

        if (
            role === "siswa"
        ) {

            return refreshKelasSiswa();

        }


        if (
            role === "guru"
        ) {

            return refreshKelasSaya();

        }


        const response =
            await api.get(
                "/kelas"
            );


        const kelas =
            getArrayData(
                response
            );


        setData(prev => ({

            ...prev,

            kelas

        }));


        return kelas;

    };


    // =========================================================
    // REFRESH PROFILE
    // =========================================================

    const refreshProfile = async () => {

        const response =
            await api.get(
                "/profile"
            );


        const profile =
            getObjectData(
                response
            );


        const currentRole =
            getUserRole(
                response
            );


        setRole(
            currentRole
        );


        setData(prev => ({

            ...prev,

            profile

        }));


        return profile;

    };


    // =========================================================
    // REFRESH DASHBOARD
    // =========================================================

    const refreshDashboard = async () => {

        const response =
            await api.get(
                "/dashboard"
            );


        const dashboard =
            response?.data || {};


        setData(prev => ({

            ...prev,

            dashboard: {

                ...dashboard,

                ...(role === "guru"
                    ? {

                        kelas:
                            prev.kelasSaya || []

                    }
                    : {})

            }

        }));


        return dashboard;

    };


    // =========================================================
    // REFRESH SEMESTER
    // =========================================================

    const refreshSemester = async () => {

        const response =
            await api.get(
                "/semester"
            );


        const semester =
            getArrayData(
                response
            );


        setData(prev => ({

            ...prev,

            semester

        }));


        return semester;

    };


    // =========================================================
    // REFRESH HARI LIBUR
    // =========================================================

    const refreshHariLibur = async () => {

        const response =
            await api.get(
                "/hari-libur"
            );


        const hariLibur =
            getArrayData(
                response
            );


        setData(prev => ({

            ...prev,

            hariLibur

        }));


        return hariLibur;

    };


    // =========================================================
    // REFRESH SEKOLAH
    // =========================================================

    const refreshSekolah = async () => {

        const response =
            await api.get(
                "/sekolah-setting"
            );


        const sekolah =
            getObjectData(
                response
            );


        setData(prev => ({

            ...prev,

            sekolah

        }));


        return sekolah;

    };


    // =========================================================
    // REFRESH SISWA
    // =========================================================

    const refreshSiswa = async () => {

        if (
            role === "siswa"
        ) {

            return refreshKelasSiswa();

        }


        if (
            role === "guru"
        ) {

            return refreshSiswaGuru();

        }


        const response =
            await api.get(
                "/siswa"
            );


        const siswa =
            getArrayData(
                response
            );


        setData(prev => ({

            ...prev,

            siswa

        }));


        return siswa;

    };


    // =========================================================
    // REFRESH GURU
    // =========================================================

    const refreshGuru = async () => {

        if (
            role === "guru" ||
            role === "siswa"
        ) {

            return [];

        }


        const response =
            await api.get(
                "/guru"
            );


        const guru =
            getArrayData(
                response
            );


        setData(prev => ({

            ...prev,

            guru

        }));


        return guru;

    };


    // =========================================================
    // REFRESH JURUSAN
    // =========================================================

    const refreshJurusan = async () => {

        if (
            role === "guru" ||
            role === "siswa"
        ) {

            return data.jurusan || [];

        }


        const response =
            await api.get(
                "/jurusan"
            );


        const jurusan =
            getArrayData(
                response
            );


        setData(prev => ({

            ...prev,

            jurusan

        }));


        return jurusan;

    };


    // =========================================================
    // INITIAL LOAD
    // =========================================================

    useEffect(() => {

        loadAppData();

    }, []);


    // =========================================================
    // PROVIDER
    // =========================================================

    return (

        <AppDataContext.Provider
            value={{

                data,

                role,

                loading,

                error,

                refreshSiswa,

                refreshSiswaGuru,

                refreshGuru,

                refreshJurusan,

                refreshKelas,

                refreshKelasSaya,

                refreshKelasSiswa,

                refreshSemester,

                refreshHariLibur,

                refreshDashboard,

                refreshSekolah,

                refreshProfile,

                reload:
                    loadAppData

            }}
        >

            {children}

        </AppDataContext.Provider>

    );

}


// =============================================================
// HOOK
// =============================================================

export function useAppData() {

    const context =
        useContext(
            AppDataContext
        );


    if (!context) {

        throw new Error(
            "useAppData harus digunakan di dalam AppDataProvider"
        );

    }


    return context;

}