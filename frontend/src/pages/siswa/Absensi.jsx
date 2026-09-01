import {
    useEffect,
    useRef,
    useState
} from "react";

import {
    FaCamera,
    FaCheckCircle,
    FaClock,
    FaMapMarkerAlt,
    FaSignInAlt,
    FaSignOutAlt,
    FaSpinner,
    FaTimesCircle,
    FaLocationArrow,
    FaCalendarDay,
    FaFileAlt,
    FaPaperPlane,
    FaArrowLeft
} from "react-icons/fa";

import {
    MapContainer,
    TileLayer,
    Marker,
    Circle,
    useMap
} from "react-leaflet";

import L from "leaflet";

import api from "../../services/api";

import "../../css/siswa/absensi.css";


// =====================================================
// LEAFLET ICON
// =====================================================

delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({
    iconRetinaUrl:
        "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",

    iconUrl:
        "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",

    shadowUrl:
        "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png"
});


// =====================================================
// MAP CENTER
// =====================================================

function MapCenter({ position }) {

    const map = useMap();

    useEffect(() => {

        if (!position) {
            return;
        }

        map.setView(
            [
                position.latitude,
                position.longitude
            ],
            17
        );

    }, [position, map]);

    return null;
}


// =====================================================
// COMPRESS IMAGE
// =====================================================

const compressImage = (
    file,
    maxSizeMB = 1.5
) => {

    return new Promise(
        (
            resolve,
            reject
        ) => {

            if (!file) {

                reject(
                    new Error(
                        "File tidak tersedia."
                    )
                );

                return;
            }


            if (
                !file.type.startsWith("image/")
            ) {

                reject(
                    new Error(
                        "File harus berupa gambar."
                    )
                );

                return;
            }


            const maxSize =
                maxSizeMB *
                1024 *
                1024;


            if (file.size <= maxSize) {

                resolve(file);

                return;
            }


            const image =
                new Image();

            const objectUrl =
                URL.createObjectURL(file);


            image.onload = () => {

                URL.revokeObjectURL(
                    objectUrl
                );


                let width =
                    image.width;

                let height =
                    image.height;


                const maxDimension =
                    1600;


                if (
                    width > maxDimension ||
                    height > maxDimension
                ) {

                    if (width > height) {

                        height =
                            Math.round(
                                height *
                                (
                                    maxDimension /
                                    width
                                )
                            );

                        width =
                            maxDimension;

                    } else {

                        width =
                            Math.round(
                                width *
                                (
                                    maxDimension /
                                    height
                                )
                            );

                        height =
                            maxDimension;
                    }
                }


                const canvas =
                    document.createElement(
                        "canvas"
                    );

                canvas.width =
                    width;

                canvas.height =
                    height;


                const context =
                    canvas.getContext(
                        "2d"
                    );


                if (!context) {

                    reject(
                        new Error(
                            "Canvas tidak dapat digunakan."
                        )
                    );

                    return;
                }


                context.drawImage(
                    image,
                    0,
                    0,
                    width,
                    height
                );


                let quality =
                    0.85;


                const convert = () => {

                    canvas.toBlob(
                        blob => {

                            if (!blob) {

                                reject(
                                    new Error(
                                        "Gagal mengompres gambar."
                                    )
                                );

                                return;
                            }


                            if (
                                blob.size <= maxSize ||
                                quality <= 0.45
                            ) {

                                const compressedFile =
                                    new File(
                                        [
                                            blob
                                        ],
                                        file.name.replace(
                                            /\.[^/.]+$/,
                                            ".jpg"
                                        ),
                                        {
                                            type:
                                                "image/jpeg",

                                            lastModified:
                                                Date.now()
                                        }
                                    );


                                resolve(
                                    compressedFile
                                );

                                return;
                            }


                            quality -=
                                0.1;

                            convert();
                        },
                        "image/jpeg",
                        quality
                    );
                };


                convert();
            };


            image.onerror = () => {

                URL.revokeObjectURL(
                    objectUrl
                );

                reject(
                    new Error(
                        "Gambar tidak dapat dibaca."
                    )
                );
            };


            image.src =
                objectUrl;
        }
    );
};


// =====================================================
// ABSENSI
// =====================================================

function Absensi() {

    // =====================================================
    // STATE
    // =====================================================

    const [loading, setLoading] =
        useState(true);

    const [processing, setProcessing] =
        useState(false);

    const [message, setMessage] =
        useState("");

    const [error, setError] =
        useState("");

    const [absensi, setAbsensi] =
        useState(null);

    const [timeline, setTimeline] =
        useState([]);

    const [location, setLocation] =
        useState(null);

    const [locationLoading, setLocationLoading] =
        useState(false);

    const [cameraActive, setCameraActive] =
        useState(false);

    const [photoPreview, setPhotoPreview] =
        useState(null);

    const [photoBlob, setPhotoBlob] =
        useState(null);

    const [currentTime, setCurrentTime] =
        useState(new Date());

    const [sekolahSetting, setSekolahSetting] =
        useState(null);

    const [view, setView] =
        useState("detail");

    const [absenType, setAbsenType] =
        useState("masuk");

    const [izinJenis, setIzinJenis] =
        useState("izin");

    const [izinFile, setIzinFile] =
        useState(null);

    const [izinAlasan, setIzinAlasan] =
        useState("");

    const [izinLoading, setIzinLoading] =
        useState(false);

    const [izinStatus, setIzinStatus] =
        useState(null);


    // =====================================================
    // REFS
    // =====================================================

    const videoRef =
        useRef(null);

    const canvasRef =
        useRef(null);

    const streamRef =
        useRef(null);


    // =====================================================
    // ALERT
    // =====================================================

    const clearAlert = () => {

        setMessage("");
        setError("");
    };


    // =====================================================
    // LOAD SETTING SEKOLAH
    // =====================================================

    const loadSekolahSetting =
        async () => {

            try {

                const response =
                    await api.get(
                        "/sekolah-setting"
                    );


                const data =
                    response.data?.data ||
                    response.data;


                if (!data) {

                    setSekolahSetting(
                        null
                    );

                    setError(
                        "Pengaturan sekolah belum tersedia."
                    );

                    return;
                }


                setSekolahSetting(
                    data
                );

            } catch (err) {

                console.error(
                    "Gagal mengambil pengaturan sekolah:",
                    err
                );

                setSekolahSetting(
                    null
                );

                setError(
                    err?.response?.data?.message ||
                    "Gagal mengambil pengaturan sekolah."
                );
            }
        };


    // =====================================================
    // LOAD ABSENSI HARI INI
    // =====================================================

    const loadAbsensiHariIni =
        async () => {

            try {

                const response =
                    await api.get(
                        "/timeline-hari-ini"
                    );


                const timelineData =
                    Array.isArray(response.data)
                        ? response.data
                        : response.data?.data || [];


                setTimeline(
                    timelineData
                );


                let jamMasuk =
                    null;

                let jamPulang =
                    null;

                let status =
                    null;


                const masuk =
                    timelineData.find(
                        item =>
                            item.keterangan
                                ?.toLowerCase()
                                .includes("masuk")
                    );


                const pulang =
                    timelineData.find(
                        item =>
                            item.keterangan
                                ?.toLowerCase()
                                .includes("pulang")
                    );


                if (masuk?.waktu) {

                    jamMasuk =
                        masuk.waktu;
                }


                if (pulang?.waktu) {

                    jamPulang =
                        pulang.waktu;
                }


                try {

                    const now =
                        new Date();


                    const responseHistori =
                        await api.get(
                            `/absensi/histori?bulan=${
                                now.getMonth() + 1
                            }&tahun=${
                                now.getFullYear()
                            }`
                        );


                    const histori =
                        responseHistori.data?.data ||
                        [];


                    const today =
                        now.toLocaleDateString(
                            "en-CA"
                        );


                    const todayData =
                        histori.find(
                            item =>
                                String(
                                    item.tanggal
                                ).substring(0, 10) ===
                                today
                        );


                    if (todayData) {

                        jamMasuk =
                            todayData.jam_masuk ||
                            jamMasuk;

                        jamPulang =
                            todayData.jam_pulang ||
                            jamPulang;

                        status =
                            todayData.status ||
                            null;
                    }

                } catch (historiError) {

                    console.warn(
                        "Histori absensi tidak dapat dimuat:",
                        historiError
                    );
                }


                setAbsensi({

                    sudah_masuk:
                        Boolean(jamMasuk) ||
                        Boolean(
                            timelineData.find(
                                item =>
                                    item.keterangan
                                        ?.toLowerCase()
                                        .includes("masuk")
                            )
                        ),

                    sudah_pulang:
                        Boolean(jamPulang) ||
                        Boolean(
                            timelineData.find(
                                item =>
                                    item.keterangan
                                        ?.toLowerCase()
                                        .includes("pulang")
                            )
                        ),

                    jam_masuk:
                        jamMasuk,

                    jam_pulang:
                        jamPulang,

                    status:
                        status
                });

            } catch (err) {

                console.error(
                    "Gagal mengambil absensi:",
                    err
                );


                setTimeline([]);

                setAbsensi({

                    sudah_masuk:
                        false,

                    sudah_pulang:
                        false,

                    jam_masuk:
                        null,

                    jam_pulang:
                        null,

                    status:
                        null
                });
            }
        };


    // =====================================================
    // LOAD IZIN
    // =====================================================

    const loadIzinSaya =
        async () => {

            try {

                const response =
                    await api.get(
                        "/izin-sakit-saya"
                    );


                const data =
                    response.data?.data ||
                    [];


                const today =
                    new Date()
                        .toLocaleDateString(
                            "en-CA"
                        );


                const hariIni =
                    data.find(
                        item =>
                            String(
                                item.created_at
                            ).substring(0, 10) ===
                            today
                    );


                setIzinStatus(
                    hariIni || null
                );

            } catch (err) {

                console.error(
                    "Gagal mengambil data izin/sakit:",
                    err
                );
            }
        };


    // =====================================================
    // LOAD DATA
    // =====================================================

    const loadData =
        async () => {

            setLoading(true);


            await Promise.all([
                loadSekolahSetting(),
                loadAbsensiHariIni(),
                loadIzinSaya()
            ]);


            getLocation()
                .catch(() => {});


            setLoading(false);
        };


    // =====================================================
    // CLOCK
    // =====================================================

    useEffect(() => {

        const timer =
            setInterval(
                () => {

                    setCurrentTime(
                        new Date()
                    );

                },
                1000
            );


        return () => {

            clearInterval(timer);
        };

    }, []);


    // =====================================================
    // INITIAL LOAD
    // =====================================================

    useEffect(() => {

        loadData();


        return () => {

            stopCamera();
        };

    }, []);


    // =====================================================
    // CLEAN PHOTO
    // =====================================================

    useEffect(() => {

        return () => {

            if (photoPreview) {

                URL.revokeObjectURL(
                    photoPreview
                );
            }
        };

    }, [photoPreview]);


    // =====================================================
    // FORMAT TIME (Diselaraskan dengan Dashboard.jsx)
    // =====================================================

    const formatTime = (value) => {
        if (!value) return "-";

        if (typeof value === "string" && /^\d{2}:\d{2}/.test(value)) {
            return value.substring(0, 5);
        }

        const date = new Date(value);
        if (Number.isNaN(date.getTime())) return "-";

        return date.toLocaleTimeString("id-ID", {
            hour: "2-digit",
            minute: "2-digit"
        });
    };


    // =====================================================
    // FORMAT SETTING TIME
    // =====================================================

    const formatSettingTime =
        time => {

            if (!time) {
                return "-";
            }


            return String(time).substring(
                0,
                5
            );
        };


    // =====================================================
    // FORMAT DATE
    // =====================================================

    const formatDate =
        () => {

            return currentTime.toLocaleDateString(
                "id-ID",
                {
                    weekday:
                        "long",

                    day:
                        "numeric",

                    month:
                        "long",

                    year:
                        "numeric"
                }
            );
        };


    // =====================================================
    // DAY
    // =====================================================

    const getDaySettingKey =
        () => {

            const day =
                currentTime.getDay();


            const dayMap = {

                0:
                    "minggu",

                1:
                    "senin",

                2:
                    "selasa",

                3:
                    "rabu",

                4:
                    "kamis",

                5:
                    "jumat",

                6:
                    "sabtu"
            };


            return dayMap[day];
        };


    const getDayName =
        () => {

            return currentTime.toLocaleDateString(
                "id-ID",
                {
                    weekday:
                        "long"
                }
            );
        };


    // =====================================================
    // HARI MASUK
    // =====================================================

    const isHariMasuk =
        () => {

            if (!sekolahSetting) {

                return false;
            }


            const key =
                getDaySettingKey();


            return Boolean(
                sekolahSetting[key]
            );
        };


    // =====================================================
    // LOCATION
    // =====================================================

    const getLocation =
        () => {

            return new Promise(
                (
                    resolve,
                    reject
                ) => {

                    if (
                        !navigator.geolocation
                    ) {

                        const err =
                            new Error(
                                "Browser tidak mendukung GPS."
                            );


                        setError(
                            err.message
                        );

                        setLocationLoading(
                            false
                        );

                        reject(err);

                        return;
                    }


                    setLocationLoading(
                        true
                    );

                    setError("");


                    navigator.geolocation.getCurrentPosition(

                        position => {

                            const coords = {

                                latitude:
                                    position.coords.latitude,

                                longitude:
                                    position.coords.longitude,

                                accuracy:
                                    position.coords.accuracy
                            };


                            setLocation(
                                coords
                            );


                            setLocationLoading(
                                false
                            );


                            resolve(
                                coords
                            );
                        },


                        geoError => {

                            console.error(
                                "GPS ERROR:",
                                geoError
                            );


                            setLocationLoading(
                                false
                            );


                            let msg =
                                "Gagal mendapatkan lokasi.";


                            if (
                                geoError.code === 1
                            ) {

                                msg =
                                    "Izin lokasi ditolak. Izinkan lokasi pada browser.";

                            } else if (
                                geoError.code === 2
                            ) {

                                msg =
                                    "Lokasi tidak tersedia. Pastikan Location Services Windows aktif.";

                            } else if (
                                geoError.code === 3
                            ) {

                                msg =
                                    "GPS timeout. Tunggu beberapa saat dan coba lagi.";
                            }


                            setError(
                                msg
                            );


                            reject(
                                geoError
                            );
                        },

                        {
                            enableHighAccuracy:
                                true,

                            timeout:
                                60000,

                            maximumAge:
                                30000
                        }
                    );
                }
            );
        };


    // =====================================================
    // START CAMERA
    // =====================================================

    const startCamera =
        async () => {

            try {

                clearAlert();


                if (
                    !navigator.mediaDevices ||
                    !navigator.mediaDevices.getUserMedia
                ) {

                    setError(
                        "Browser tidak mendukung kamera."
                    );

                    return;
                }


                if (
                    streamRef.current
                ) {

                    streamRef.current
                        .getTracks()
                        .forEach(
                            track =>
                                track.stop()
                        );

                    streamRef.current =
                        null;
                }


                const stream =
                    await navigator
                        .mediaDevices
                        .getUserMedia({

                            video: {

                                facingMode: {
                                    ideal:
                                        "user"
                                },

                                width: {
                                    ideal:
                                        1280
                                },

                                height: {
                                    ideal:
                                        720
                                }
                            },

                            audio:
                                false
                        });


                streamRef.current =
                    stream;


                setCameraActive(
                    true
                );


                setTimeout(
                    async () => {

                        if (
                            !videoRef.current
                        ) {

                            return;
                        }


                        try {

                            videoRef.current.srcObject =
                                stream;

                            videoRef.current.muted =
                                true;

                            videoRef.current.autoplay =
                                true;

                            videoRef.current.playsInline =
                                true;


                            await videoRef.current.play();

                        } catch (err) {

                            console.error(
                                "Gagal menjalankan video:",
                                err
                            );


                            setError(
                                "Kamera berhasil dibuka tetapi video tidak dapat ditampilkan."
                            );
                        }

                    },
                    100
                );

            } catch (err) {

                console.error(
                    "Gagal membuka kamera:",
                    err
                );


                if (
                    err.name ===
                    "NotAllowedError"
                ) {

                    setError(
                        "Izin kamera ditolak. Izinkan kamera di browser."
                    );

                } else if (
                    err.name ===
                    "NotFoundError"
                ) {

                    setError(
                        "Kamera tidak ditemukan."
                    );

                } else if (
                    err.name ===
                    "NotReadableError"
                ) {

                    setError(
                        "Kamera sedang digunakan aplikasi lain."
                    );

                } else {

                    setError(
                        `Kamera gagal dibuka: ${err.message}`
                    );
                }
            }
        };


    // =====================================================
    // STOP CAMERA
    // =====================================================

    const stopCamera =
        () => {

            if (
                streamRef.current
            ) {

                streamRef.current
                    .getTracks()
                    .forEach(
                        track =>
                            track.stop()
                    );

                streamRef.current =
                    null;
            }


            if (
                videoRef.current
            ) {

                videoRef.current.pause();

                videoRef.current.srcObject =
                    null;
            }


            setCameraActive(
                false
            );
        };


    // =====================================================
    // CAPTURE PHOTO
    // =====================================================

    const capturePhoto =
        () => {

            const video =
                videoRef.current;

            const canvas =
                canvasRef.current;


            if (
                !video ||
                !canvas
            ) {

                setError(
                    "Kamera tidak tersedia."
                );

                return;
            }


            const width =
                video.videoWidth;

            const height =
                video.videoHeight;


            if (
                !width ||
                !height
            ) {

                setError(
                    "Kamera belum siap. Tunggu sebentar lalu coba lagi."
                );

                return;
            }


            canvas.width =
                width;

            canvas.height =
                height;


            const context =
                canvas.getContext(
                    "2d"
                );


            if (!context) {

                setError(
                    "Canvas tidak dapat digunakan."
                );

                return;
            }


            context.save();


            context.translate(
                width,
                0
            );


            context.scale(
                -1,
                1
            );


            context.drawImage(
                video,
                0,
                0,
                width,
                height
            );


            context.restore();


            canvas.toBlob(

                blob => {

                    if (!blob) {

                        setError(
                            "Gagal mengambil foto."
                        );

                        return;
                    }


                    if (
                        photoPreview
                    ) {

                        URL.revokeObjectURL(
                            photoPreview
                        );
                    }


                    const previewUrl =
                        URL.createObjectURL(
                            blob
                        );


                    setPhotoBlob(
                        blob
                    );

                    setPhotoPreview(
                        previewUrl
                    );


                    stopCamera();
                },

                "image/jpeg",

                0.80
            );
        };


    // =====================================================
    // RETAKE PHOTO
    // =====================================================

    const retakePhoto =
        () => {

            if (
                photoPreview
            ) {

                URL.revokeObjectURL(
                    photoPreview
                );
            }


            setPhotoPreview(
                null
            );

            setPhotoBlob(
                null
            );


            startCamera();
        };


    // =====================================================
    // OPEN ABSEN
    // =====================================================

    const openAbsen =
        type => {

            clearAlert();


            setAbsenType(
                type
            );


            setView(
                "absen"
            );


            setTimeout(
                () => {

                    if (
                        !photoBlob
                    ) {

                        startCamera();
                    }

                },
                150
            );
        };


    // =====================================================
    // HANDLE ABSEN
    // =====================================================

    const handleAbsen =
        async () => {

            if (processing) {
                return;
            }


            clearAlert();


            if (!isHariMasuk()) {

                setError(
                    `Hari ${getDayName()} adalah hari libur. Absensi tidak dapat dilakukan.`
                );

                return;
            }


            if (
                izinStatus?.status === "diproses" ||
                izinStatus?.status === "pending" ||
                izinStatus?.status === "disetujui"
            ) {

                setError(
                    "Anda memiliki pengajuan izin/sakit yang sedang diproses atau sudah disetujui."
                );

                return;
            }


            if (!photoBlob) {

                setError(
                    "Silakan ambil foto menggunakan kamera terlebih dahulu."
                );

                return;
            }


            if (!location) {

                setError(
                    "Lokasi GPS belum tersedia."
                );

                return;
            }


            if (!sekolahSetting) {

                setError(
                    "Pengaturan lokasi sekolah belum tersedia."
                );

                return;
            }


            try {

                setProcessing(
                    true
                );


                setMessage(
                    "Memproses absensi..."
                );


                const formData =
                    new FormData();


                formData.append(
                    "latitude",
                    location.latitude
                );


                formData.append(
                    "longitude",
                    location.longitude
                );


                formData.append(
                    "foto",
                    photoBlob,
                    "absensi.jpg"
                );


                const endpoint =
                    absenType === "masuk"
                        ? "/absensi/masuk"
                        : "/absensi/pulang";


                const response =
                    await api.post(
                        endpoint,
                        formData
                    );


                setMessage(
                    response?.data?.message ||
                    "Absensi berhasil."
                );


                if (
                    photoPreview
                ) {

                    URL.revokeObjectURL(
                        photoPreview
                    );
                }


                setPhotoPreview(
                    null
                );

                setPhotoBlob(
                    null
                );


                stopCamera();


                await loadAbsensiHariIni();

                await loadIzinSaya();


                setView(
                    "detail"
                );


                getLocation()
                    .catch(
                        () => {}
                    );

            } catch (err) {

                console.error(
                    "Gagal melakukan absensi:",
                    err
                );


                setError(
                    err?.response?.data?.message ||
                    err?.message ||
                    "Gagal melakukan absensi."
                );

            } finally {

                setProcessing(
                    false
                );
            }
        };


    // =====================================================
    // FILE SURAT
    // =====================================================

    const handleFileChange =
        async event => {

            clearAlert();


            const file =
                event.target.files?.[0];


            if (!file) {

                setIzinFile(
                    null
                );

                return;
            }


            if (
                !file.type.startsWith(
                    "image/"
                )
            ) {

                setError(
                    "Surat harus berupa file gambar."
                );

                event.target.value =
                    "";

                return;
            }


            try {

                setMessage(
                    "Menyiapkan surat..."
                );


                const compressed =
                    await compressImage(
                        file,
                        1.5
                    );


                if (
                    compressed.size >
                    2 * 1024 * 1024
                ) {

                    setError(
                        "Ukuran surat masih terlalu besar. Pilih gambar yang lebih kecil."
                    );

                    event.target.value =
                        "";

                    setIzinFile(
                        null
                    );

                    return;
                }


                setIzinFile(
                    compressed
                );

                setMessage("");

            } catch (err) {

                console.error(
                    err
                );


                setError(
                    "Gagal memproses gambar surat."
                );


                event.target.value =
                    "";

                setIzinFile(
                    null
                );
            }
        };


    // =====================================================
    // SUBMIT IZIN
    // =====================================================

    const handleAjukanIzin =
        async () => {

            if (izinLoading) {
                return;
            }


            clearAlert();


            if (!izinJenis) {

                setError(
                    "Pilih jenis pengajuan."
                );

                return;
            }


            if (!izinFile) {

                setError(
                    "Silakan pilih foto surat izin/sakit."
                );

                return;
            }


            try {

                setIzinLoading(
                    true
                );


                setMessage(
                    "Mengirim pengajuan..."
                );


                const formData =
                    new FormData();


                formData.append(
                    "jenis",
                    izinJenis
                );


                formData.append(
                    "file_surat",
                    izinFile
                );


                if (
                    izinAlasan.trim()
                ) {

                    formData.append(
                        "alasan",
                        izinAlasan.trim()
                    );
                }


                const response =
                    await api.post(
                        "/izin-sakit",
                        formData
                    );


                setMessage(
                    response?.data?.message ||
                    "Pengajuan berhasil dikirim."
                );


                setIzinFile(
                    null
                );

                setIzinAlasan(
                    ""
                );


                await loadIzinSaya();

                await loadAbsensiHariIni();


                setView(
                    "detail"
                );

            } catch (err) {

                console.error(
                    "Gagal mengajukan izin/sakit:",
                    err
                );


                if (
                    err?.response?.status === 413
                ) {

                    setError(
                        "File terlalu besar untuk dikirim ke server. Pilih foto yang lebih kecil."
                    );

                } else {

                    setError(
                        err?.response?.data?.message ||
                        err?.response?.data?.errors?.file_surat?.[0] ||
                        err?.message ||
                        "Gagal mengajukan izin/sakit."
                    );
                }

            } finally {

                setIzinLoading(
                    false
                );
            }
        };


    // =====================================================
    // LOGIKA PENGECEKAN STATUS & ALPA
    // =====================================================

    const sudahMasuk =
        absensi?.sudah_masuk === true || Boolean(absensi?.jam_masuk);

    const sudahPulang =
        absensi?.sudah_pulang === true || Boolean(absensi?.jam_pulang);

    const hariMasuk =
        isHariMasuk();

    const izinDiproses =
        izinStatus?.status === "diproses" ||
        izinStatus?.status === "pending";

    const izinDisetujui =
        izinStatus?.status === "disetujui";

    const izinDitolak =
        izinStatus?.status === "ditolak";

    // Pengecekan apakah waktu saat ini telah melewati jam pulang sekolah
    const isLewatJamPulang = () => {
        if (!sekolahSetting?.jam_pulang) return false;

        const [jamP, menitP] = String(sekolahSetting.jam_pulang).split(":").map(Number);
        const now = new Date();
        const jamPulangDate = new Date();
        jamPulangDate.setHours(jamP, menitP, 0, 0);

        return now > jamPulangDate;
    };

    const lewatJamPulang = isLewatJamPulang();

    // Status Alpa jika sudah lewat jam pulang, belum absen masuk, dan tidak ada pengajuan izin yang diproses/disetujui
    const isAlpa =
        lewatJamPulang &&
        !sudahMasuk &&
        !izinDiproses &&
        !izinDisetujui;

    // Menonaktifkan tombol pilihan aksi absensi/izin
    const isActionDisabled =
        !hariMasuk ||
        sudahPulang ||
        izinDiproses ||
        izinDisetujui ||
        isAlpa;


    // =====================================================
    // RADIUS SEKOLAH
    // =====================================================

    const schoolLatitude =
        Number(
            sekolahSetting?.latitude
        );

    const schoolLongitude =
        Number(
            sekolahSetting?.longitude
        );

    const schoolRadius =
        Number(
            sekolahSetting?.radius_meter
        );


    const schoolLocationValid =
        Number.isFinite(
            schoolLatitude
        ) &&
        Number.isFinite(
            schoolLongitude
        );


    const schoolRadiusValid =
        Number.isFinite(
            schoolRadius
        ) &&
        schoolRadius > 0;


    // =====================================================
    // LOADING
    // =====================================================

    if (loading) {

        return (

            <div className="absensi-page">

                <div className="absensi-loading">

                    <FaSpinner className="spin" />

                    <span>
                        Memuat data absensi...
                    </span>

                </div>

            </div>
        );
    }


    // =====================================================
    // ALERT
    // =====================================================

    const renderAlerts =
        () => (

            <div className="absensi-alerts">

                {message && (

                    <div className="alert success">

                        <FaCheckCircle />

                        <span>
                            {message}
                        </span>

                        <button
                            type="button"
                            onClick={() =>
                                setMessage("")
                            }
                        >
                            ×
                        </button>

                    </div>
                )}


                {error && (

                    <div className="alert error">

                        <FaTimesCircle />

                        <span>
                            {error}
                        </span>

                        <button
                            type="button"
                            onClick={() =>
                                setError("")
                            }
                        >
                            ×
                        </button>

                    </div>
                )}

            </div>
        );


    // =====================================================
    // SUBPAGE HEADER
    // =====================================================

    const renderSubpageHeader =
        (
            eyebrow,
            title,
            description,
            onBack
        ) => (

            <div className="subpage-header">

                <div className="subpage-back-row">

                    <button
                        type="button"
                        className="back-button"
                        onClick={onBack}
                    >

                        <FaArrowLeft />

                        <span>
                            Kembali
                        </span>

                    </button>

                </div>


                <div className="subpage-title">

                    <span className="page-eyebrow">
                        {eyebrow}
                    </span>

                    <h1>
                        {title}
                    </h1>

                    <p>
                        {description}
                    </p>

                </div>

            </div>
        );


    // =====================================================
    // DETAIL
    // =====================================================

    const renderDetail =
        () => {

            return (

                <>

                    {/* STATUS */}

                    <div className="today-status-card">

                        <div className="today-status-main">

                            <div
                                className={
                                    `today-status-icon ${
                                        isAlpa
                                            ? "rejected"
                                            : sudahPulang
                                                ? "done"
                                                : sudahMasuk
                                                    ? "active"
                                                    : "waiting"
                                    }`
                                }
                            >

                                {isAlpa
                                    ? <FaTimesCircle />
                                    : sudahPulang
                                        ? <FaCheckCircle />
                                        : sudahMasuk
                                            ? <FaSignInAlt />
                                            : <FaClock />
                                }

                            </div>


                            <div>

                                <span>
                                    Status Kehadiran
                                </span>

                                <strong>

                                    {izinDisetujui

                                        ? (
                                            izinStatus?.jenis === "izin"
                                                ? "Izin Disetujui"
                                                : "Sakit Disetujui"
                                        )

                                        : izinDiproses
                                            ? "Pengajuan Diproses"

                                            : sudahPulang
                                                ? "Sudah Pulang"

                                                : sudahMasuk
                                                    ? "Sudah Absen Masuk"

                                                    : isAlpa
                                                        ? "Alpa / Tanpa Keterangan"

                                                        : "Belum Absen"
                                    }

                                </strong>


                                <small>

                                    {izinDiproses

                                        ? "Pengajuan sedang diperiksa guru."

                                        : izinDisetujui

                                            ? "Pengajuan telah disetujui guru."

                                            : sudahMasuk

                                                ? `Masuk ${formatTime(
                                                    absensi?.jam_masuk
                                                )}`

                                                : isAlpa

                                                    ? "Batas waktu absensi hari ini telah berakhir."

                                                    : "Silakan pilih jenis kehadiran."
                                    }

                                </small>

                            </div>

                        </div>


                        <div className="today-status-times">

                            <div>

                                <span>
                                    Jam Masuk
                                </span>

                                <strong>
                                    {formatTime(
                                        absensi?.jam_masuk
                                    )}
                                </strong>

                            </div>


                            <div>

                                <span>
                                    Jam Pulang
                                </span>

                                <strong>
                                    {formatTime(
                                        absensi?.jam_pulang
                                    )}
                                </strong>

                            </div>

                        </div>

                    </div>


                    {/* JADWAL */}

                    <div className="schedule-card">

                        <div className="section-title">

                            <div>

                                <span className="section-eyebrow">
                                    JADWAL
                                </span>

                                <h2>
                                    Jadwal Hari Ini
                                </h2>

                                <p>
                                    Waktu yang ditetapkan
                                    oleh sekolah.
                                </p>

                            </div>


                            <div
                                className={
                                    `day-badge ${
                                        hariMasuk
                                            ? "active"
                                            : "holiday"
                                    }`
                                }
                            >

                                {hariMasuk
                                    ? <FaCheckCircle />
                                    : <FaCalendarDay />
                                }

                                {hariMasuk
                                    ? "Hari Masuk"
                                    : "Hari Libur"
                                }

                            </div>

                        </div>


                        <div className="schedule-grid">

                            <div className="schedule-item">

                                <div className="schedule-icon masuk">
                                    <FaSignInAlt />
                                </div>

                                <div>

                                    <span>
                                        Jam Mulai Masuk
                                    </span>

                                    <strong>
                                        {formatSettingTime(
                                            sekolahSetting?.jam_masuk
                                        )}
                                    </strong>

                                </div>

                            </div>


                            <div className="schedule-item">

                                <div className="schedule-icon warning">
                                    <FaClock />
                                </div>

                                <div>

                                    <span>
                                        Batas Terlambat
                                    </span>

                                    <strong>
                                        {formatSettingTime(
                                            sekolahSetting?.batas_terlambat
                                        )}
                                    </strong>

                                </div>

                            </div>


                            <div className="schedule-item">

                                <div className="schedule-icon pulang">
                                    <FaSignOutAlt />
                                </div>

                                <div>

                                    <span>
                                        Jam Pulang
                                    </span>

                                    <strong>
                                        {formatSettingTime(
                                            sekolahSetting?.jam_pulang
                                        )}
                                    </strong>

                                </div>

                            </div>

                        </div>

                    </div>


                    {/* STATUS IZIN & ALPA */}

                    {izinDiproses && (

                        <div className="attendance-notice pending">

                            <div className="notice-icon">
                                <FaClock />
                            </div>

                            <div>

                                <strong>
                                    Pengajuan Sedang Diproses
                                </strong>

                                <span>
                                    Pengajuan{" "}
                                    {izinStatus?.jenis === "izin"
                                        ? "izin"
                                        : "sakit"}{" "}
                                    sedang diperiksa
                                    oleh guru.
                                </span>

                            </div>

                        </div>
                    )}


                    {izinDisetujui && (

                        <div className="attendance-notice approved">

                            <div className="notice-icon">
                                <FaCheckCircle />
                            </div>

                            <div>

                                <strong>
                                    {izinStatus?.jenis === "izin"
                                        ? "Izin Disetujui"
                                        : "Sakit Disetujui"}
                                </strong>

                                <span>
                                    Pengajuan kamu telah
                                    disetujui oleh guru.
                                </span>

                            </div>

                        </div>
                    )}


                    {izinDitolak && (

                        <div className="attendance-notice rejected">

                            <div className="notice-icon">
                                <FaTimesCircle />
                            </div>

                            <div>

                                <strong>
                                    Pengajuan Ditolak
                                </strong>

                                <span>
                                    Pengajuan{" "}
                                    {izinStatus?.jenis === "izin"
                                        ? "izin"
                                        : "sakit"}{" "}
                                    ditolak oleh guru.
                                    Kamu dapat mengajukan
                                    kembali.
                                </span>

                            </div>

                        </div>
                    )}


                    {isAlpa && (

                        <div className="attendance-notice rejected">

                            <div className="notice-icon">
                                <FaTimesCircle />
                            </div>

                            <div>

                                <strong>
                                    Status Kehadiran: Alpa
                                </strong>

                                <span>
                                    Waktu absensi sekolah hari ini telah berakhir dan Anda belum melakukan absensi.
                                </span>

                            </div>

                        </div>
                    )}


                    {!hariMasuk && (

                        <div className="attendance-notice holiday">

                            <div className="notice-icon">
                                <FaCalendarDay />
                            </div>

                            <div>

                                <strong>
                                    Hari Libur
                                </strong>

                                <span>
                                    Hari{" "}
                                    {getDayName()}{" "}
                                    merupakan hari libur
                                    sesuai pengaturan
                                    sekolah.
                                </span>

                            </div>

                        </div>
                    )}


                    {/* PILIHAN KEHADIRAN */}

                    <div className="choice-card">

                        <div className="section-title">

                            <div>

                                <span className="section-eyebrow">
                                    KEHADIRAN
                                </span>

                                <h2>
                                    Pilih Kehadiran
                                </h2>

                                <p>
                                    Pilih tindakan yang
                                    ingin dilakukan.
                                </p>

                            </div>

                        </div>


                        <div className="attendance-choice">

                            <button
                                type="button"
                                className={
                                    `choice-button ${
                                        sudahMasuk
                                            ? "pulang"
                                            : "masuk"
                                    }`
                                }
                                disabled={
                                    isActionDisabled
                                }
                                onClick={() =>
                                    openAbsen(
                                        sudahMasuk
                                            ? "pulang"
                                            : "masuk"
                                    )
                                }
                            >

                                <div className="choice-button-icon">

                                    {sudahMasuk
                                        ? <FaSignOutAlt />
                                        : <FaSignInAlt />
                                    }

                                </div>

                                <div>

                                    <strong>
                                        {sudahMasuk
                                            ? "Pulang"
                                            : "Masuk"
                                        }
                                    </strong>

                                    <span>
                                        {sudahMasuk
                                            ? "Lakukan absensi pulang"
                                            : "Lakukan absensi masuk"
                                        }
                                    </span>

                                </div>

                            </button>


                            <button
                                type="button"
                                className="choice-button izin"
                                disabled={
                                    isActionDisabled
                                }
                                onClick={() => {

                                    setIzinJenis(
                                        "izin"
                                    );

                                    clearAlert();

                                    setView(
                                        "izin"
                                    );

                                }}
                            >

                                <div className="choice-button-icon">
                                    <FaCalendarDay />
                                </div>

                                <div>

                                    <strong>
                                        Izin
                                    </strong>

                                    <span>
                                        {sudahMasuk
                                            ? "Ajukan izin pulang"
                                            : "Ajukan izin"
                                        }
                                    </span>

                                </div>

                            </button>


                            <button
                                type="button"
                                className="choice-button sakit"
                                disabled={
                                    isActionDisabled
                                }
                                onClick={() => {

                                    setIzinJenis(
                                        "sakit"
                                    );

                                    clearAlert();

                                    setView(
                                        "izin"
                                    );

                                }}
                            >

                                <div className="choice-button-icon">
                                    <FaFileAlt />
                                </div>

                                <div>

                                    <strong>
                                        Sakit
                                    </strong>

                                    <span>
                                        {sudahMasuk
                                            ? "Ajukan sakit pulang"
                                            : "Ajukan sakit"
                                        }
                                    </span>

                                </div>

                            </button>

                        </div>


                        <div className="attendance-requirement">

                            <div
                                className={
                                    `requirement ${
                                        sudahMasuk
                                            ? "done"
                                            : ""
                                    }`
                                }
                            >

                                {sudahMasuk
                                    ? <FaCheckCircle />
                                    : <FaSignInAlt />
                                }

                                <span>
                                    {sudahMasuk
                                        ? "Sudah masuk"
                                        : "Belum masuk"
                                    }
                                </span>

                            </div>


                            <div
                                className={
                                    `requirement ${
                                        izinDiproses
                                            ? "pending"
                                            : izinDisetujui
                                                ? "done"
                                                : ""
                                    }`
                                }
                            >

                                {izinDiproses
                                    ? <FaClock />
                                    : izinDisetujui
                                        ? <FaCheckCircle />
                                        : <FaCalendarDay />
                                }

                                <span>
                                    {izinDiproses
                                        ? "Sedang diproses"
                                        : izinDisetujui
                                            ? "Izin/sakit disetujui"
                                            : "Izin / sakit"
                                    }
                                </span>

                            </div>


                            <div
                                className={
                                    `requirement ${
                                        sudahPulang ||
                                        izinDisetujui
                                            ? "done"
                                            : ""
                                    }`
                                }
                            >

                                {sudahPulang ||
                                izinDisetujui
                                    ? <FaCheckCircle />
                                    : <FaSignOutAlt />
                                }

                                <span>
                                    {izinDisetujui
                                        ? "Kehadiran selesai"
                                        : sudahPulang
                                            ? "Sudah pulang"
                                            : "Belum pulang"
                                    }
                                </span>

                            </div>

                        </div>

                    </div>


                    {renderTimeline()}

                </>
            );
        };


    // =====================================================
    // TIMELINE
    // =====================================================

    const renderTimeline =
        () => {

            return (

                <div className="timeline-card">

                    <div className="section-title">

                        <div>

                            <span className="section-eyebrow">
                                AKTIVITAS
                            </span>

                            <h2>
                                Timeline Hari Ini
                            </h2>

                            <p>
                                Riwayat aktivitas
                                absensi hari ini.
                            </p>

                        </div>

                    </div>


                    {timeline.length === 0 ? (

                        <div className="timeline-empty">

                            <FaClock />

                            <span>
                                Belum ada aktivitas
                                absensi hari ini.
                            </span>

                        </div>

                    ) : (

                        <div className="timeline">

                            {timeline.map(
                                (
                                    item,
                                    index
                                ) => (

                                    <div
                                        className="timeline-item"
                                        key={
                                            item.id ||
                                            index
                                        }
                                    >

                                        <div className="timeline-line">

                                            <div className="timeline-dot">
                                                <FaCheckCircle />
                                            </div>

                                        </div>


                                        <div className="timeline-content">

                                            <strong>
                                                {
                                                    item.keterangan ||
                                                    "Aktivitas"
                                                }
                                            </strong>

                                            <span>
                                                {formatTime(
                                                    item.waktu
                                                )}
                                            </span>

                                        </div>

                                    </div>
                                )
                            )}

                        </div>
                    )}

                </div>
            );
        };


    // =====================================================
    // ABSENSI CAMERA + GPS
    // =====================================================

    const renderAbsensi =
        () => {

            const isMasuk =
                absenType === "masuk";


            return (

                <>

                    {renderSubpageHeader(

                            "ABSENSI",

                            isMasuk
                                ? "Absen Masuk"
                                : "Absen Pulang",

                            "Ambil foto dan pastikan lokasi GPS berada dalam radius sekolah.",

                        () => {

                            stopCamera();


                            if (
                                photoPreview
                            ) {

                                URL.revokeObjectURL(
                                    photoPreview
                                );
                            }


                            setPhotoPreview(
                                null
                            );

                            setPhotoBlob(
                                null
                            );


                            clearAlert();


                            setView(
                                "detail"
                            );
                        }
                    )}


                    {/* CAMERA + MAP */}

                    <div className="absensi-main-grid">

                        {/* CAMERA CARD */}

                        <div className="camera-card">

                            <div className="section-title">

                                <div>

                                    <span className="section-eyebrow">
                                        VERIFIKASI FOTO
                                    </span>

                                    <h2>
                                        Foto Absensi
                                    </h2>

                                    <p>
                                        Foto harus diambil
                                        langsung menggunakan
                                        kamera.
                                    </p>

                                </div>

                            </div>


                            <canvas
                                ref={canvasRef}
                                hidden
                            />


                            <div className="camera-content">

                                {cameraActive ? (

                                    <div className="camera-container">

                                        <video
                                            ref={videoRef}
                                            autoPlay
                                            playsInline
                                            muted
                                        />


                                        <div className="camera-controls">

                                            <button
                                                type="button"
                                                className="capture-button"
                                                onClick={
                                                    capturePhoto
                                                }
                                            >

                                                <FaCamera />

                                                <span>
                                                    Ambil Foto
                                                </span>

                                            </button>

                                        </div>

                                    </div>

                                ) : photoPreview ? (

                                    <div className="photo-result">

                                        <div className="photo-preview-wrapper">

                                            <img
                                                src={
                                                    photoPreview
                                                }
                                                alt="Foto absensi"
                                            />

                                            <div className="photo-preview-badge">

                                                <FaCheckCircle />

                                                Foto siap digunakan

                                            </div>

                                        </div>


                                        <div className="photo-result-actions">

                                            <button
                                                type="button"
                                                onClick={
                                                    retakePhoto
                                                }
                                            >

                                                <FaCamera />

                                                Foto Ulang

                                            </button>

                                        </div>

                                    </div>

                                ) : (

                                    <div className="camera-placeholder">

                                        <div className="camera-placeholder-icon">
                                            <FaCamera />
                                        </div>

                                        <strong>
                                            Kamera belum aktif
                                        </strong>

                                        <span>
                                            Aktifkan kamera
                                            untuk mengambil
                                            foto absensi.
                                        </span>


                                        <button
                                            type="button"
                                            className="start-camera-button"
                                            onClick={
                                                startCamera
                                            }
                                        >

                                            <FaCamera />

                                            Buka Kamera

                                        </button>

                                    </div>

                                )}

                            </div>


                            {photoBlob && (

                                <div className="photo-info">

                                    <FaCheckCircle />

                                    <span>
                                        Foto berhasil
                                        diambil
                                    </span>

                                </div>
                            )}

                        </div>


                        {/* MAP CARD */}

                        <div className="map-card">

                            <div className="section-title">

                                <div>

                                    <span className="section-eyebrow">
                                        VERIFIKASI LOKASI
                                    </span>

                                    <h2>
                                        Lokasi Anda
                                    </h2>

                                    <p>
                                        Pastikan posisi Anda
                                        berada di dalam
                                        radius sekolah.
                                    </p>

                                </div>


                                <button
                                    type="button"
                                    className="refresh-location"
                                    onClick={() =>
                                        getLocation()
                                            .catch(
                                                () => {}
                                            )
                                    }
                                    disabled={
                                        locationLoading
                                    }
                                >

                                    {locationLoading

                                        ? (
                                            <FaSpinner
                                                className="spin"
                                            />
                                        )

                                        : (
                                            <FaLocationArrow />
                                        )
                                    }

                                </button>

                            </div>


                            <div className="map-wrapper">

                                {location ? (

                                    <MapContainer
                                        center={[
                                            location.latitude,
                                            location.longitude
                                        ]}
                                        zoom={17}
                                        scrollWheelZoom
                                        className="attendance-map"
                                    >

                                        <TileLayer
                                            attribution="&copy; OpenStreetMap contributors"
                                            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                                        />


                                        <MapCenter
                                            position={
                                                location
                                            }
                                        />


                                        <Marker
                                            position={[
                                                location.latitude,
                                                location.longitude
                                            ]}
                                        />


                                        {schoolLocationValid &&
                                        schoolRadiusValid && (

                                            <Circle
                                                center={[
                                                    schoolLatitude,
                                                    schoolLongitude
                                                ]}
                                                radius={
                                                    schoolRadius
                                                }
                                                pathOptions={{
                                                    color:
                                                        "#2563eb",

                                                    fillColor:
                                                        "#2563eb",

                                                    fillOpacity:
                                                        0.18,

                                                    weight:
                                                        2
                                                }}
                                            />

                                        )}

                                    </MapContainer>

                                ) : (

                                    <div className="map-empty">

                                        <FaMapMarkerAlt />

                                        <strong>
                                            Lokasi belum
                                            tersedia
                                        </strong>

                                        <span>
                                            Izinkan akses
                                            lokasi untuk
                                            melihat posisi
                                            Anda.
                                        </span>


                                        <button
                                            type="button"
                                            onClick={() =>
                                                getLocation()
                                                    .catch(
                                                        () => {}
                                                    )
                                            }
                                        >
                                            Aktifkan GPS
                                        </button>

                                    </div>

                                )}

                            </div>


                            {schoolLocationValid &&
                            schoolRadiusValid && (

                                <div className="school-radius-info">

                                    <div className="school-radius-icon">
                                        <FaMapMarkerAlt />
                                    </div>


                                    <div>

                                        <span>
                                            Batas area absensi
                                        </span>

                                        <strong>
                                            Radius{" "}
                                            {schoolRadius}{" "}
                                            meter
                                        </strong>

                                    </div>

                                </div>
                            )}


                            {location && (

                                <div className="location-detail">

                                    <div>

                                        <span>
                                            Latitude
                                        </span>

                                        <strong>
                                            {location.latitude.toFixed(
                                                6
                                            )}
                                        </strong>

                                    </div>


                                    <div>

                                        <span>
                                            Longitude
                                        </span>

                                        <strong>
                                            {location.longitude.toFixed(
                                                6
                                            )}
                                        </strong>

                                    </div>


                                    <div>

                                        <span>
                                            Akurasi GPS
                                        </span>

                                        <strong>
                                            ±
                                            {Math.round(
                                                location.accuracy
                                            )}
                                            m
                                        </strong>

                                    </div>

                                </div>
                            )}

                        </div>

                    </div>


                    {/* ACTION CARD */}

                    <div className="action-card">

                        <div className="section-title">

                            <div>

                                <span className="section-eyebrow">
                                    KONFIRMASI
                                </span>

                                <h2>
                                    Konfirmasi Absensi
                                </h2>

                                <p>
                                    Pastikan foto dan GPS
                                    sudah tersedia.
                                </p>

                            </div>

                        </div>


                        <div className="verification-status">

                            <div
                                className={
                                    `verification-item ${
                                        photoBlob
                                            ? "done"
                                            : ""
                                    }`
                                }
                            >

                                {photoBlob
                                    ? <FaCheckCircle />
                                    : <FaCamera />
                                }

                                <span>
                                    Foto kamera
                                </span>

                            </div>


                            <div
                                className={
                                    `verification-item ${
                                        location
                                            ? "done"
                                            : ""
                                    }`
                                }
                            >

                                {location
                                    ? <FaCheckCircle />
                                    : <FaMapMarkerAlt />
                                }

                                <span>
                                    Lokasi GPS
                                </span>

                            </div>

                        </div>


                        <button
                            type="button"
                            className={
                                `confirm-attendance-button ${
                                    isMasuk
                                        ? "masuk"
                                        : "pulang"
                                }`
                            }
                            disabled={
                                processing ||
                                !photoBlob ||
                                !location
                            }
                            onClick={
                                handleAbsen
                            }
                        >

                            {processing

                                ? (
                                    <FaSpinner
                                        className="spin"
                                    />
                                )

                                : isMasuk

                                    ? <FaSignInAlt />

                                    : <FaSignOutAlt />
                            }


                            {processing

                                ? "Memproses..."

                                : isMasuk

                                    ? "Konfirmasi Absen Masuk"

                                    : "Konfirmasi Absen Pulang"
                            }

                        </button>

                    </div>

                </>
            );
        };


    // =====================================================
    // FORM IZIN / SAKIT
    // =====================================================

    const renderFormIzin =
        () => {

            const isIzin =
                izinJenis === "izin";


            const sudahMasukSekarang =
                sudahMasuk;


            return (

                <>

                    {renderSubpageHeader(

                        "PENGAJUAN",

                        isIzin
                            ? "Pengajuan Izin"
                            : "Pengajuan Sakit",

                        "Pengajuan akan diperiksa dan diproses oleh guru.",

                        () => {

                            clearAlert();

                            setView(
                                "detail"
                            );
                        }
                    )}


                    <div className="izin-layout">

                        <div className="izin-card">

                            <div className="section-title">

                                <div>

                                    <span className="section-eyebrow">
                                        FORM PENGAJUAN
                                    </span>

                                    <h2>
                                        Detail Pengajuan
                                    </h2>

                                    <p>
                                        Lengkapi data
                                        berikut.
                                    </p>

                                </div>

                            </div>


                            <div className="request-warning">

                                <FaClock />

                                <span>

                                    {sudahMasukSekarang

                                        ? "Kamu sudah absen masuk. Pengajuan ini akan diproses sebagai izin/sakit pulang."

                                        : "Pengajuan ini akan diproses sebagai izin/sakit untuk hari ini."
                                    }

                                </span>

                            </div>


                            <div className="form-group">

                                <label>
                                    Jenis Pengajuan
                                </label>


                                <div className="izin-type">

                                    <button
                                        type="button"
                                        className={
                                            izinJenis === "izin"
                                                ? "active"
                                                : ""
                                        }
                                        onClick={() =>
                                            setIzinJenis(
                                                "izin"
                                            )
                                        }
                                    >

                                        <FaCalendarDay />

                                        Izin

                                    </button>


                                    <button
                                        type="button"
                                        className={
                                            izinJenis === "sakit"
                                                ? "active"
                                                : ""
                                        }
                                        onClick={() =>
                                            setIzinJenis(
                                                "sakit"
                                            )
                                        }
                                    >

                                        <FaFileAlt />

                                        Sakit

                                    </button>

                                </div>

                            </div>


                            <div className="form-group">

                                <label>

                                    Surat{" "}

                                    {isIzin
                                        ? "Izin"
                                        : "Sakit"
                                    }

                                    <span>
                                        *
                                    </span>

                                </label>


                                <label
                                    className={
                                        `file-upload ${
                                            izinFile
                                                ? "has-file"
                                                : ""
                                        }`
                                    }
                                >

                                    <FaFileAlt />


                                    <div>

                                        <strong>

                                            {izinFile
                                                ? izinFile.name
                                                : "Pilih foto surat"
                                            }

                                        </strong>


                                        <span>
                                            Gambar otomatis
                                            dikompres agar
                                            tidak terlalu besar.
                                        </span>

                                    </div>


                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={
                                            handleFileChange
                                        }
                                    />

                                </label>


                                {izinFile && (

                                    <small>

                                        Ukuran:{" "}

                                        {(
                                            izinFile.size /
                                            1024 /
                                            1024
                                        ).toFixed(2)}{" "}
                                        MB

                                    </small>
                                )}

                            </div>


                            <div className="form-group">

                                <label>
                                    Alasan
                                </label>


                                <textarea
                                    value={
                                        izinAlasan
                                    }
                                    onChange={e =>
                                        setIzinAlasan(
                                            e.target.value
                                        )
                                    }
                                    maxLength={1000}
                                    placeholder={
                                        isIzin
                                            ? "Masukkan alasan izin..."
                                            : "Masukkan alasan sakit..."
                                    }
                                />


                                <small className="textarea-counter">

                                    {izinAlasan.length}
                                    /1000

                                </small>

                            </div>


                            <button
                                type="button"
                                className={
                                    `submit-izin-button ${
                                        isIzin
                                            ? "izin"
                                            : "sakit"
                                    }`
                                }
                                disabled={
                                    izinLoading ||
                                    !izinFile
                                }
                                onClick={
                                    handleAjukanIzin
                                }
                            >

                                {izinLoading

                                    ? (
                                        <FaSpinner
                                            className="spin"
                                        />
                                    )

                                    : (
                                        <FaPaperPlane />
                                    )
                                }


                                {izinLoading

                                    ? "Mengirim pengajuan..."

                                    : `Ajukan ${
                                        isIzin
                                            ? "Izin"
                                            : "Sakit"
                                    }`
                                }

                            </button>

                        </div>


                        <div className="izin-info-card">

                            <div className="izin-info-icon">
                                <FaClock />
                            </div>


                            <h3>
                                Setelah dikirim
                            </h3>


                            <div className="info-step">

                                <span>
                                    1
                                </span>

                                <div>

                                    <strong>
                                        Diproses
                                    </strong>

                                    <p>
                                        Pengajuan menunggu
                                        pemeriksaan guru.
                                    </p>

                                </div>

                            </div>


                            <div className="info-step">

                                <span>
                                    2
                                </span>

                                <div>

                                    <strong>
                                        Guru memproses
                                    </strong>

                                    <p>
                                        Guru dapat
                                        menyetujui atau
                                        menolak pengajuan.
                                    </p>

                                </div>

                            </div>


                            <div className="info-step">

                                <span>
                                    3
                                </span>

                                <div>

                                    <strong>
                                        Status diperbarui
                                    </strong>

                                    <p>
                                        Hasil keputusan
                                        akan tampil pada
                                        halaman absensi.
                                    </p>

                                </div>

                            </div>

                        </div>

                    </div>

                </>
            );
        };


    // =====================================================
    // MAIN
    // =====================================================

    return (

        <div className="absensi-page">

            {renderAlerts()}


            {view === "detail" &&
                renderDetail()
            }


            {view === "absen" &&
                renderAbsensi()
            }


            {view === "izin" &&
                renderFormIzin()
            }

        </div>
    );
}


export default Absensi;