import { useState } from "react";
import { FaChevronLeft, FaChevronRight, FaCalendarAlt } from "react-icons/fa";
import { useAppData } from "../../context/AppDataContext";
import "../../components/siswa/KalenderMingguan.css";

function formatKey(date) {
    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, "0");
    const dd = String(date.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
}

const namaHari = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
const namaHariSetting = ["minggu", "senin", "selasa", "rabu", "kamis", "jumat", "sabtu"];

function KalenderMingguan() {
    const { data } = useAppData();
    const hariLibur = data?.hariLibur || [];
    const setting = data?.sekolah;

    const [tanggalAwal, setTanggalAwal] = useState(() => {
        const today = new Date();
        const start = new Date(today);
        start.setDate(today.getDate() - today.getDay());
        start.setHours(0, 0, 0, 0);
        return start;
    });

    const [tanggalDipilih, setTanggalDipilih] = useState(new Date());

    const daftarHari = Array.from({ length: 7 }, (_, i) => {
        const date = new Date(tanggalAwal);
        date.setDate(tanggalAwal.getDate() + i);
        return date;
    });

    const getLibur = (date) => {
        const key = formatKey(date);
        return hariLibur.find(item => item.tanggal && String(item.tanggal).substring(0, 10) === key);
    };

    const isHariKerja = (date) => {
        if (!setting) return true;
        const namaSetting = namaHariSetting[date.getDay()];
        return Boolean(Number(setting[namaSetting]));
    };

    const getStatusHari = (date) => {
        const libur = getLibur(date);
        const hariKerja = isHariKerja(date);

        if (libur) {
            return { status: "holiday", label: libur.nama_libur || "Libur", libur: true };
        }
        if (!hariKerja) {
            return { status: "weekend", label: "Libur", libur: true };
        }
        return { status: "workday", label: "Masuk", libur: false };
    };

    const jumlahHariMasuk = daftarHari.filter(date => getStatusHari(date).status === "workday").length;
    const jumlahHariLibur = 7 - jumlahHariMasuk;

    const ubahMinggu = (offset) => {
        const date = new Date(tanggalAwal);
        date.setDate(date.getDate() + offset);
        setTanggalAwal(date);
    };

    const mingguIni = () => {
        const today = new Date();
        const start = new Date(today);
        start.setDate(today.getDate() - today.getDay());
        start.setHours(0, 0, 0, 0);
        setTanggalAwal(start);
        setTanggalDipilih(today);
    };

    const liburDipilih = getLibur(tanggalDipilih);
    const statusDipilih = getStatusHari(tanggalDipilih);

    return (
        <div className="weekly-calendar">
            <div className="weekly-calendar-header">
                <div>
                    <h2>Kalender 7 Hari</h2>
                    <p>{jumlahHariMasuk} hari masuk • {jumlahHariLibur} hari libur</p>
                </div>
                <div className="weekly-navigation">
                    <button type="button" onClick={() => ubahMinggu(-7)} title="Minggu Sebelumnya">
                        <FaChevronLeft />
                    </button>
                    <button type="button" className="today-week" onClick={mingguIni}>
                        Hari Ini
                    </button>
                    <button type="button" onClick={() => ubahMinggu(7)} title="Minggu Berikutnya">
                        <FaChevronRight />
                    </button>
                </div>
            </div>

            <div className="weekly-days">
                {daftarHari.map(date => {
                    const key = formatKey(date);
                    const status = getStatusHari(date);
                    const isToday = formatKey(new Date()) === key;
                    const isSelected = formatKey(tanggalDipilih) === key;
                    const isSunday = date.getDay() === 0;

                    return (
                        <button
                            key={key}
                            type="button"
                            className={`weekly-day ${isToday ? "today" : ""} ${isSelected ? "selected" : ""} ${isSunday ? "sunday" : ""} ${status.libur ? "holiday" : ""} ${status.status === "workday" ? "workday" : ""}`}
                            onClick={() => setTanggalDipilih(date)}
                        >
                            <span className="weekly-day-name">{namaHari[date.getDay()]}</span>
                            <span className="weekly-day-number">{date.getDate()}</span>
                            <span className="weekly-day-month">
                                {date.toLocaleDateString("id-ID", { month: "short" })}
                            </span>
                            <span className="weekly-day-status">
                                {status.label}
                            </span>
                            {status.libur && <span className="holiday-dot" />}
                        </button>
                    );
                })}
            </div>

            <div className="weekly-information">
                <div className="weekly-information-icon">
                    <FaCalendarAlt />
                </div>
                <div className="weekly-information-content">
                    <strong>
                        {tanggalDipilih.toLocaleDateString("id-ID", {
                            weekday: "long",
                            day: "numeric",
                            month: "long",
                            year: "numeric"
                        })}
                    </strong>
                    {liburDipilih ? (
                        <p className="holiday-text">🔴 {liburDipilih.nama_libur}</p>
                    ) : statusDipilih.libur ? (
                        <p className="holiday-text">🔴 Libur Akhir Pekan / Sekolah</p>
                    ) : (
                        <p className="workday-text">🟢 Hari Kerja / KBM Normal</p>
                    )}
                </div>
            </div>
        </div>
    );
}

export default KalenderMingguan;