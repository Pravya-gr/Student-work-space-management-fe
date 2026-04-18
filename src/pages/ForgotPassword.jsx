import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api";

export default function ForgotPassword() {
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [form, setForm] = useState({ userId: "", email: "", otp: "", newPassword: "", confirmPassword: "" });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const inputStyle = {
    width: "100%", padding: "12px 16px", borderRadius: 8,
    border: "1.5px solid #c8e6f5", background: "#f0f8ff",
    color: "#1e293b", fontSize: 14, outline: "none",
    transition: "border-color 0.25s", fontFamily: "inherit", boxSizing: "border-box",
  };
  const inputError = { ...inputStyle, border: "1.5px solid #ef4444" };
  const labelStyle = {
    display: "block", color: "#334155", fontSize: 13,
    fontWeight: 600, marginBottom: 6, marginTop: 14,
  };
  const btnPrimary = {
    flex: 1, padding: "12px 0",
    background: "linear-gradient(135deg, #00bfff, #0099e6)",
    border: "none", borderRadius: 8, color: "white",
    fontSize: 14, fontWeight: 700, cursor: "pointer", transition: "opacity 0.2s",
  };

  const handleSendOTP = async () => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    let e = {};
    if (!form.userId) e.userId = "User ID is required";
    if (!emailRegex.test(form.email)) e.email = "Valid registered email is required";
    if (Object.keys(e).length > 0) { setErrors(e); return; }
    setLoading(true);
    try {
      const res = await fetch(`${API}/auth/forgot-password/send-otp`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: form.userId, email: form.email }),
      });
      const data = await res.json();
      if (!res.ok) { setErrors({ userId: data.message }); return; }
      setMessage(data.message);
      setStep(2);
    } catch {
      setErrors({ userId: "Server error. Please try again." });
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async () => {
    if (!form.otp) { setErrors({ otp: "Enter OTP" }); return; }
    setLoading(true);
    try {
      const res = await fetch(`${API}/auth/forgot-password/verify-otp`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: form.userId, email: form.email, otp: form.otp }),
      });
      const data = await res.json();
      if (!res.ok) { setErrors({ otp: data.message }); return; }
      setStep(3);
    } catch {
      setErrors({ otp: "Server error. Please try again." });
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async () => {
    let e = {};
    if (form.newPassword.length < 6) e.newPassword = "Minimum 6 characters";
    if (form.newPassword !== form.confirmPassword) e.confirmPassword = "Passwords do not match";
    if (Object.keys(e).length > 0) { setErrors(e); return; }
    setLoading(true);
    try {
      const res = await fetch(`${API}/auth/forgot-password/reset`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: form.userId, email: form.email, newPassword: form.newPassword }),
      });
      const data = await res.json();
      if (!res.ok) { setErrors({ newPassword: data.message }); return; }
      alert("Password reset successfully! Please login.");
      navigate("/role-select");
    } catch {
      setErrors({ newPassword: "Server error. Please try again." });
    } finally {
      setLoading(false);
    }
  };

  const steps = ["Details", "OTP", "Password"];

  return (
    <div style={{
      width: "100%", minHeight: "100vh",
      background: "linear-gradient(160deg, #0f1f3d 0%, #1a3a5c 60%, #0d2137 100%)",
      display: "flex", justifyContent: "center", alignItems: "center",
      padding: "40px 20px", gap: 28, boxSizing: "border-box",
    }}>

      {/* ── LEFT: Form card ── */}
      <div style={{
        width: "100%", maxWidth: 480, background: "white", borderRadius: 16,
        boxShadow: "0 20px 60px rgba(0,0,0,0.35)", padding: "44px 40px",
        display: "flex", flexDirection: "column", justifyContent: "center",
        minHeight: 480, boxSizing: "border-box",
      }}>

        <h2 style={{ margin: "0 0 4px", fontSize: 26, fontWeight: 800, color: "#1e293b", textAlign: "center" }}>
          Reset Password
        </h2>
        <p style={{ margin: "0 0 24px", fontSize: 13, color: "#64748b", textAlign: "center" }}>
          Verify your identity to set a new password
        </p>

        {/* Step indicator */}
        <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 6, marginBottom: 28 }}>
          {steps.map((s, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <div style={{
                width: 28, height: 28, borderRadius: "50%",
                background: step > i + 1
                  ? "linear-gradient(135deg,#10b981,#059669)"
                  : step === i + 1
                    ? "linear-gradient(135deg,#00bfff,#0099e6)"
                    : "#e2e8f0",
                color: step >= i + 1 ? "white" : "#94a3b8",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 11, fontWeight: 700,
                boxShadow: step === i + 1 ? "0 0 12px rgba(0,191,255,0.45)" : "none",
              }}>
                {step > i + 1 ? "✓" : i + 1}
              </div>
              <span style={{ fontSize: 12, fontWeight: 600, color: step === i + 1 ? "#0099e6" : "#94a3b8" }}>
                {s}
              </span>
              {i < 2 && (
                <div style={{ width: 24, height: 2, background: step > i + 1 ? "#10b981" : "#e2e8f0", borderRadius: 2 }} />
              )}
            </div>
          ))}
        </div>

        {/* Step 1: Details */}
        {step === 1 && (
          <>
            <label style={labelStyle}>User ID (UUCMS / Teacher ID / Admin ID)</label>
            <input
              style={errors.userId ? inputError : inputStyle}
              placeholder="Enter your ID"
              value={form.userId}
              onChange={e => { setForm({ ...form, userId: e.target.value }); setErrors({}); }}
              onFocus={e => (e.target.style.borderColor = "#00bfff")}
              onBlur={e => (e.target.style.borderColor = errors.userId ? "#ef4444" : "#c8e6f5")}
            />
            {errors.userId && <p style={{ color: "#ef4444", fontSize: 12, marginTop: 4 }}>{errors.userId}</p>}

            <label style={labelStyle}>Registered Email Address</label>
            <input
              type="email"
              style={errors.email ? inputError : inputStyle}
              placeholder="college@email.com"
              value={form.email}
              onChange={e => { setForm({ ...form, email: e.target.value }); setErrors({}); }}
              onFocus={e => (e.target.style.borderColor = "#00bfff")}
              onBlur={e => (e.target.style.borderColor = errors.email ? "#ef4444" : "#c8e6f5")}
            />
            {errors.email && <p style={{ color: "#ef4444", fontSize: 12, marginTop: 4 }}>{errors.email}</p>}

            <div style={{ display: "flex", gap: 12, marginTop: 24 }}>
              <button
                style={btnPrimary}
                onClick={handleSendOTP}
                disabled={loading}
                onMouseEnter={e => (e.currentTarget.style.opacity = "0.88")}
                onMouseLeave={e => (e.currentTarget.style.opacity = "1")}
              >
                {loading ? "Sending OTP…" : "Send OTP to Email"}
              </button>
            </div>
          </>
        )}

        {/* Step 2: OTP */}
        {step === 2 && (
          <>
            {message && (
              <div style={{
                background: "#f0fdf4", border: "1px solid #86efac",
                color: "#16a34a", padding: "10px 14px", borderRadius: 8,
                marginBottom: 16, fontSize: 13, fontWeight: 600,
              }}>
                ✅ {message}
              </div>
            )}

            <label style={labelStyle}>Enter OTP</label>
            <input
              type="text"
              maxLength={6}
              style={{
                ...(errors.otp ? inputError : inputStyle),
                letterSpacing: 6, fontSize: 20, textAlign: "center",
              }}
              placeholder="· · · · · ·"
              value={form.otp}
              onChange={e => { setForm({ ...form, otp: e.target.value }); setErrors({}); }}
              onFocus={e => (e.target.style.borderColor = "#00bfff")}
              onBlur={e => (e.target.style.borderColor = errors.otp ? "#ef4444" : "#c8e6f5")}
            />
            {errors.otp && <p style={{ color: "#ef4444", fontSize: 12, marginTop: 4 }}>{errors.otp}</p>}

            <div style={{ display: "flex", gap: 12, marginTop: 24 }}>
              <button
                style={btnPrimary}
                onClick={handleVerifyOTP}
                disabled={loading}
                onMouseEnter={e => (e.currentTarget.style.opacity = "0.88")}
                onMouseLeave={e => (e.currentTarget.style.opacity = "1")}
              >
                {loading ? "Verifying…" : "Verify OTP"}
              </button>
            </div>

            <p
              onClick={handleSendOTP}
              style={{ color: "#0099e6", fontSize: 13, marginTop: 14, cursor: "pointer", textAlign: "center", fontWeight: 500 }}
            >
              Didn&apos;t receive? Resend OTP
            </p>
          </>
        )}

        {/* Step 3: New Password */}
        {step === 3 && (
          <>
            <label style={labelStyle}>New Password</label>
            <input
              type="password"
              style={errors.newPassword ? inputError : inputStyle}
              placeholder="Minimum 6 characters"
              value={form.newPassword}
              onChange={e => { setForm({ ...form, newPassword: e.target.value }); setErrors({}); }}
              onFocus={e => (e.target.style.borderColor = "#00bfff")}
              onBlur={e => (e.target.style.borderColor = errors.newPassword ? "#ef4444" : "#c8e6f5")}
            />
            {errors.newPassword && <p style={{ color: "#ef4444", fontSize: 12, marginTop: 4 }}>{errors.newPassword}</p>}

            <label style={labelStyle}>Confirm New Password</label>
            <input
              type="password"
              style={errors.confirmPassword ? inputError : inputStyle}
              placeholder="Re-enter new password"
              value={form.confirmPassword}
              onChange={e => { setForm({ ...form, confirmPassword: e.target.value }); setErrors({}); }}
              onFocus={e => (e.target.style.borderColor = "#00bfff")}
              onBlur={e => (e.target.style.borderColor = errors.confirmPassword ? "#ef4444" : "#c8e6f5")}
            />
            {errors.confirmPassword && <p style={{ color: "#ef4444", fontSize: 12, marginTop: 4 }}>{errors.confirmPassword}</p>}

            <div style={{ display: "flex", gap: 12, marginTop: 24 }}>
              <button
                style={{ ...btnPrimary, background: "linear-gradient(135deg,#10b981,#059669)" }}
                onClick={handleResetPassword}
                disabled={loading}
                onMouseEnter={e => (e.currentTarget.style.opacity = "0.88")}
                onMouseLeave={e => (e.currentTarget.style.opacity = "1")}
              >
                {loading ? "Resetting…" : "Reset Password"}
              </button>
            </div>
          </>
        )}

        <p style={{ textAlign: "center", marginTop: 24, fontSize: 13, color: "#64748b" }}>
          Remember your password?{" "}
          <span
            onClick={() => navigate(-1)}
            style={{ color: "#0099e6", fontWeight: 700, cursor: "pointer" }}
          >
            Login
          </span>
        </p>

      </div>
      {/* ── end LEFT card ── */}

      {/* ── RIGHT: Illustration card ── */}
      <div style={{
        width: 340, flexShrink: 0, background: "white", borderRadius: 16,
        boxShadow: "0 20px 60px rgba(0,0,0,0.35)",
        display: "flex", flexDirection: "column", alignItems: "center",
        justifyContent: "center", padding: "40px 28px", minHeight: 480,
      }}>
        <svg viewBox="0 0 260 260" width="230" height="230" xmlns="http://www.w3.org/2000/svg">
          <ellipse cx="130" cy="145" rx="105" ry="90" fill="#e8f4fd" />
          <circle cx="130" cy="72" r="28" fill="#ffcc80" />
          <ellipse cx="130" cy="145" rx="38" ry="48" fill="#ff8a65" />
          <ellipse cx="130" cy="56" rx="28" ry="18" fill="#5d4037" />
          <rect x="102" y="56" width="56" height="14" rx="7" fill="#5d4037" />
          <circle cx="120" cy="73" r="3.5" fill="#6d4c41" />
          <circle cx="140" cy="73" r="3.5" fill="#6d4c41" />
          <path d="M122 83 Q130 89 138 83" fill="none" stroke="#6d4c41" strokeWidth="2" strokeLinecap="round" />
          <path d="M92 140 Q68 125 58 112" fill="none" stroke="#ffcc80" strokeWidth="14" strokeLinecap="round" />
          <path d="M168 140 Q185 155 188 170" fill="none" stroke="#ffcc80" strokeWidth="14" strokeLinecap="round" />
          <rect x="108" y="188" width="18" height="42" rx="9" fill="#ff7043" />
          <rect x="134" y="188" width="18" height="42" rx="9" fill="#ff7043" />
          <ellipse cx="117" cy="230" rx="14" ry="7" fill="#4e342e" />
          <ellipse cx="143" cy="230" rx="14" ry="7" fill="#4e342e" />
          <path d="M55 75 L55 105 Q55 125 75 132 Q95 125 95 105 L95 75 Z" fill="#42a5f5" />
          <path d="M60 79 L60 105 Q60 120 75 126 Q90 120 90 105 L90 79 Z" fill="#90caf9" />
          <rect x="66" y="98" width="18" height="14" rx="4" fill="white" opacity="0.95" />
          <path d="M69 98 Q69 90 75 90 Q81 90 81 98" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="75" cy="105" r="2" fill="#42a5f5" />
          <rect x="170" y="80" width="60" height="42" rx="6" fill="#fff9c4" stroke="#f9a825" strokeWidth="1.5" />
          <polyline points="170,80 200,105 230,80" fill="none" stroke="#f9a825" strokeWidth="1.5" />
          <circle cx="168" cy="62" r="4" fill="#4fc3f7" opacity="0.8" />
          <circle cx="242" cy="140" r="3" fill="#81d4fa" opacity="0.6" />
          <circle cx="40" cy="165" r="3" fill="#b3e5fc" opacity="0.7" />
          <circle cx="210" cy="58" r="2.5" fill="#ffcc80" opacity="0.8" />
        </svg>

        <p style={{ marginTop: 14, fontSize: 15, fontWeight: 700, color: "#1e3a5f", textAlign: "center" }}>
          Secure Password Reset
        </p>
        <p style={{ marginTop: 6, fontSize: 12, color: "#64748b", textAlign: "center", lineHeight: 1.6, maxWidth: 230 }}>
          Verify your identity with your registered email to safely reset your account password.
        </p>
      </div>
      {/* ── end RIGHT card ── */}

    </div>
  );
}