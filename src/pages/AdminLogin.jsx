// import { useState, useEffect } from "react";
// import { useNavigate, Link } from "react-router-dom";
// import Captcha from "../components/Captcha";
// import API from "../api";

// export default function AdminLogin() {
//   const navigate = useNavigate();
//   const [form, setForm] = useState({ adminId: "", password: "" });
//   const [errors, setErrors] = useState({});
//   const [captchaOk, setCaptchaOk] = useState(false);
//   const [submit, setSubmit] = useState(false);

//   // Redirect if already logged in as admin
//   useEffect(() => {
//     const token = localStorage.getItem("token");
//     const user = JSON.parse(localStorage.getItem("user") || "{}");
//     if (token && user.role === "admin") {
//       navigate("/admin-dashboard", { replace: true });
//     }
//   }, []);

//   const validate = () => {
//     let e = {};
//     if (!form.adminId) e.adminId = "Admin ID required";
//     if (form.password.length < 6) e.password = "Min 6 characters";
//     if (!captchaOk) e.captcha = "Captcha incorrect";
//     setErrors(e);
//     return Object.keys(e).length === 0;
//   };

//   const login = async () => {
//     setSubmit(true);
//     setTimeout(async () => {
//       if (validate()) {
//         // Check if another user is already logged in
//         const existingToken = localStorage.getItem("token");
//         const existingUser = JSON.parse(localStorage.getItem("user") || "{}");

//         if (existingToken && existingUser.role && existingUser.role !== "admin") {
//           const confirm = window.confirm(
//             `Another user (${existingUser.username}) is already logged in. Do you want to logout them and continue?`
//           );
//           if (!confirm) return;
//           localStorage.clear();
//         }

//         try {
//           const res = await fetch(`${API}/auth/login`, {
//             method: "POST",
//             headers: { "Content-Type": "application/json" },
//             body: JSON.stringify({
//               adminId: form.adminId,
//               password: form.password,
//               role: "admin"
//             }),
//           });
//           const data = await res.json();
//           if (!res.ok) { alert(data.message || "Login failed"); return; }

//           localStorage.setItem("token", data.token);
//           localStorage.setItem("user", JSON.stringify(data.user));
//           localStorage.setItem("admin", JSON.stringify({ name: data.user.username }));

//           navigate("/admin-dashboard/teachers", { replace: true });
//         } catch (err) {
//           alert("Server error. Please try again.");
//         }
//       }
//     }, 100);
//   };

//   return (
//     <div className="auth-page">
//       <div className="auth-wrapper">
//         <div className="auth-form">
//           <h2>Admin Login</h2>

//           <label>Admin ID</label>
//           <input
//             placeholder="Enter Admin ID"
//             className={errors.adminId ? "error" : ""}
//             onChange={(e) => setForm({ ...form, adminId: e.target.value })}
//           />
//           {errors.adminId && <p className="error-text">{errors.adminId}</p>}

//           <label>Password</label>
//           <input
//             type="password"
//             placeholder="Password"
//             className={errors.password ? "error" : ""}
//             onChange={(e) => setForm({ ...form, password: e.target.value })}
//           />
//           {errors.password && <p className="error-text">{errors.password}</p>}

//           <Captcha onVerify={setCaptchaOk} trigger={submit} />
//           {errors.captcha && <p className="error-text">{errors.captcha}</p>}

//           <div className="button-group">
//             <button className="btn btn-login" onClick={login}>Login</button>
//             {/* <Link to="/admin-signup" style={{ width: "47%" }}>
//               <button className="btn btn-signup" style={{ width: "100%" }}>Sign Up</button>
//             </Link> */}
//           </div>
//           <br />
//           <center>
//             <Link to="/forgot-password" className="forgot-link">Forgot Password?</Link>
//           </center>
//         </div>
//         <div className="auth-image">
//           <img src="/img3.jpg" alt="Admin Login" />
//         </div>
//       </div>
//     </div>
//   );
// }


import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import Captcha from "../components/Captcha";
import API from "../api";

export default function AdminLogin() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ adminId: "", password: "" });
  const [errors, setErrors] = useState({});
  const [captchaOk, setCaptchaOk] = useState(false);
  const [submit, setSubmit] = useState(false);

  // Redirect if already logged in as admin
  useEffect(() => {
    const token = localStorage.getItem("token");
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    if (token && user.role === "admin") {
      navigate("/admin-dashboard", { replace: true });
    }
  }, []);

  const validate = () => {
    let e = {};
    if (!form.adminId) e.adminId = "Admin ID required";
    if (form.password.length < 6) e.password = "Min 6 characters";
    if (!captchaOk) e.captcha = "Captcha incorrect";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const login = async () => {
    setSubmit(true);
    setTimeout(async () => {
      if (validate()) {
        // Check if another user is already logged in
        const existingToken = localStorage.getItem("token");
        const existingUser = JSON.parse(localStorage.getItem("user") || "{}");

        if (existingToken && existingUser.role && existingUser.role !== "admin") {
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
              adminId: form.adminId,
              password: form.password,
              role: "admin"
            }),
          });
          const data = await res.json();
          if (!res.ok) { alert(data.message || "Login failed"); return; }

          localStorage.setItem("token", data.token);
          localStorage.setItem("user", JSON.stringify(data.user));
          localStorage.setItem("admin", JSON.stringify({ name: data.user.username }));

          navigate("/admin-dashboard/teachers", { replace: true });
        } catch (err) {
          alert("Server error. Please try again.");
        }
      }
    }, 100);
  };

  return (
    <div className="auth-page">
      <div className="auth-wrapper">
        <div className="auth-form">
          <h2>Admin Login</h2>

          <label>Admin ID</label>
          <input
            placeholder="Enter Admin ID"
            className={errors.adminId ? "error" : ""}
            onChange={(e) => setForm({ ...form, adminId: e.target.value })}
          />
          {errors.adminId && <p className="error-text">{errors.adminId}</p>}

          <label>Password</label>
          <input
            type="password"
            placeholder="Password"
            className={errors.password ? "error" : ""}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
          {errors.password && <p className="error-text">{errors.password}</p>}

          <Captcha onVerify={setCaptchaOk} trigger={submit} />
          {errors.captcha && <p className="error-text">{errors.captcha}</p>}

          {/* Updated div to center the button */}
          <div className="button-group" style={{ display: "flex", justifyContent: "center" }}>
            <button className="btn btn-login" onClick={login}>Login</button>
            {/* <Link to="/admin-signup" style={{ width: "47%" }}>
              <button className="btn btn-signup" style={{ width: "100%" }}>Sign Up</button>
            </Link> */}
          </div>
          <br />
          <center>
            <Link to="/forgot-password" className="forgot-link">Forgot Password?</Link>
          </center>
        </div>
        <div className="auth-image">
          <img src="/img3.jpg" alt="Admin Login" />
        </div>
      </div>
    </div>
  );
}