
import { useState } from "react";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "../App.css";

const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV
    ? "http://localhost:5000"
    : "https://zeal-connect-api.onrender.com");

function Login() {
  const navigate = useNavigate();

  const [isStudent, setIsStudent] = useState(true);
  const [loginId, setLoginId] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!loginId.trim()) {
      alert(
        isStudent
          ? "Please enter your Register Number."
          : "Please enter your Username."
      );
      return;
    }

    if (!password.trim()) {
      alert("Please enter your Password.");
      return;
    }

    try {
      setLoading(true);

      const loginData = {
        loginId: loginId.trim(),
        password,
        role: isStudent ? "student" : "admin",
      };

      console.log("LOGIN REQUEST:", {
        loginId: loginData.loginId,
        role: loginData.role,
      });

      const response = await axios.post(
        `${API_BASE_URL}/api/users/login`,
        loginData
      );

      console.log("LOGIN RESPONSE:", response.data);

      if (response.data.token) {
        localStorage.setItem("token", response.data.token);
      }

      if (response.data.user) {
        localStorage.setItem(
          "user",
          JSON.stringify(response.data.user)
        );
      }

      const userRole = response.data.user?.role;

      if (userRole === "student") {
        alert(response.data.message || "Login Successful");
        navigate("/student");
      } else if (userRole === "admin") {
        alert(response.data.message || "Login Successful");
        navigate("/admin");
      } else {
        alert(
          "Login response received, but the user role is missing or invalid."
        );
      }
    } catch (error) {
      console.error("LOGIN ERROR:", error);
      console.error("LOGIN STATUS:", error.response?.status);
      console.error("LOGIN RESPONSE:", error.response?.data);

      if (error.response) {
        alert(
          error.response.data?.message ||
            "Login failed. Please check your credentials."
        );
      } else if (error.request) {
        alert(
          "Unable to connect to the backend server. Please check your internet connection and the Render backend status."
        );
      } else {
        alert(error.message || "Login failed.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleStudentToggle = () => {
    setIsStudent(true);
    setLoginId("");
    setPassword("");
  };

  const handleAdminToggle = () => {
    setIsStudent(false);
    setLoginId("");
    setPassword("");
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <h1>ZEAL CONNECT</h1>

        <p className="subtitle">
          Department Management Portal
        </p>

        <div className="toggle-buttons">
          <button
            type="button"
            className={isStudent ? "active" : ""}
            onClick={handleStudentToggle}
            disabled={loading}
          >
            👨‍🎓 Student
          </button>

          <button
            type="button"
            className={!isStudent ? "active" : ""}
            onClick={handleAdminToggle}
            disabled={loading}
          >
            👨‍💼 Admin
          </button>
        </div>

        <input
          type="text"
          placeholder={
            isStudent
              ? "Enter Register Number"
              : "Enter Username"
          }
          value={loginId}
          onChange={(e) => setLoginId(e.target.value)}
          autoComplete="username"
          disabled={loading}
        />

        <div className="password-container">
          <input
            type={showPassword ? "text" : "password"}
            placeholder="Enter Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            disabled={loading}
          />

          <button
            type="button"
            className="eye-icon"
            onClick={() =>
              setShowPassword((previous) => !previous)
            }
            disabled={loading}
            aria-label={
              showPassword ? "Hide password" : "Show password"
            }
          >
            {showPassword ? <FaEyeSlash /> : <FaEye />}
          </button>
        </div>

        <button
          type="button"
          className="login-btn"
          onClick={handleLogin}
          disabled={loading}
        >
          {loading ? "Logging in..." : "Login"}
        </button>

        <p className="footer">
          © MCA Department | Fatima College, Madurai
        </p>
      </div>
    </div>
  );
}

export default Login;
