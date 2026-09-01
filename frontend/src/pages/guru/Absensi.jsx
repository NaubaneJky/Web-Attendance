import { useEffect, useMemo, useState } from "react";
import axios from "axios";

import {
    motion,
    AnimatePresence
} from "framer-motion";

import {
    useAppData
} from "../../context/AppDataContext";

import {
    FaClipboardList,
    FaTimes,
    FaCheck,
    FaBan,
    FaDownload,
    FaFileAlt,
    FaImage,
    FaClock,
    FaArrowRight,
    FaCalendarAlt,
    FaUserCheck,
    FaUserTimes,
    FaUserClock,
    FaUserInjured,
    FaUser,
    FaChevronRight,
    FaExternalLinkAlt,
    FaUmbrellaBeach
} from "react-icons/fa";

import "../../css/guru/absensi.css";


const API_URL = "http://localhost:8000/api";
const STORAGE_URL = "http://localhost:8000/storage";
const SERVER_URL = "http://localhost:8000";


function Absensi() {

    // =====================================================
    // STATE
    // =====================================================

    const [absensi, setAbsensi] = useState([]);

    // FIX: simpan summary yang dikirim backend (authoritative),
    // bukan dihitung ulang manual di frontend.
    const [summary, setSummary] = useState(null);

    const [permohonan, setPermohonan] = useState([]);

    const [loading, setLoading] = useState(true);

    const [loadingPermohonan, setLoadingPermohonan] =
        useState(false);

    const [loadingSetting, setLoadingSetting] =
        useState(true);

    const [selectedStatus, setSelectedStatus] =
        useState("hadir");

    const [showPermohonan, setShowPermohonan] =
        useState(false);

    const [selectedPermohonan, setSelectedPermohonan] =
        useState(null);

    const [processingId, setProcessingId] =
        useState(null);

    const [previewFile, setPreviewFile] =
        useState(null);

    const [currentTime, setCurrentTime] =
        useState(new Date());

    const [sekolahSetting, setSekolahSetting] =
        useState(null);


    // =====================================================
    // TOKEN
    // =====================================================

    const token =
        localStorage.getItem("token");


    const axiosConfig = {
        headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json"
        }
    };


    // =====================================================
    // APP DATA
    // =====================================================

    const {
        data,
        loading: appDataLoading
    } = useAppData();


    // =====================================================
    // DATA KELAS (hanya dipakai untuk header nama kelas,
    // TIDAK dipakai lagi untuk menghitung statistik)
    // =====================================================

    const kelasData =
        Array.isArray(data?.kelas)
            ? data.kelas
            : [];


    const kelasSaya =
        useMemo(() => {

            if (
                !Array.isArray(kelasData) ||
                kelasData.length === 0
            ) {
                return null;
            }

            return kelasData[0];

        }, [kelasData]);


    // =====================================================
    // CLOCK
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
    // TANGGAL
    // =====================================================

    const tanggalSekarang =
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
    // JAM
    // =====================================================

    const jamSekarang =
        currentTime.toLocaleTimeString(
            "id-ID",
            {
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit"
            }
        );


    // =====================================================
    // TANGGAL KEY
    // =====================================================

    const tanggalKeyHariIni =
        useMemo(() => {

            const year =
                currentTime.getFullYear();

            const month =
                String(
                    currentTime.getMonth() + 1
                ).padStart(2, "0");

            const day =
                String(
                    currentTime.getDate()
                ).padStart(2, "0");

            return `${year}-${month}-${day}`;

        }, [currentTime]);


    // =====================================================
    // HARI
    // =====================================================

    const hariDalamMinggu =
        currentTime.getDay();


    const isHariMinggu =
        hariDalamMinggu === 0;


    // =====================================================
    // NAMA HARI SETTING
    // =====================================================

    const namaHariSetting =
        useMemo(() => {

            const hari = [
                "minggu",
                "senin",
                "selasa",
                "rabu",
                "kamis",
                "jumat",
                "sabtu"
            ];

            return hari[hariDalamMinggu];

        }, [hariDalamMinggu]);


    // =====================================================
    // CEK HARI SEKOLAH
    // =====================================================

    const hariSekolahAktif =
        useMemo(() => {

            if (!sekolahSetting) {
                return true;
            }

            const value =
                sekolahSetting?.[
                    namaHariSetting
                ];

            if (
                value === undefined ||
                value === null
            ) {
                return true;
            }

            return (
                value === true ||
                value === 1 ||
                value === "1"
            );

        }, [
            sekolahSetting,
            namaHariSetting
        ]);


    // =====================================================
    // STATUS LIBUR
    // =====================================================

    const isHariLibur =
        !hariSekolahAktif;


    // =====================================================
    // NORMALIZE STATUS
    // =====================================================

    const normalizeStatus =
        (status) => {

            if (!status) {
                return "";
            }

            return status
                .toString()
                .toLowerCase()
                .trim()
                .replace(/\s+/g, "_");

        };


    // =====================================================
    // FETCH SETTING SEKOLAH
    // =====================================================

    const fetchSekolahSetting =
        async () => {

            try {

                setLoadingSetting(true);

                const response =
                    await axios.get(
                        `${API_URL}/sekolah-setting`,
                        axiosConfig
                    );

                const responseData =
                    response?.data;

                const setting =
                    responseData?.data ||
                    null;

                setSekolahSetting(
                    setting
                );

            } catch (error) {

                console.error(
                    "Gagal mengambil setting sekolah:",
                    error
                );

                setSekolahSetting(null);

            } finally {

                setLoadingSetting(false);

            }

        };


    // =====================================================
    // FETCH ABSENSI
    // =====================================================

    const fetchAbsensi =
        async () => {

            try {

                setLoading(true);

                const response =
                    await axios.get(
                        `${API_URL}/absensi/guru`,
                        {
                            ...axiosConfig,
                            // FIX: kirim tanggal eksplisit supaya
                            // frontend & backend pasti mengacu ke
                            // tanggal "hari ini" yang sama persis
                            // (menghindari selisih timezone antara
                            // jam browser dan jam server).
                            params: {
                                tanggal: tanggalKeyHariIni
                            }
                        }
                    );

                const responseData =
                    response?.data;

                const result =
                    Array.isArray(responseData)
                        ? responseData
                        : Array.isArray(
                            responseData?.data
                        )
                            ? responseData.data
                            : [];

                setAbsensi(result);

                // FIX: simpan summary asli dari backend, ini yang
                // jadi acuan angka di kartu statistik.
                setSummary(
                    responseData?.summary || null
                );

            } catch (error) {

                console.error(
                    "Gagal mengambil data absensi guru:",
                    error
                );

                console.error(
                    "Response:",
                    error?.response?.data
                );

                setAbsensi([]);
                setSummary(null);

            } finally {

                setLoading(false);

            }

        };


    // =====================================================
    // FETCH PERMOHONAN
    // =====================================================

    const fetchPermohonan =
        async () => {

            try {

                setLoadingPermohonan(true);

                const response =
                    await axios.get(
                        `${API_URL}/izin-sakit-pending`,
                        axiosConfig
                    );

                const responseData =
                    response?.data;

                const result =
                    Array.isArray(responseData)
                        ? responseData
                        : Array.isArray(
                            responseData?.data
                        )
                            ? responseData.data
                            : [];

                setPermohonan(result);

            } catch (error) {

                console.error(
                    "Gagal mengambil permohonan:",
                    error
                );

                setPermohonan([]);

            } finally {

                setLoadingPermohonan(false);

            }

        };


    // =====================================================
    // LOAD
    // =====================================================

    useEffect(() => {

        if (appDataLoading) {
            return;
        }

        const loadData =
            async () => {

                await Promise.all([
                    fetchSekolahSetting(),
                    fetchAbsensi(),
                    fetchPermohonan()
                ]);

            };

        loadData();

        // FIX: refetch juga saat tanggal (hari) berganti,
        // supaya data tidak "nyangkut" di tanggal kemarin.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [appDataLoading, tanggalKeyHariIni]);


    // =====================================================
    // PARSE JAM SETTING
    // =====================================================

    const parseTimeToMinutes =
        (time) => {

            if (!time) {
                return null;
            }

            const value =
                time
                    .toString()
                    .trim();

            const parts =
                value.split(":");

            if (parts.length < 2) {
                return null;
            }

            const hour =
                Number(parts[0]);

            const minute =
                Number(parts[1]);

            if (
                Number.isNaN(hour) ||
                Number.isNaN(minute)
            ) {
                return null;
            }

            return (
                hour * 60 +
                minute
            );

        };


    // =====================================================
    // JAM SEKARANG DALAM MENIT
    // =====================================================

    const currentMinutes =
        currentTime.getHours() * 60 +
        currentTime.getMinutes();


    // =====================================================
    // JAM PULANG
    // =====================================================

    const jamPulangMinutes =
        parseTimeToMinutes(
            sekolahSetting?.jam_pulang
        );


    // =====================================================
    // SUDAH LEWAT JAM PULANG
    //
    // FIX: nilai ini SEKARANG HANYA dipakai untuk tampilan
    // badge ("Absensi Ditutup" dsb), TIDAK dipakai lagi untuk
    // menghitung status/summary siswa. Sumber kebenaran status
    // & jumlah tiap kategori sepenuhnya dari backend (`summary`
    // dan `item.status`), supaya tidak ada risiko selisih jam
    // antara device guru dan server.
    // =====================================================

    const sudahJamPulang =
        useMemo(() => {

            if (
                jamPulangMinutes === null
            ) {
                return false;
            }

            return (
                currentMinutes >=
                jamPulangMinutes
            );

        }, [
            currentMinutes,
            jamPulangMinutes
        ]);


    // =====================================================
    // DATA HARI INI
    // =====================================================

    const dataHariIni =
        useMemo(() => {

            return absensi.filter(
                (item) => {

                    const tanggal =
                        item?.tanggal ||
                        item?.date ||
                        item?.created_at;

                    if (!tanggal) {
                        return true;
                    }

                    return (
                        tanggal
                            .toString()
                            .substring(0, 10)
                        ===
                        tanggalKeyHariIni
                    );

                }
            );

        }, [
            absensi,
            tanggalKeyHariIni
        ]);


    // =====================================================
    // STATISTIK
    //
    // FIX: sekarang diambil LANGSUNG dari `summary` backend,
    // bukan dihitung ulang dari daftar siswa 1 kelas + jam
    // browser. "Hadir" digabung dari hadir + terlambat supaya
    // sama seperti sebelumnya (1 kartu "Hadir").
    // =====================================================

    const statistik =
        useMemo(() => {

            if (!summary) {

                return {
                    hadir: 0,
                    sakit: 0,
                    izin: 0,
                    alpha: 0,
                    belumAbsen: 0
                };

            }

            return {

                hadir:
                    (summary.hadir || 0) +
                    (summary.terlambat || 0),

                sakit:
                    summary.sakit || 0,

                izin:
                    summary.izin || 0,

                alpha:
                    summary.alpa || 0,

                belumAbsen:
                    summary.belum_absen || 0

            };

        }, [summary]);


    // =====================================================
    // NAMA SISWA
    // =====================================================

    const getNamaSiswa =
        (item) => {

            return (

                item?.siswa?.nama_lengkap ||

                item?.siswa?.nama_siswa ||

                item?.siswa?.nama ||

                item?.siswa?.user?.nama_lengkap ||

                item?.siswa?.user?.name ||

                item?.student?.nama_lengkap ||

                item?.student?.nama_siswa ||

                item?.student?.nama ||

                item?.student?.user?.nama_lengkap ||

                item?.student?.user?.name ||

                item?.nama_lengkap ||

                item?.nama_siswa ||

                item?.nama ||

                item?.user?.nama_lengkap ||

                item?.user?.name ||

                "-"

            );

        };


    // =====================================================
    // NIS
    // =====================================================

    const getNis =
        (item) => {

            return (

                item?.siswa?.nis ||

                item?.siswa?.NIS ||

                item?.student?.nis ||

                item?.student?.NIS ||

                item?.nis ||

                item?.NIS ||

                "-"

            );

        };


    // =====================================================
    // KELAS OBJECT
    // =====================================================

    const getKelasObject =
        (item) => {

            return (

                item?.siswa?.kelas ||

                item?.student?.kelas ||

                item?.kelas ||

                item?.siswa?.class ||

                item?.student?.class ||

                item?.class ||

                null

            );

        };


    // =====================================================
    // NAMA KELAS
    // =====================================================

    const buildNamaKelas =
        (kelas) => {

            if (
                !kelas ||
                typeof kelas !== "object"
            ) {
                return "";
            }

            const grade =
                kelas?.grade ||
                kelas?.tingkat ||
                kelas?.tingkat_kelas ||
                "";

            const jurusan =
                kelas?.jurusan ||
                null;

            const kodeJurusan =
                jurusan?.kode_jurusan ||
                jurusan?.kode ||
                kelas?.kode_jurusan ||
                kelas?.kode ||
                "";

            const nomor =
                kelas?.nomor_kelas ||
                kelas?.nomor ||
                kelas?.no_kelas ||
                kelas?.nomorKelas ||
                "";

            return [
                grade,
                kodeJurusan,
                nomor
            ]
                .filter(Boolean)
                .join(" ")
                .trim();

        };


    const getNamaKelas =
        (item = null) => {

            const kelas =
                item
                    ? getKelasObject(item)
                    : kelasSaya;

            if (!kelas) {

                if (item) {

                    return (
                        item?.nama_kelas ||
                        item?.kelas_nama ||
                        item?.class_name ||
                        item?.kelas ||
                        "-"
                    );

                }

                return "-";

            }

            if (
                typeof kelas === "string"
            ) {
                return kelas;
            }

            const namaSingkat =
                buildNamaKelas(kelas);

            if (namaSingkat) {
                return namaSingkat;
            }

            return (
                kelas?.nama_kelas ||
                kelas?.nama ||
                kelas?.name ||
                "-"
            );

        };


    // =====================================================
    // JURUSAN
    // =====================================================

    const getNamaJurusan =
        (item = null) => {

            const kelas =
                item
                    ? getKelasObject(item)
                    : kelasSaya;

            const jurusan =
                kelas?.jurusan ||
                item?.jurusan ||
                item?.siswa?.jurusan ||
                item?.student?.jurusan ||
                null;

            if (jurusan) {

                return (
                    jurusan?.nama_jurusan ||
                    jurusan?.nama ||
                    jurusan?.namaJurusan ||
                    jurusan?.kode_jurusan ||
                    jurusan?.kode ||
                    "-"
                );

            }

            return (
                kelas?.nama_jurusan ||
                kelas?.namaJurusan ||
                kelas?.kode_jurusan ||
                kelas?.kodeJurusan ||
                item?.nama_jurusan ||
                item?.namaJurusan ||
                item?.kode_jurusan ||
                item?.kodeJurusan ||
                "-"
            );

        };


    // =====================================================
    // KELAS HEADER
    // =====================================================

    const kelasHeader =
        useMemo(() => {

            if (kelasSaya) {
                return kelasSaya;
            }

            const sumberData =
                dataHariIni.length > 0
                    ? dataHariIni
                    : absensi;

            const itemDenganKelas =
                sumberData.find(
                    (item) => {

                        return (
                            getKelasObject(item) ||
                            item?.nama_kelas ||
                            item?.kelas_nama ||
                            item?.class_name
                        );

                    }
                );

            return itemDenganKelas || null;

        }, [
            kelasSaya,
            dataHariIni,
            absensi
        ]);


    // =====================================================
    // FOTO SISWA
    // =====================================================

    const getFotoSiswa =
        (item) => {

            const siswa =
                item?.siswa ||
                item?.student ||
                item;

            const foto =
                siswa?.foto_profil ||

                siswa?.foto_siswa ||

                siswa?.foto ||

                siswa?.foto_url ||

                siswa?.foto_profil_url ||

                siswa?.profile_photo ||

                siswa?.profile_picture ||

                siswa?.profile_photo_url ||

                siswa?.avatar ||

                siswa?.gambar ||

                siswa?.user?.foto_profil ||

                siswa?.user?.foto ||

                siswa?.user?.foto_url ||

                siswa?.user?.foto_profil_url ||

                siswa?.user?.profile_photo ||

                siswa?.user?.profile_picture ||

                siswa?.user?.profile_photo_url ||

                siswa?.user?.avatar ||

                siswa?.user?.gambar ||

                null;


            if (!foto) {
                return null;
            }


            const fotoString =
                String(foto).trim();


            if (!fotoString) {
                return null;
            }


            if (
                fotoString.startsWith(
                    "http://"
                ) ||
                fotoString.startsWith(
                    "https://"
                )
            ) {

                return fotoString;

            }


            if (
                fotoString.startsWith(
                    "/storage/"
                )
            ) {

                return (
                    `${SERVER_URL}${fotoString}`
                );

            }


            if (
                fotoString.startsWith(
                    "storage/"
                )
            ) {

                return (
                    `${SERVER_URL}/${fotoString}`
                );

            }


            if (
                fotoString.startsWith(
                    "/public/storage/"
                )
            ) {

                return (
                    `${SERVER_URL}${fotoString.replace(
                        "/public",
                        ""
                    )}`
                );

            }


            if (
                fotoString.startsWith(
                    "public/storage/"
                )
            ) {

                return (
                    `${SERVER_URL}/${fotoString.replace(
                        "public/",
                        ""
                    )}`
                );

            }


            if (
                fotoString.startsWith("/")
            ) {

                return (
                    `${SERVER_URL}${fotoString}`
                );

            }


            return (
                `${STORAGE_URL}/${fotoString}`
            );

        };


    // =====================================================
    // AVATAR
    // =====================================================

    const renderAvatar =
        (
            item,
            className = "absensi-avatar"
        ) => {

            const nama =
                getNamaSiswa(item);

            const foto =
                getFotoSiswa(item);

            const initial =
                nama && nama !== "-"
                    ? nama
                        .charAt(0)
                        .toUpperCase()
                    : "?";


            if (foto) {

                return (

                    <div
                        className={`${className} absensi-avatar-wrap`}
                    >

                        <img
                            src={foto}
                            alt={nama}
                            className="absensi-avatar-img"
                            onError={(e) => {

                                console.error(
                                    "Foto siswa gagal dimuat:",
                                    foto
                                );

                                e.currentTarget.style.display =
                                    "none";

                                const fallback =
                                    e.currentTarget
                                        .parentElement
                                        ?.querySelector(
                                            ".absensi-avatar-fallback"
                                        );

                                if (fallback) {

                                    fallback.style.display =
                                        "flex";

                                }

                            }}
                        />


                        <span
                            className="absensi-avatar-fallback"
                            style={{
                                display: "none"
                            }}
                        >
                            {initial}
                        </span>

                    </div>

                );

            }


            return (

                <div
                    className={`${className} absensi-avatar-fallback`}
                >
                    {initial}
                </div>

            );

        };


    // =====================================================
    // FORMAT STATUS
    // =====================================================

    const formatStatus =
        (status) => {

            switch (
                normalizeStatus(status)
            ) {

                case "hadir":
                    return "Hadir";

                case "terlambat":
                    return "Terlambat";

                case "sakit":
                    return "Sakit";

                case "pulang_sakit":
                    return "Sakit Pulang";

                case "izin":
                    return "Izin";

                case "pulang_izin":
                    return "Izin Pulang";

                case "alpa":
                case "alpha":
                    return "Alpha";

                case "belum_absen":
                    return "Belum Absen";

                default:
                    return status || "-";

            }

        };


    // =====================================================
    // DATA SISWA SESUAI STATUS
    //
    // FIX: sekarang filter LANGSUNG memakai `item.status` yang
    // sudah final dari backend (backend sudah menghitung status
    // "belum_absen" vs "alpa" berdasarkan jam server yang benar,
    // dan sudah mencakup semua kelas guru). Tidak ada lagi logic
    // "belum absen dari kelas pertama saja" atau "alpha otomatis
    // versi frontend".
    // =====================================================

    const siswaDenganStatus =
        useMemo(() => {

            if (!selectedStatus) {
                return [];
            }

            return dataHariIni.filter(
                (item) => {

                    const status =
                        normalizeStatus(
                            item?.status
                        );


                    if (
                        selectedStatus ===
                        "hadir"
                    ) {

                        return (
                            status === "hadir" ||
                            status === "terlambat"
                        );

                    }


                    if (
                        selectedStatus ===
                        "sakit"
                    ) {

                        return (
                            status === "sakit" ||
                            status === "pulang_sakit"
                        );

                    }


                    if (
                        selectedStatus ===
                        "izin"
                    ) {

                        return (
                            status === "izin" ||
                            status === "pulang_izin"
                        );

                    }


                    if (
                        selectedStatus ===
                        "alpa"
                    ) {

                        return (
                            status === "alpa" ||
                            status === "alpha"
                        );

                    }


                    if (
                        selectedStatus ===
                        "belum_absen"
                    ) {

                        return (
                            status === "belum_absen"
                        );

                    }


                    return false;

                }
            );

        }, [
            selectedStatus,
            dataHariIni
        ]);


    // =====================================================
    // JENIS PERMOHONAN
    // =====================================================

    const getJenisPermohonan =
        (item) => {

            const jenis =
                normalizeStatus(
                    item?.jenis ||
                    item?.tipe ||
                    item?.jenis_izin ||
                    item?.status
                );

            return jenis.includes("sakit")
                ? "sakit"
                : "izin";

        };


    const formatJenisPermohonan =
        (item) => {

            return (
                getJenisPermohonan(item) === "sakit"
            )
                ? "Sakit"
                : "Izin";

        };


    // =====================================================
    // BUKA STATUS
    // =====================================================

    const bukaStatus =
        (status) => {

            setSelectedStatus(status);

            setShowPermohonan(false);

            setSelectedPermohonan(null);

        };


    // =====================================================
    // BUKA PERMOHONAN
    // =====================================================

    const bukaPermohonan =
        async () => {

            setSelectedStatus(null);

            setShowPermohonan(true);

            setSelectedPermohonan(null);

            await fetchPermohonan();

        };


    // =====================================================
    // DETAIL PERMOHONAN
    // =====================================================

    const bukaDetailPermohonan =
        (item) => {

            setSelectedPermohonan(item);

        };


    const tutupModalPermohonan =
        () => {

            if (processingId) {
                return;
            }

            setSelectedPermohonan(null);

        };


    // =====================================================
    // FILE URL
    // =====================================================

    const getFileUrl =
        (file) => {

            if (!file) {
                return null;
            }

            const fileString =
                file
                    .toString()
                    .trim();


            if (
                fileString.startsWith(
                    "http://"
                ) ||
                fileString.startsWith(
                    "https://"
                )
            ) {

                return fileString;

            }


            if (
                fileString.startsWith(
                    "/storage/"
                )
            ) {

                return (
                    `${SERVER_URL}${fileString}`
                );

            }


            if (
                fileString.startsWith(
                    "storage/"
                )
            ) {

                return (
                    `${SERVER_URL}/${fileString}`
                );

            }


            if (
                fileString.startsWith("/")
            ) {

                return (
                    `${SERVER_URL}${fileString}`
                );

            }


            return (
                `${STORAGE_URL}/${fileString}`
            );

        };


    // =====================================================
    // GET FILE
    // =====================================================

    const getFile =
        (item) => {

            return (
                item?.file_surat ||
                item?.surat ||
                item?.file ||
                item?.lampiran ||
                item?.attachment ||
                null
            );

        };


    // =====================================================
    // FILE NAME
    // =====================================================

    const getFileName =
        (file) => {

            if (!file) {
                return "Dokumen";
            }

            const clean =
                file
                    .toString()
                    .split("?")[0];

            const parts =
                clean.split("/");

            return (
                parts[parts.length - 1] ||
                "Dokumen"
            );

        };


    // =====================================================
    // EXTENSION
    // =====================================================

    const getFileExtension =
        (file) => {

            if (!file) {
                return "";
            }

            const name =
                getFileName(file);

            const parts =
                name.split(".");

            if (parts.length < 2) {
                return "";
            }

            return parts[
                parts.length - 1
            ].toLowerCase();

        };


    // =====================================================
    // IMAGE
    // =====================================================

    const isImageFile =
        (file) => {

            return [
                "jpg",
                "jpeg",
                "png",
                "webp",
                "gif"
            ].includes(
                getFileExtension(file)
            );

        };


    // =====================================================
    // PDF
    // =====================================================

    const isPdfFile =
        (file) => {

            return (
                getFileExtension(file) ===
                "pdf"
            );

        };


    // =====================================================
    // DOWNLOAD FILE
    // =====================================================

    const downloadFile =
        async (file) => {

            try {

                const url =
                    getFileUrl(file);

                if (!url) {
                    return;
                }

                const response =
                    await axios.get(
                        url,
                        {
                            responseType: "blob"
                        }
                    );

                const blobUrl =
                    window.URL.createObjectURL(
                        response.data
                    );

                const link =
                    document.createElement("a");

                link.href =
                    blobUrl;

                link.download =
                    getFileName(file);

                document.body.appendChild(
                    link
                );

                link.click();

                link.remove();

                window.URL.revokeObjectURL(
                    blobUrl
                );

            } catch (error) {

                console.error(
                    "Gagal download file:",
                    error
                );

                alert(
                    "File gagal diunduh."
                );

            }

        };


    // =====================================================
    // FILE CLICK
    // =====================================================

    const handleFileClick =
        (file) => {

            if (!file) {
                return;
            }

            if (
                isImageFile(file) ||
                isPdfFile(file)
            ) {

                setPreviewFile(file);

                return;

            }

            downloadFile(file);

        };


    // =====================================================
    // APPROVE
    // =====================================================

    const approvePermohonan =
        async (id) => {

            try {

                setProcessingId(id);

                await axios.put(
                    `${API_URL}/izin-sakit/${id}/approve`,
                    {},
                    axiosConfig
                );

                alert(
                    "Permohonan berhasil disetujui."
                );

                setSelectedPermohonan(null);

                await fetchPermohonan();

                await fetchAbsensi();

            } catch (error) {

                console.error(
                    "Gagal approve:",
                    error
                );

                alert(
                    error?.response?.data?.message ||
                    "Gagal menyetujui permohonan."
                );

            } finally {

                setProcessingId(null);

            }

        };


    // =====================================================
    // TOLAK
    // =====================================================

    const tolakPermohonan =
        async (id) => {

            try {

                setProcessingId(id);

                await axios.put(
                    `${API_URL}/izin-sakit/${id}/tolak`,
                    {},
                    axiosConfig
                );

                alert(
                    "Permohonan berhasil ditolak."
                );

                setSelectedPermohonan(null);

                await fetchPermohonan();

            } catch (error) {

                console.error(
                    "Gagal menolak:",
                    error
                );

                alert(
                    error?.response?.data?.message ||
                    "Gagal menolak permohonan."
                );

            } finally {

                setProcessingId(null);

            }

        };


    // =====================================================
    // FORMAT DATETIME
    // =====================================================

    const formatDateTime =
        (date) => {

            if (!date) {
                return "-";
            }

            const d =
                new Date(date);

            if (
                Number.isNaN(
                    d.getTime()
                )
            ) {
                return date;
            }

            return d.toLocaleString(
                "id-ID",
                {
                    weekday: "long",
                    day: "2-digit",
                    month: "long",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit"
                }
            );

        };


    // =====================================================
    // FORMAT JAM
    // =====================================================

    const formatJam =
        (time) => {

            if (!time) {
                return "-";
            }

            const d =
                new Date(time);

            if (
                Number.isNaN(
                    d.getTime()
                )
            ) {
                return time;
            }

            return d.toLocaleTimeString(
                "id-ID",
                {
                    hour: "2-digit",
                    minute: "2-digit"
                }
            );

        };


    // =====================================================
    // JUDUL DETAIL
    // =====================================================

    const getDetailTitle =
        () => {

            if (showPermohonan) {
                return "Permohonan Izin & Sakit";
            }

            if (
                selectedStatus ===
                "belum_absen"
            ) {
                return "Siswa Belum Absen";
            }

            if (
                selectedStatus ===
                "alpa"
            ) {
                return "Siswa Alpha";
            }

            return `Siswa ${formatStatus(
                selectedStatus
            )}`;

        };


    // =====================================================
    // DESKRIPSI DETAIL
    // =====================================================

    const getDetailDescription =
        () => {

            if (showPermohonan) {
                return "Daftar pengajuan yang menunggu persetujuan";
            }

            if (
                selectedStatus ===
                "belum_absen"
            ) {
                return "Daftar siswa yang belum melakukan absensi sebelum jam pulang";
            }

            if (
                selectedStatus ===
                "alpa"
            ) {

                if (sudahJamPulang) {

                    return "Siswa yang tidak melakukan absensi sampai jam pulang";

                }

                return "Siswa yang tercatat alpha hari ini";

            }

            return `Daftar siswa dengan status ${formatStatus(
                selectedStatus
            ).toLowerCase()} hari ini`;

        };


    // =====================================================
    // RENDER
    // =====================================================

    return (

        <div className="absensi-guru-page">


            {/* =================================================
                HEADER
            ================================================= */}

            <div className="absensi-page-header">

                <div className="absensi-heading">

                    <div>

                        <span className="kelas-label">
                            Kelas
                        </span>

                        <h2>
                            {kelasHeader
                                ? getNamaKelas(
                                    kelasHeader
                                )
                                : "-"}
                        </h2>

                        <p>
                            {kelasHeader
                                ? getNamaJurusan(
                                    kelasHeader
                                )
                                : "-"}
                        </p>

                    </div>

                </div>


                <div className="absensi-header-actions">

                    <div className="absensi-datetime">

                        <div className="datetime-icon">
                            <FaCalendarAlt />
                        </div>

                        <div className="datetime-content">

                            <span>
                                {tanggalSekarang}
                            </span>

                            <strong>
                                {jamSekarang} WIB
                            </strong>

                        </div>

                    </div>


                    <button
                        type="button"
                        className="btn-permohonan"
                        onClick={bukaPermohonan}
                    >

                        <FaClipboardList />

                        <span>
                            Permohonan
                        </span>

                        {permohonan.length > 0 && (

                            <span className="badge-permohonan">
                                {permohonan.length}
                            </span>

                        )}

                    </button>

                </div>

            </div>


            {/* =================================================
                LIBUR
            ================================================= */}

            {isHariLibur && (

                <motion.div
                    className="absensi-empty-state"
                    initial={{
                        opacity: 0,
                        y: 20
                    }}
                    animate={{
                        opacity: 1,
                        y: 0
                    }}
                >

                    <div className="empty-success-icon">

                        <FaUmbrellaBeach />

                    </div>

                    <h3>
                        Hari Libur
                    </h3>

                    <p>
                        Hari ini tidak ada kegiatan absensi.
                    </p>

                    {sekolahSetting?.nama_sekolah && (

                        <small>
                            {sekolahSetting.nama_sekolah}
                        </small>

                    )}

                </motion.div>

            )}


            {/* =================================================
                ABSENSI
            ================================================= */}

            {!isHariLibur && (

                <>

                    {/* =================================================
                        INFO JAM SEKOLAH
                    ================================================= */}

                    <div
                        className="absensi-page-header"
                        style={{
                            marginBottom: "20px"
                        }}
                    >

                        <div className="absensi-heading">

                            <div>

                                <span className="kelas-label">
                                    Jadwal Absensi
                                </span>

                                <h2>
                                    {sekolahSetting?.jam_masuk ||
                                        "--:--"}
                                    {" - "}
                                    {sekolahSetting?.jam_pulang ||
                                        "--:--"}
                                </h2>

                                <p>
                                    Batas terlambat:{" "}
                                    {sekolahSetting?.batas_terlambat ||
                                        "--:--"}
                                </p>

                            </div>

                        </div>


                        <div>

                            {sudahJamPulang ? (

                                <span className="status-badge status-alpha">

                                    <span className="status-dot"></span>

                                    Absensi Ditutup

                                </span>

                            ) : (

                                <span className="status-badge status-hadir">

                                    <span className="status-dot"></span>

                                    Absensi Berlangsung

                                </span>

                            )}

                        </div>

                    </div>


                    {/* =================================================
                        STATISTIK
                    ================================================= */}

                    <motion.div
                        className="statistik-grid"
                        layout
                    >

                        {/* HADIR */}

                        <motion.button
                            layout
                            type="button"
                            className={`stat-card stat-hadir ${
                                selectedStatus === "hadir"
                                    ? "active"
                                    : ""
                            }`}
                            onClick={() =>
                                bukaStatus("hadir")
                            }
                        >

                            <div className="stat-card-icon">
                                <FaUserCheck />
                            </div>

                            <div className="stat-card-content">

                                <span className="stat-card-label">
                                    Hadir
                                </span>

                                <strong>
                                    {loading
                                        ? "—"
                                        : statistik.hadir}
                                </strong>

                                <small>
                                    Siswa hadir hari ini
                                </small>

                            </div>

                            <FaChevronRight className="stat-arrow" />

                        </motion.button>


                        {/* SAKIT */}

                        <motion.button
                            layout
                            type="button"
                            className={`stat-card stat-sakit ${
                                selectedStatus === "sakit"
                                    ? "active"
                                    : ""
                            }`}
                            onClick={() =>
                                bukaStatus("sakit")
                            }
                        >

                            <div className="stat-card-icon">
                                <FaUserInjured />
                            </div>

                            <div className="stat-card-content">

                                <span className="stat-card-label">
                                    Sakit
                                </span>

                                <strong>
                                    {loading
                                        ? "—"
                                        : statistik.sakit}
                                </strong>

                                <small>
                                    Siswa sakit hari ini
                                </small>

                            </div>

                            <FaChevronRight className="stat-arrow" />

                        </motion.button>


                        {/* IZIN */}

                        <motion.button
                            layout
                            type="button"
                            className={`stat-card stat-izin ${
                                selectedStatus === "izin"
                                    ? "active"
                                    : ""
                            }`}
                            onClick={() =>
                                bukaStatus("izin")
                            }
                        >

                            <div className="stat-card-icon">
                                <FaUserClock />
                            </div>

                            <div className="stat-card-content">

                                <span className="stat-card-label">
                                    Izin
                                </span>

                                <strong>
                                    {loading
                                        ? "—"
                                        : statistik.izin}
                                </strong>

                                <small>
                                    Siswa izin hari ini
                                </small>

                            </div>

                            <FaChevronRight className="stat-arrow" />

                        </motion.button>


                        {/* ALPHA */}

                        <motion.button
                            layout
                            type="button"
                            className={`stat-card stat-alpha ${
                                selectedStatus === "alpa"
                                    ? "active"
                                    : ""
                            }`}
                            onClick={() =>
                                bukaStatus("alpa")
                            }
                        >

                            <div className="stat-card-icon">
                                <FaUserTimes />
                            </div>

                            <div className="stat-card-content">

                                <span className="stat-card-label">
                                    Alpha
                                </span>

                                <strong>
                                    {loading
                                        ? "—"
                                        : statistik.alpha}
                                </strong>

                                <small>

                                    {sudahJamPulang
                                        ? "Tidak absen sampai jam pulang"
                                        : "Alpha tercatat hari ini"}

                                </small>

                            </div>

                            <FaChevronRight className="stat-arrow" />

                        </motion.button>


                        {/* BELUM ABSEN */}

                        <motion.button
                            layout
                            type="button"
                            className={`stat-card stat-belum-absen ${
                                selectedStatus === "belum_absen"
                                    ? "active"
                                    : ""
                            }`}
                            onClick={() =>
                                bukaStatus("belum_absen")
                            }
                            disabled={
                                sudahJamPulang ||
                                statistik.belumAbsen === 0
                            }
                        >

                            <div className="stat-card-icon">
                                <FaUser />
                            </div>

                            <div className="stat-card-content">

                                <span className="stat-card-label">
                                    Belum Absen
                                </span>

                                <strong>
                                    {loading
                                        ? "—"
                                        : statistik.belumAbsen}
                                </strong>

                                <small>

                                    {sudahJamPulang
                                        ? "Absensi sudah ditutup"
                                        : "Siswa belum melakukan absensi"}

                                </small>

                            </div>

                            <FaChevronRight className="stat-arrow" />

                        </motion.button>

                    </motion.div>


                    {/* =================================================
                        DETAIL PANEL
                    ================================================= */}

                    <AnimatePresence mode="wait">

                        {(selectedStatus ||
                            showPermohonan) && (

                            <motion.section
                                className="detail-panel"
                                initial={{
                                    opacity: 0,
                                    y: 20
                                }}
                                animate={{
                                    opacity: 1,
                                    y: 0
                                }}
                                exit={{
                                    opacity: 0,
                                    y: 20
                                }}
                                transition={{
                                    duration: 0.3,
                                    ease: "easeInOut"
                                }}
                            >

                                <div className="detail-panel-header">

                                    <div className="detail-title-wrapper">

                                        <div className="detail-title-icon">

                                            {showPermohonan ? (

                                                <FaClipboardList />

                                            ) : selectedStatus === "hadir" ? (

                                                <FaUserCheck />

                                            ) : selectedStatus === "sakit" ? (

                                                <FaUserInjured />

                                            ) : selectedStatus === "izin" ? (

                                                <FaUserClock />

                                            ) : selectedStatus === "alpa" ? (

                                                <FaUserTimes />

                                            ) : (

                                                <FaUser />

                                            )}

                                        </div>


                                        <div>

                                            <h2>
                                                {getDetailTitle()}
                                            </h2>

                                            <p>
                                                {getDetailDescription()}
                                            </p>

                                        </div>

                                    </div>

                                </div>


                                {/* =================================================
                                    PERMOHONAN
                                ================================================= */}

                                {showPermohonan &&
                                    loadingPermohonan && (

                                        <div className="absensi-empty-state">

                                            <div className="absensi-spinner"></div>

                                            <h3>
                                                Memuat permohonan
                                            </h3>

                                            <p>
                                                Mohon tunggu sebentar...
                                            </p>

                                        </div>

                                    )}


                                {showPermohonan &&
                                    !loadingPermohonan && (

                                        permohonan.length === 0 ? (

                                            <div className="absensi-empty-state">

                                                <div className="empty-success-icon">
                                                    <FaCheck />
                                                </div>

                                                <h3>
                                                    Tidak ada permohonan
                                                </h3>

                                                <p>
                                                    Semua permohonan sudah diproses.
                                                </p>

                                            </div>

                                        ) : (

                                            <div className="permohonan-list">

                                                {permohonan.map(
                                                    (item) => {

                                                        const jenis =
                                                            getJenisPermohonan(
                                                                item
                                                            );

                                                        return (

                                                            <button
                                                                type="button"
                                                                className="permohonan-card"
                                                                key={item.id}
                                                                onClick={() =>
                                                                    bukaDetailPermohonan(
                                                                        item
                                                                    )
                                                                }
                                                            >

                                                                <div className="permohonan-avatar-box">

                                                                    {renderAvatar(
                                                                        item,
                                                                        "permohonan-avatar"
                                                                    )}

                                                                </div>


                                                                <div className="permohonan-main">

                                                                    <div className="permohonan-name-row">

                                                                        <h3>
                                                                            {getNamaSiswa(
                                                                                item
                                                                            )}
                                                                        </h3>

                                                                        <span
                                                                            className={`permohonan-tag ${jenis}`}
                                                                        >
                                                                            {jenis === "sakit"
                                                                                ? "Sakit"
                                                                                : "Izin"}
                                                                        </span>

                                                                    </div>


                                                                    <div className="permohonan-meta">

                                                                        <span>
                                                                            NIS{" "}
                                                                            <strong>
                                                                                {getNis(
                                                                                    item
                                                                                )}
                                                                            </strong>
                                                                        </span>

                                                                        <span className="meta-separator">
                                                                            •
                                                                        </span>

                                                                        <span>
                                                                            Kelas{" "}
                                                                            <strong>
                                                                                {getNamaKelas(
                                                                                    item
                                                                                )}
                                                                            </strong>
                                                                        </span>

                                                                    </div>

                                                                </div>


                                                                <div className="permohonan-action">

                                                                    <span>
                                                                        Lihat detail
                                                                    </span>

                                                                    <FaArrowRight />

                                                                </div>

                                                            </button>

                                                        );

                                                    }
                                                )}

                                            </div>

                                        )

                                    )}


                                {/* =================================================
                                    TABLE SISWA
                                ================================================= */}

                                {!showPermohonan && (

                                    loading ? (

                                        <div className="absensi-empty-state">

                                            <div className="absensi-spinner"></div>

                                            <h3>
                                                Memuat data absensi
                                            </h3>

                                            <p>
                                                Sedang mengambil data siswa...
                                            </p>

                                        </div>

                                    ) : siswaDenganStatus.length === 0 ? (

                                        <div className="absensi-empty-state">

                                            <div className="empty-success-icon">
                                                <FaCheck />
                                            </div>

                                            <h3>
                                                Tidak ada siswa
                                            </h3>

                                            <p>

                                                {selectedStatus === "belum_absen"

                                                    ? (
                                                        sudahJamPulang
                                                            ? "Absensi sudah ditutup. Siswa yang belum absen telah dihitung sebagai Alpha."
                                                            : "Semua siswa sudah melakukan absensi hari ini."
                                                    )

                                                    : selectedStatus === "alpa"

                                                        ? (
                                                            sudahJamPulang
                                                                ? "Tidak ada siswa yang melewatkan absensi sampai jam pulang."
                                                                : "Tidak ada siswa dengan status Alpha hari ini."
                                                        )

                                                        : `Tidak ada siswa dengan status ${formatStatus(
                                                            selectedStatus
                                                        ).toLowerCase()} hari ini.`}

                                            </p>

                                        </div>

                                    ) : (

                                        <div className="siswa-table-container">

                                            <div className="siswa-table-scroll">

                                                <table className="siswa-table">

                                                    <thead>

                                                        <tr>

                                                            <th className="col-no">
                                                                No
                                                            </th>

                                                            <th className="col-siswa">
                                                                Siswa
                                                            </th>

                                                            <th className="col-nis">
                                                                NIS
                                                            </th>

                                                            <th className="col-kelas">
                                                                Kelas
                                                            </th>

                                                            <th className="col-status">
                                                                Status
                                                            </th>

                                                            <th className="col-jam">
                                                                Masuk
                                                            </th>

                                                            <th className="col-jam">
                                                                Pulang
                                                            </th>

                                                        </tr>

                                                    </thead>


                                                    <tbody>

                                                        {siswaDenganStatus.map(
                                                            (
                                                                item,
                                                                index
                                                            ) => {

                                                                const isBelumAbsen =
                                                                    normalizeStatus(
                                                                        item?.status
                                                                    ) ===
                                                                    "belum_absen";


                                                                return (

                                                                    <tr
                                                                        key={
                                                                            item.id ||
                                                                            item.siswa_id ||
                                                                            item.student_id ||
                                                                            item.nis ||
                                                                            index
                                                                        }
                                                                    >

                                                                        <td className="col-no">

                                                                            <span className="number-badge">

                                                                                {String(
                                                                                    index + 1
                                                                                ).padStart(
                                                                                    2,
                                                                                    "0"
                                                                                )}

                                                                            </span>

                                                                        </td>


                                                                        <td className="col-siswa">

                                                                            <div className="siswa-cell">

                                                                                {renderAvatar(
                                                                                    item,
                                                                                    "table-avatar"
                                                                                )}

                                                                                <div className="siswa-cell-info">

                                                                                    <strong>
                                                                                        {getNamaSiswa(
                                                                                            item
                                                                                        )}
                                                                                    </strong>

                                                                                    <span>
                                                                                        Siswa
                                                                                    </span>

                                                                                </div>

                                                                            </div>

                                                                        </td>


                                                                        <td className="col-nis">

                                                                            <span className="nis-value">

                                                                                {getNis(
                                                                                    item
                                                                                )}

                                                                            </span>

                                                                        </td>


                                                                        <td className="col-kelas">

                                                                            <span className="kelas-badge">

                                                                                {getNamaKelas(
                                                                                    item
                                                                                )}

                                                                            </span>

                                                                        </td>


                                                                        <td className="col-status">

                                                                            <span
                                                                                className={`status-badge status-${
                                                                                    normalizeStatus(
                                                                                        item?.status
                                                                                    )
                                                                                }`}
                                                                            >

                                                                                <span className="status-dot"></span>

                                                                                {formatStatus(
                                                                                    item?.status
                                                                                )}

                                                                            </span>

                                                                        </td>


                                                                        <td className="col-jam">

                                                                            <div className="time-cell">

                                                                                <FaClock />

                                                                                <span>

                                                                                    {isBelumAbsen

                                                                                        ? "-"

                                                                                        : formatJam(
                                                                                            item?.jam_masuk
                                                                                        )}

                                                                                </span>

                                                                            </div>

                                                                        </td>


                                                                        <td className="col-jam">

                                                                            <div className="time-cell">

                                                                                <FaClock />

                                                                                <span>

                                                                                    {isBelumAbsen

                                                                                        ? "-"

                                                                                        : formatJam(
                                                                                            item?.jam_pulang
                                                                                        )}

                                                                                </span>

                                                                            </div>

                                                                        </td>

                                                                    </tr>

                                                                );

                                                            }
                                                        )}

                                                    </tbody>

                                                </table>

                                            </div>


                                            <div className="table-footer">

                                                <span>

                                                    Menampilkan{" "}

                                                    <strong>
                                                        {siswaDenganStatus.length}
                                                    </strong>{" "}

                                                    siswa

                                                </span>


                                                <span>

                                                    Data absensi{" "}
                                                    {tanggalSekarang}

                                                </span>

                                            </div>

                                        </div>

                                    )

                                )}

                            </motion.section>

                        )}

                    </AnimatePresence>

                </>

            )}


            {/* =====================================================
                MODAL DETAIL PERMOHONAN
            ===================================================== */}

            {selectedPermohonan && (

                <div
                    className="permohonan-modal-overlay"
                    onMouseDown={(e) => {

                        if (
                            e.target ===
                            e.currentTarget
                        ) {

                            tutupModalPermohonan();

                        }

                    }}
                >

                    <div className="permohonan-modal">

                        <div className="modal-top-accent"></div>


                        <div className="permohonan-modal-header">

                            <div>

                                <span className="modal-eyebrow">
                                    PENGAJUAN SISWA
                                </span>

                                <h2>
                                    Detail Permohonan
                                </h2>

                                <p>
                                    Periksa informasi sebelum memberikan keputusan
                                </p>

                            </div>


                            <button
                                type="button"
                                className="modal-close-button"
                                onClick={
                                    tutupModalPermohonan
                                }
                                disabled={
                                    Boolean(
                                        processingId
                                    )
                                }
                            >

                                <FaTimes />

                            </button>

                        </div>


                        <div className="modal-scroll-content">

                            <div className="permohonan-profile">

                                {renderAvatar(
                                    selectedPermohonan,
                                    "permohonan-profile-avatar"
                                )}


                                <div className="profile-information">

                                    <h3>
                                        {getNamaSiswa(
                                            selectedPermohonan
                                        )}
                                    </h3>

                                    <div className="profile-meta">

                                        <span>
                                            NIS{" "}
                                            <strong>
                                                {getNis(
                                                    selectedPermohonan
                                                )}
                                            </strong>
                                        </span>

                                        <span>
                                            Kelas{" "}
                                            <strong>
                                                {getNamaKelas(
                                                    selectedPermohonan
                                                )}
                                            </strong>
                                        </span>

                                    </div>

                                </div>


                                <span
                                    className={`large-permohonan-tag ${getJenisPermohonan(
                                        selectedPermohonan
                                    )}`}
                                >

                                    {formatJenisPermohonan(
                                        selectedPermohonan
                                    )}

                                </span>

                            </div>


                            <div className="modal-information-section">

                                <div className="modal-section-title">

                                    <h3>
                                        Informasi Pengajuan
                                    </h3>

                                    <span>
                                        Detail permohonan siswa
                                    </span>

                                </div>


                                <div className="permohonan-detail-grid">

                                    <div className="detail-information-card">

                                        <span>
                                            Jenis Pengajuan
                                        </span>

                                        <strong>
                                            {formatJenisPermohonan(
                                                selectedPermohonan
                                            )}
                                        </strong>

                                    </div>


                                    <div className="detail-information-card">

                                        <span>
                                            Waktu Pengajuan
                                        </span>

                                        <strong>

                                            <FaClock />

                                            {/* FIX: typo "selectedPermohohonan" (ReferenceError)
                                                diganti dengan "selectedPermohonan" yang benar */}
                                            {formatDateTime(
                                                selectedPermohonan?.created_at
                                            )}

                                        </strong>

                                    </div>


                                    <div className="detail-information-card detail-information-full">

                                        <span>
                                            Alasan / Keterangan
                                        </span>

                                        <div className="alasan-detail">

                                            {selectedPermohonan.alasan ||
                                                selectedPermohonan.keterangan ||
                                                "Tidak ada alasan yang diberikan."}

                                        </div>

                                    </div>

                                </div>

                            </div>


                            {getFile(
                                selectedPermohonan
                            ) && (

                                <div className="modal-file-section">

                                    <div className="modal-section-title">

                                        <div>

                                            <h3>
                                                Dokumen Pendukung
                                            </h3>

                                            <span>
                                                Surat atau lampiran dari siswa
                                            </span>

                                        </div>

                                    </div>


                                    <button
                                        type="button"
                                        className="file-card"
                                        onClick={() =>
                                            handleFileClick(
                                                getFile(
                                                    selectedPermohonan
                                                )
                                            )
                                        }
                                    >

                                        <div className="file-card-icon">

                                            {isImageFile(
                                                getFile(
                                                    selectedPermohonan
                                                )
                                            )
                                                ? <FaImage />
                                                : <FaFileAlt />
                                            }

                                        </div>


                                        <div className="file-card-info">

                                            <strong>

                                                {getFileName(
                                                    getFile(
                                                        selectedPermohonan
                                                    )
                                                )}

                                            </strong>

                                            <span>

                                                {isImageFile(
                                                    getFile(
                                                        selectedPermohonan
                                                    )
                                                )
                                                    ? "Gambar • Klik untuk melihat"
                                                    : isPdfFile(
                                                        getFile(
                                                            selectedPermohonan
                                                        )
                                                    )
                                                        ? "PDF • Klik untuk melihat"
                                                        : "Dokumen • Klik untuk mengunduh"}

                                            </span>

                                        </div>


                                        <div className="file-card-action">

                                            {isImageFile(
                                                getFile(
                                                    selectedPermohonan
                                                )
                                            ) ||
                                            isPdfFile(
                                                getFile(
                                                    selectedPermohonan
                                                )
                                            )
                                                ? <FaExternalLinkAlt />
                                                : <FaDownload />
                                            }

                                        </div>

                                    </button>

                                </div>

                            )}

                        </div>


                        <div className="permohonan-modal-actions">

                            <button
                                type="button"
                                className="modal-tolak-button"
                                disabled={
                                    processingId ===
                                    selectedPermohonan.id
                                }
                                onClick={() =>
                                    tolakPermohonan(
                                        selectedPermohonan.id
                                    )
                                }
                            >

                                <FaBan />

                                <span>

                                    {processingId ===
                                    selectedPermohonan.id
                                        ? "Memproses..."
                                        : "Tolak Permohonan"}

                                </span>

                            </button>


                            <button
                                type="button"
                                className="modal-approve-button"
                                disabled={
                                    processingId ===
                                    selectedPermohonan.id
                                }
                                onClick={() =>
                                    approvePermohonan(
                                        selectedPermohonan.id
                                    )
                                }
                            >

                                <FaCheck />

                                <span>

                                    {processingId ===
                                    selectedPermohonan.id
                                        ? "Memproses..."
                                        : "Setujui Permohonan"}

                                </span>

                            </button>

                        </div>

                    </div>

                </div>

            )}


            {/* =====================================================
                FILE PREVIEW
            ===================================================== */}

            {previewFile && (

                <div
                    className="file-preview-overlay"
                    onMouseDown={(e) => {

                        if (
                            e.target ===
                            e.currentTarget
                        ) {

                            setPreviewFile(null);

                        }

                    }}
                >

                    <div className="file-preview-container">

                        <div className="file-preview-header">

                            <div className="file-preview-title">

                                <div className="file-preview-title-icon">

                                    {isImageFile(
                                        previewFile
                                    )
                                        ? <FaImage />
                                        : <FaFileAlt />
                                    }

                                </div>

                                <div>

                                    <strong>
                                        {getFileName(
                                            previewFile
                                        )}
                                    </strong>

                                    <span>
                                        Pratinjau dokumen
                                    </span>

                                </div>

                            </div>


                            <button
                                type="button"
                                onClick={() =>
                                    setPreviewFile(null)
                                }
                                className="file-preview-close"
                            >
                                <FaTimes />
                            </button>

                        </div>


                        <div className="file-preview-body">

                            {isImageFile(
                                previewFile
                            ) ? (

                                <img
                                    src={getFileUrl(
                                        previewFile
                                    )}
                                    alt="Preview surat"
                                />

                            ) : isPdfFile(
                                previewFile
                            ) ? (

                                <iframe
                                    src={getFileUrl(
                                        previewFile
                                    )}
                                    title="Preview PDF"
                                />

                            ) : (

                                <div className="file-preview-other">

                                    <div className="file-preview-other-icon">
                                        <FaFileAlt />
                                    </div>

                                    <h3>
                                        File tidak dapat dipratinjau
                                    </h3>

                                    <p>
                                        Silakan download file untuk melihat dokumen.
                                    </p>

                                </div>

                            )}

                        </div>


                        <div className="file-preview-footer">

                            <button
                                type="button"
                                className="preview-download-button"
                                onClick={() =>
                                    downloadFile(
                                        previewFile
                                    )
                                }
                            >

                                <FaDownload />

                                Download File

                            </button>


                            <button
                                type="button"
                                className="preview-close-button"
                                onClick={() =>
                                    setPreviewFile(null)
                                }
                            >
                                Tutup
                            </button>

                        </div>

                    </div>

                </div>

            )}

        </div>

    );

}


export default Absensi;