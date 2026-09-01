import { useState } from "react";
import api from "../../services/api";
import { useNavigate } from "react-router-dom";
import { useAppData } from "../../context/AppDataContext";
import "../../css/login.css";
import logo from "../../assets/images/logo.svg";
import { FaEye, FaEyeSlash } from "react-icons/fa";

function Login() {
  const navigate = useNavigate();
  const { reload } = useAppData();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const login = async (e) => {
    e.preventDefault();
    setError("");

    if (username.trim() === "") {
      setError("Username wajib diisi");
      return;
    }
    if (password.trim() === "") {
      setError("Password wajib diisi");
      return;
    }

    setLoading(true);
    try {
      const response = await api.post("/login", { username, password });

      const token = response.data.token || response.data.access_token || response.data.data?.token;
      const user = response.data.user || response.data.data?.user;

      if (!token) {
        setError("Token tidak ditemukan");
        return;
      }

      // 1. Simpan ke storage
      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));

      // 2. Tembak header secara instan
      api.defaults.headers.common["Authorization"] = `Bearer ${token}`;

      // 3. Panggil ulang loadAppData di Context agar data terisi
      await reload();

      // 4. Pindah rute
      navigate("/dashboard");
    } catch (err) {
      console.error("Login Error:", err);
      setError("Username atau Password salah");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="brand">
          <div className="logo">
            <img src={logo} alt="Logo Absensi" />
          </div>
          <h1>Web Absensi Siswa</h1>
          <p>Sistem Absensi Berbasis Laravel & React</p>
        </div>

        <form className="login-form" onSubmit={login}>
          <div className="form-header">
            <h2>Selamat Datang</h2>
            <span>Silakan login menggunakan akun Anda.</span>
          </div>

          {error && <div className="error">{error}</div>}

          <input
            type="text"
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />

          <div className="password-box">
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button
              type="button"
              className="eye-btn"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <FaEyeSlash /> : <FaEye />}
            </button>
          </div>

          <button type="submit" className="login-btn" disabled={loading}>
            {loading ? "Sedang Masuk..." : "Masuk"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default Login;