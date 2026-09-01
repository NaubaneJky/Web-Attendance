import { useEffect, useState } from "react";

import {
    FaSave,
    FaSchool,
    FaMapMarkerAlt,
    FaClock,
    FaCalendarAlt,
    FaLocationArrow
} from "react-icons/fa";

import {
    MapContainer,
    TileLayer,
    Marker,
    Circle,
    useMapEvents,
    useMap
} from "react-leaflet";

import L from "leaflet";

import api from "../../services/api";

import { useAppData } from "../../context/AppDataContext";

import "leaflet/dist/leaflet.css";
import "../../css/admin/sekolah-setting.css";


// =====================================================
// DEFAULT FORM
// =====================================================

const defaultForm = {
    nama_sekolah: "",

    latitude: -6.9904485,

    longitude: 110.4095000,

    radius_meter: 100,

    jam_masuk: "07:00",

    batas_terlambat: "08:00",

    jam_pulang: "15:00",

    senin: true,

    selasa: true,

    rabu: true,

    kamis: true,

    jumat: true,

    sabtu: false,

    minggu: false
};


// =====================================================
// FIX ICON LEAFLET
// =====================================================

delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({

    iconRetinaUrl:
        "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",

    iconUrl:
        "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",

    shadowUrl:
        "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png"

});


// =====================================================
// FORMAT WAKTU
// =====================================================

const formatTime = (time) => {

    if (!time) {
        return "";
    }

    return String(time).substring(0, 5);

};


// =====================================================
// NORMALIZE DATA SEKOLAH
// =====================================================

const normalizeSetting = (data) => {

    if (!data) {
        return defaultForm;
    }


    return {

        nama_sekolah:
            data.nama_sekolah ?? "",


        latitude:
            data.latitude ??
            defaultForm.latitude,


        longitude:
            data.longitude ??
            defaultForm.longitude,


        radius_meter:
            data.radius_meter ??
            defaultForm.radius_meter,


        jam_masuk:
            formatTime(
                data.jam_masuk
            ) || defaultForm.jam_masuk,


        batas_terlambat:
            formatTime(
                data.batas_terlambat
            ) || defaultForm.batas_terlambat,


        jam_pulang:
            formatTime(
                data.jam_pulang
            ) || defaultForm.jam_pulang,


        senin:
            data.senin !== undefined
                ? Boolean(Number(data.senin))
                : defaultForm.senin,


        selasa:
            data.selasa !== undefined
                ? Boolean(Number(data.selasa))
                : defaultForm.selasa,


        rabu:
            data.rabu !== undefined
                ? Boolean(Number(data.rabu))
                : defaultForm.rabu,


        kamis:
            data.kamis !== undefined
                ? Boolean(Number(data.kamis))
                : defaultForm.kamis,


        jumat:
            data.jumat !== undefined
                ? Boolean(Number(data.jumat))
                : defaultForm.jumat,


        sabtu:
            data.sabtu !== undefined
                ? Boolean(Number(data.sabtu))
                : defaultForm.sabtu,


        minggu:
            data.minggu !== undefined
                ? Boolean(Number(data.minggu))
                : defaultForm.minggu

    };

};


// =====================================================
// MAP CLICK HANDLER
// =====================================================

function MapClickHandler({
    setLatitude,
    setLongitude
}) {

    useMapEvents({

        click(e) {

            setLatitude(
                e.latlng.lat.toFixed(7)
            );

            setLongitude(
                e.latlng.lng.toFixed(7)
            );

        }

    });

    return null;

}


// =====================================================
// MAP CONTROLLER
// =====================================================

function MapController({
    latitude,
    longitude
}) {

    const map = useMap();


    useEffect(() => {

        map.setView(
            [latitude, longitude],
            map.getZoom()
        );

    }, [
        latitude,
        longitude,
        map
    ]);


    return null;

}


// =====================================================
// SETTING COMPONENT
// =====================================================

function Setting() {


    // =================================================
    // APP DATA CONTEXT
    // =================================================

    const {
        data,
        loading: appLoading
    } = useAppData();


    // =================================================
    // FORM
    // =================================================

    const [form, setForm] = useState(
        defaultForm
    );


    // =================================================
    // SAVING
    // =================================================

    const [saving, setSaving] = useState(false);


    // =================================================
    // LOAD DATA DARI CONTEXT
    // =================================================

    useEffect(() => {

        if (
            data?.sekolah
        ) {

            setForm(
                normalizeSetting(
                    data.sekolah
                )
            );

        }

    }, [
        data?.sekolah
    ]);


    // =================================================
    // INPUT
    // =================================================

    const handleChange = (e) => {

        const {
            name,
            value,
            type,
            checked
        } = e.target;


        setForm(prev => ({

            ...prev,

            [name]:
                type === "checkbox"
                    ? checked
                    : value

        }));

    };


    // =================================================
    // SIMPAN
    // =================================================

    const handleSubmit = async (e) => {

        e.preventDefault();


        if (saving) {
            return;
        }


        try {

            setSaving(true);


            // =========================================
            // DATA YANG DIKIRIM
            // =========================================

            const payload = {

                ...form,

                latitude:
                    Number(
                        form.latitude
                    ),

                longitude:
                    Number(
                        form.longitude
                    ),

                radius_meter:
                    Number(
                        form.radius_meter
                    ),

                jam_masuk:
                    formatTime(
                        form.jam_masuk
                    ),

                batas_terlambat:
                    formatTime(
                        form.batas_terlambat
                    ),

                jam_pulang:
                    formatTime(
                        form.jam_pulang
                    ),

                senin:
                    Boolean(form.senin),

                selasa:
                    Boolean(form.selasa),

                rabu:
                    Boolean(form.rabu),

                kamis:
                    Boolean(form.kamis),

                jumat:
                    Boolean(form.jumat),

                sabtu:
                    Boolean(form.sabtu),

                minggu:
                    Boolean(form.minggu)

            };


            console.log(
                "Data dikirim:",
                payload
            );


            // =========================================
            // REQUEST API
            // =========================================

            const response =
                await api.put(
                    "/sekolah-setting",
                    payload
                );


            // =========================================
            // DATA HASIL RESPONSE
            // =========================================

            const savedData =
                response.data?.data ||
                response.data ||
                payload;


            const newData =
                normalizeSetting(
                    savedData
                );


            // =========================================
            // UPDATE FORM
            // =========================================

            setForm(
                newData
            );


            alert(
                "Pengaturan sekolah berhasil disimpan"
            );


        } catch (error) {

            console.error(
                "Gagal menyimpan pengaturan sekolah:",
                error
            );


            // =========================================
            // VALIDATION ERROR
            // =========================================

            if (
                error.response?.status === 422 &&
                error.response?.data?.errors
            ) {

                const errors =
                    error.response.data.errors;


                const firstError =
                    Object.values(errors)?.[0]?.[0];


                alert(
                    firstError ||
                    "Data yang dimasukkan tidak valid"
                );

            } else {

                alert(

                    error.response?.data?.message ||

                    "Gagal menyimpan pengaturan sekolah"

                );

            }

        } finally {

            setSaving(false);

        }

    };


    // =================================================
    // GUNAKAN LOKASI SEKARANG
    // =================================================

    const getCurrentLocation = () => {

        if (
            !navigator.geolocation
        ) {

            alert(
                "Browser tidak mendukung GPS"
            );

            return;

        }


        navigator.geolocation.getCurrentPosition(

            (position) => {

                const lat =
                    position.coords.latitude;


                const lng =
                    position.coords.longitude;


                setForm(prev => ({

                    ...prev,

                    latitude:
                        lat.toFixed(7),

                    longitude:
                        lng.toFixed(7)

                }));

            },


            (error) => {

                console.error(
                    "GPS Error:",
                    error
                );


                alert(
                    "Tidak dapat mengambil lokasi. Pastikan izin lokasi diberikan."
                );

            },


            {

                enableHighAccuracy: true,

                timeout: 10000,

                maximumAge: 0

            }

        );

    };


    // =================================================
    // KOORDINAT MAP
    // =================================================

    const latitude =
        Number(
            form.latitude
        ) || 0;


    const longitude =
        Number(
            form.longitude
        ) || 0;


    const radius =
        Number(
            form.radius_meter
        ) || 0;


    // =================================================
    // LOADING APP
    // =================================================

    if (
        appLoading &&
        !data?.sekolah
    ) {

        return (

            <div className="setting-page">

                <div className="setting-loading">

                    Memuat pengaturan sekolah...

                </div>

            </div>

        );

    }


    // =================================================
    // RENDER
    // =================================================

    return (

        <div className="setting-page">


            {/* =========================================
                HEADER
            ========================================= */}

            <div className="setting-header">

                <div>

                    <h1>
                        Pengaturan Sekolah
                    </h1>

                    <p>
                        Kelola informasi sekolah,
                        lokasi absensi, jam kerja,
                        dan hari sekolah.
                    </p>

                </div>


                <button

                    type="button"

                    className="btn-save-top"

                    onClick={handleSubmit}

                    disabled={saving}

                >

                    <FaSave />

                    {saving
                        ? "Menyimpan..."
                        : "Simpan Perubahan"
                    }

                </button>

            </div>


            <form
                onSubmit={handleSubmit}
            >


                {/* =====================================
                    INFORMASI SEKOLAH
                ===================================== */}

                <div className="setting-card">

                    <div className="setting-card-header">

                        <div className="setting-icon">

                            <FaSchool />

                        </div>

                        <div>

                            <h2>
                                Informasi Sekolah
                            </h2>

                            <p>
                                Informasi dasar sekolah.
                            </p>

                        </div>

                    </div>


                    <div className="setting-card-body">

                        <div className="form-group">

                            <label>
                                Nama Sekolah
                            </label>


                            <input

                                type="text"

                                name="nama_sekolah"

                                value={
                                    form.nama_sekolah
                                }

                                onChange={
                                    handleChange
                                }

                                required

                                disabled={saving}

                            />

                        </div>

                    </div>

                </div>


                {/* =====================================
                    LOKASI SEKOLAH
                ===================================== */}

                <div className="setting-card">

                    <div className="setting-card-header">

                        <div className="setting-icon">

                            <FaMapMarkerAlt />

                        </div>

                        <div>

                            <h2>
                                Lokasi Sekolah
                            </h2>

                            <p>
                                Digunakan untuk validasi
                                lokasi saat siswa melakukan
                                absensi.
                            </p>

                        </div>

                    </div>


                    <div className="setting-card-body">


                        {/* MAP */}

                        <div className="school-map-wrapper">

                            <MapContainer

                                center={[
                                    latitude,
                                    longitude
                                ]}

                                zoom={17}

                                scrollWheelZoom={true}

                                className="school-map"

                            >

                                <TileLayer

                                    attribution="&copy; OpenStreetMap contributors"

                                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"

                                />


                                <MapController

                                    latitude={
                                        latitude
                                    }

                                    longitude={
                                        longitude
                                    }

                                />


                                <MapClickHandler

                                    setLatitude={(
                                        value
                                    ) => {

                                        setForm(
                                            prev => ({

                                                ...prev,

                                                latitude:
                                                    value

                                            })
                                        );

                                    }}


                                    setLongitude={(
                                        value
                                    ) => {

                                        setForm(
                                            prev => ({

                                                ...prev,

                                                longitude:
                                                    value

                                            })
                                        );

                                    }}

                                />


                                {/* MARKER */}

                                <Marker

                                    position={[
                                        latitude,
                                        longitude
                                    ]}

                                    draggable={true}

                                    eventHandlers={{

                                        dragend: (e) => {

                                            const marker =
                                                e.target;


                                            const position =
                                                marker.getLatLng();


                                            setForm(
                                                prev => ({

                                                    ...prev,

                                                    latitude:
                                                        position.lat.toFixed(7),

                                                    longitude:
                                                        position.lng.toFixed(7)

                                                })
                                            );

                                        }

                                    }}

                                />


                                {/* RADIUS */}

                                <Circle

                                    center={[
                                        latitude,
                                        longitude
                                    ]}

                                    radius={
                                        radius
                                    }

                                    pathOptions={{

                                        color: "#2563eb",

                                        fillColor: "#3b82f6",

                                        fillOpacity: 0.18,

                                        weight: 2

                                    }}

                                />

                            </MapContainer>


                            <div className="map-info">

                                <FaMapMarkerAlt />

                                <span>

                                    Geser marker atau
                                    klik pada peta untuk
                                    menentukan lokasi sekolah.

                                </span>

                            </div>

                        </div>


                        {/* GPS */}

                        <button

                            type="button"

                            className="btn-location"

                            onClick={
                                getCurrentLocation
                            }

                            disabled={saving}

                        >

                            <FaLocationArrow />

                            Gunakan Lokasi Saya

                        </button>


                        {/* KOORDINAT */}

                        <div className="form-grid">


                            {/* LATITUDE */}

                            <div className="form-group">

                                <label>
                                    Latitude
                                </label>


                                <input

                                    type="number"

                                    step="any"

                                    name="latitude"

                                    value={
                                        form.latitude
                                    }

                                    onChange={
                                        handleChange
                                    }

                                    required

                                    disabled={saving}

                                />

                            </div>


                            {/* LONGITUDE */}

                            <div className="form-group">

                                <label>
                                    Longitude
                                </label>


                                <input

                                    type="number"

                                    step="any"

                                    name="longitude"

                                    value={
                                        form.longitude
                                    }

                                    onChange={
                                        handleChange
                                    }

                                    required

                                    disabled={saving}

                                />

                            </div>


                            {/* RADIUS */}

                            <div className="form-group">

                                <label>
                                    Radius Absensi
                                </label>


                                <div className="input-unit">

                                    <input

                                        type="number"

                                        min="10"

                                        name="radius_meter"

                                        value={
                                            form.radius_meter
                                        }

                                        onChange={
                                            handleChange
                                        }

                                        required

                                        disabled={saving}

                                    />

                                    <span>
                                        meter
                                    </span>

                                </div>


                                <small>

                                    Siswa harus berada
                                    dalam radius ini
                                    untuk melakukan
                                    absensi.

                                </small>

                            </div>

                        </div>

                    </div>

                </div>


                {/* =====================================
                    JAM ABSENSI
                ===================================== */}

                <div className="setting-card">

                    <div className="setting-card-header">

                        <div className="setting-icon">

                            <FaClock />

                        </div>


                        <div>

                            <h2>
                                Jam Absensi
                            </h2>

                            <p>

                                Atur waktu masuk,
                                keterlambatan,
                                dan pulang.

                            </p>

                        </div>

                    </div>


                    <div className="setting-card-body">

                        <div className="form-grid">


                            {/* JAM MASUK */}

                            <div className="form-group">

                                <label>
                                    Jam Masuk
                                </label>


                                <input

                                    type="time"

                                    name="jam_masuk"

                                    value={
                                        form.jam_masuk
                                    }

                                    onChange={
                                        handleChange
                                    }

                                    required

                                    disabled={saving}

                                />

                            </div>


                            {/* BATAS TERLAMBAT */}

                            <div className="form-group">

                                <label>
                                    Batas Terlambat
                                </label>


                                <input

                                    type="time"

                                    name="batas_terlambat"

                                    value={
                                        form.batas_terlambat
                                    }

                                    onChange={
                                        handleChange
                                    }

                                    required

                                    disabled={saving}

                                />

                            </div>


                            {/* JAM PULANG */}

                            <div className="form-group">

                                <label>
                                    Jam Pulang
                                </label>


                                <input

                                    type="time"

                                    name="jam_pulang"

                                    value={
                                        form.jam_pulang
                                    }

                                    onChange={
                                        handleChange
                                    }

                                    required

                                    disabled={saving}

                                />

                            </div>

                        </div>

                    </div>

                </div>


                {/* =====================================
                    HARI SEKOLAH
                ===================================== */}

                <div className="setting-card">

                    <div className="setting-card-header">

                        <div className="setting-icon">

                            <FaCalendarAlt />

                        </div>


                        <div>

                            <h2>
                                Hari Sekolah
                            </h2>

                            <p>

                                Tentukan hari yang
                                digunakan untuk
                                kegiatan sekolah.

                            </p>

                        </div>

                    </div>


                    <div className="setting-card-body">

                        <div className="days-grid">


                            {[

                                ["senin", "Senin"],

                                ["selasa", "Selasa"],

                                ["rabu", "Rabu"],

                                ["kamis", "Kamis"],

                                ["jumat", "Jumat"],

                                ["sabtu", "Sabtu"],

                                ["minggu", "Minggu"]

                            ].map(

                                ([key, label]) => (

                                    <label

                                        className={

                                            form[key]

                                                ? "day-item active"

                                                : "day-item"

                                        }

                                        key={key}

                                    >

                                        <input

                                            type="checkbox"

                                            name={key}

                                            checked={
                                                Boolean(
                                                    form[key]
                                                )
                                            }

                                            onChange={
                                                handleChange
                                            }

                                            disabled={
                                                saving
                                            }

                                        />


                                        <span>
                                            {label}
                                        </span>

                                    </label>

                                )

                            )}

                        </div>

                    </div>

                </div>


            </form>

        </div>

    );

}


export default Setting;