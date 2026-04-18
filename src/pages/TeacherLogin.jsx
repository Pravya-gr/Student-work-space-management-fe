import { useState, useEffect, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import Captcha from "../components/Captcha";
import { AppContext } from "../context/AppContext";
import API from "../api";

export default function TeacherLogin() {
  const navigate = useNavigate();
  const { setTeacherName } = useContext(AppContext);
  const [form, setForm] = useState({ teacherId: "", password: "" });
  const [errors, setErrors] = useState({});
  const [captchaOk, setCaptchaOk] = useState(false);

  // Redirect if already logged in as teacher
  useEffect(() => {
    const token = localStorage.getItem("token");
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    if (token && user.role === "teacher") {
      navigate("/teacher-dashboard", { replace: true });
    }
  }, []);

  const validate = () => {
    let e = {};
    if (!form.teacherId) e.teacherId = "Teacher ID required";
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

      if (existingToken && existingUser.role && existingUser.role !== "teacher") {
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
            teacherId: form.teacherId,
            password: form.password,
            role: "teacher"
          }),
        });
        const data = await res.json();
        if (!res.ok) { alert(data.message || "Login failed"); return; }

        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));

        if (data.user && data.user.username) {
          setTeacherName(data.user.username);
        }

        navigate("/teacher-dashboard", { replace: true });
      } catch (err) {
        alert("Server error. Please try again.");
      }
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-wrapper">
        <div className="auth-form">
          <h2>Teacher Login</h2>

          <label>Teacher ID</label>
          <input
            className={errors.teacherId ? "error" : ""}
            value={form.teacherId}
            onChange={(e) => setForm({ ...form, teacherId: e.target.value })}
          />
          {errors.teacherId && <p className="error-text">{errors.teacherId}</p>}

          <label>Password</label>
          <input
            type="password"
            className={errors.password ? "error" : ""}
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
          {errors.password && <p className="error-text">{errors.password}</p>}

          <Captcha onVerify={setCaptchaOk} />
          {errors.captcha && <p className="error-text">{errors.captcha}</p>}

          <div className="button-group">
            <button className="btn btn-login" onClick={handleLogin}>Login</button>
            <Link to="/teacher-signup" style={{ width: "47%" }}>
              <button className="btn btn-signup" style={{ width: "100%" }}>Sign Up</button>
            </Link>
          </div>
          <br />
          <center>
            <Link to="/forgot-password" className="forgot-link">Forgot Password?</Link>
          </center>
        </div>
        <div className="auth-image">
          <img src="/img1.jpeg" alt="Teacher Login" />
        </div>
      </div>
    </div>
  );
}
