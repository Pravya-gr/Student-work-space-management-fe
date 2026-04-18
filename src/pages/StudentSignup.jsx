import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api";

export default function StudentSignup() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    username: "", uucms: "", phone: "", email: "",
    password: "", confirmPassword: "", year: "", dept: "BCA"
  });
  const [errors, setErrors] = useState({});

  const validate = () => {
    let e = {};
    if (!form.username || form.username.length < 3) e.username = "Username must be at least 3 characters";
    if (!form.uucms || form.uucms.length < 6) e.uucms = "UUCMS must be at least 6 characters";
    if (!/^\d{10}$/.test(form.phone)) e.phone = "Valid 10-digit phone number required";
    if (!form.email || !/\S+@\S+\.\S+/.test(form.email)) e.email = "Valid email required";
    if (!form.year) e.year = "Year of joining required";
    if (form.password.length < 6) e.password = "Minimum 6 characters";
    if (form.password !== form.confirmPassword) e.confirmPassword = "Passwords do not match";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async () => {
    if (validate()) {
      try {
        const res = await fetch(`${API}/auth/register`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...form, role: "student" }),
        });
        const data = await res.json();
        if (!res.ok) { alert(data.message || "Signup failed"); return; }
        localStorage.setItem("studentYear", form.year);
        alert("Signup successful! Please login.");
        navigate("/student-login");
      } catch (err) {
        alert("Server error. Please try again.");
      }
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-wrapper">
        <div className="auth-form">
          <h2>Student Signup</h2>

          <label>Username</label>
          <input placeholder="Min 3 characters" className={errors.username ? "error" : ""}
            onChange={e => setForm({ ...form, username: e.target.value })} />
          {errors.username && <p className="error-text">{errors.username}</p>}

          <label>UUCMS ID</label>
          <input placeholder="Min 6 characters (unique)" className={errors.uucms ? "error" : ""}
            onChange={e => setForm({ ...form, uucms: e.target.value })} />
          {errors.uucms && <p className="error-text">{errors.uucms}</p>}

          <label>Phone Number</label>
          <input placeholder="10-digit phone number" className={errors.phone ? "error" : ""}
            onChange={e => setForm({ ...form, phone: e.target.value })} />
          {errors.phone && <p className="error-text">{errors.phone}</p>}

          <label>Email Address</label>
          <input type="email" placeholder="Enter email" className={errors.email ? "error" : ""}
            onChange={e => setForm({ ...form, email: e.target.value })} />
          {errors.email && <p className="error-text">{errors.email}</p>}

          <label>Current Year</label>
          <select className="input-field" value={form.year}
            onChange={e => setForm({ ...form, year: e.target.value })}>
            <option value="">Select Current Year</option>
            <option value="1">1st Year</option>
            <option value="2">2nd Year</option>
            <option value="3">3rd Year</option>
          </select>
          {errors.year && <p className="error-text">{errors.year}</p>}

          <label>Department</label>
          <input
            value="BCA"
            readOnly
            style={{ backgroundColor: "#f1f5f9", cursor: "not-allowed", color: "#475569", fontWeight: "600" }}
          />

          <label>Password</label>
          <input type="password" placeholder="Min 6 characters" className={errors.password ? "error" : ""}
            onChange={e => setForm({ ...form, password: e.target.value })} />
          {errors.password && <p className="error-text">{errors.password}</p>}

          <label>Confirm Password</label>
          <input type="password" placeholder="Re-enter password" className={errors.confirmPassword ? "error" : ""}
            onChange={e => setForm({ ...form, confirmPassword: e.target.value })} />
          {errors.confirmPassword && <p className="error-text">{errors.confirmPassword}</p>}

          <button className="btn btn-login" style={{ marginTop: "15px", width: "100%" }} onClick={submit}>
            Register
          </button>
          <p style={{ textAlign: "center", marginTop: "12px", fontSize: "13px", color: "#64748b" }}>
            Already have an account?{" "}
            <span onClick={() => navigate("/student-login")} style={{ color: "#4f8ef7", cursor: "pointer", fontWeight: "600" }}>
              Login
            </span>
          </p>
        </div>
        <div className="auth-image">
          <img src="/img2.jpeg" alt="Student Signup" />
        </div>
      </div>
    </div>
  );
}