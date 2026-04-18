import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import Captcha from "../components/Captcha";
import API from "../api";

export default function StudentLogin() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ uucms: "", password: "" });
  const [errors, setErrors] = useState({});
  const [captchaOk, setCaptchaOk] = useState(false);

  // Redirect if already logged in as student
  useEffect(() => {
    const token = localStorage.getItem("token");
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    if (token && user.role === "student") {
      navigate("/student-dashboard", { replace: true });
    }
  }, []);

  const validate = () => {
    let e = {};
    if (!form.uucms) e.uucms = "UUCMS is required";
    if (form.password.length < 6) e.password = "Minimum 6 characters";
    if (!captchaOk) e.captcha = "Captcha incorrect";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleLogin = async () => {
    if (validate()) {
      // Check if another user is already logged in
      const existingToken = localStorage.getItem("token");
      const existingUser = JSON.parse(localStorage.getItem("user") || "{}");

      if (existingToken && existingUser.role && existingUser.role !== "student") {
        const confirm = window.confirm(
          `Another user (${existingUser.username}) is already logged in. Do you want to logout them and continue?`
        );
        if (!confirm) return;
        localStorage.clear();
      }

      try {
        const res = await fetch(`${API}/auth/login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            uucms: form.uucms,
            password: form.password,
            role: "student"
          }),
        });
        const data = await res.json();
        if (!res.ok) { alert(data.message || "Login failed"); return; }

        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));
        localStorage.setItem("studentYear", data.user.year || "");
        localStorage.setItem("username", data.user.username);

        navigate("/student-dashboard", { replace: true });
      } catch (err) {
        alert("Server error. Please try again.");
      }
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-wrapper">
        <div className="auth-form">
          <h2>Student Login</h2>

          <label>UUCMS ID</label>
          <input
            placeholder="Enter UUCMS"
            className={errors.uucms ? "error" : ""}
            onChange={(e) => setForm({ ...form, uucms: e.target.value })}
          />
          {errors.uucms && <p className="error-text">{errors.uucms}</p>}

          <label>Password</label>
          <input
            type="password"
            placeholder="Password"
            className={errors.password ? "error" : ""}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
          {errors.password && <p className="error-text">{errors.password}</p>}

          <Captcha onVerify={setCaptchaOk} />
          {errors.captcha && <p className="error-text">{errors.captcha}</p>}

          <div className="button-group">
            <button className="btn btn-login" onClick={handleLogin}>Login</button>
            <Link to="/student-signup" style={{ width: "47%" }}>
              <button className="btn btn-signup" style={{ width: "100%" }}>Sign Up</button>
            </Link>
          </div>
          <br />
          <center>
            <Link to="/forgot-password" className="forgot-link">Forgot Password?</Link>
          </center>
        </div>
        <div className="auth-image">
          <img src="/img2.jpeg" alt="Student Login" />
        </div>
      </div>
    </div>
  );
}
