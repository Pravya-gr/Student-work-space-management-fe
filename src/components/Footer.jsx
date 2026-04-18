import { useLocation, Link } from "react-router-dom";

export default function Footer() {
  const location = useLocation();
  const hiddenRoutes = ["/teacher-dashboard", "/student-dashboard", "/admin-dashboard", "/teacher/subject", "/student/subject"];
  if (hiddenRoutes.some((route) => location.pathname.startsWith(route))) return null;

  const linkStyle = { textDecoration: "none", color: "#64748b", fontSize: 14, fontWeight: 500, transition: "all 0.2s" };

  return (
    <div style={{ width: "100%", background: "#030712", borderTop: "1px solid rgba(255,255,255,0.05)", padding: "60px 8% 40px", marginTop: 0 }}>
      <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 40, marginBottom: 40 }}>
        <div style={{ maxWidth: "300px" }}>
          <h3 style={{ fontSize: 24, fontWeight: 800, marginBottom: 15, background: "linear-gradient(to right, #00d2ff, #ec4899)", WebkitBackgroundClip: "text", color: "transparent" }}>GroupSphere</h3>
          <p style={{ color: "#64748b", fontSize: 14, lineHeight: 1.8 }}>Empowering Education Through Collaboration. The future of academic management is here.</p>
        </div>
        <div>
          <h4 style={{ color: "white", fontSize: 16, fontWeight: 700, marginBottom: 20 }}>Quick Links</h4>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {[{ to: "/", label: "Home" }, { to: "/about", label: "About" }, { to: "/features", label: "Features" }, { to: "/contact", label: "Contact" }].map(link => (
              <Link key={link.to} to={link.to} style={linkStyle}
                onMouseEnter={(e) => e.currentTarget.style.color = "#00d2ff"}
                onMouseLeave={(e) => e.currentTarget.style.color = "#64748b"}
              >{link.label}</Link>
            ))}
          </div>
        </div>
        <div>
          <h4 style={{ color: "white", fontSize: 16, fontWeight: 700, marginBottom: 20 }}>Portals</h4>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {[{ to: "/student-login", label: "Student", color: "#00d2ff" }, { to: "/teacher-login", label: "Teacher", color: "#ec4899" }, { to: "/admin-login", label: "Admin", color: "#fb923c" }].map(link => (
              <Link key={link.to} to={link.to} style={linkStyle}
                onMouseEnter={(e) => e.currentTarget.style.color = link.color}
                onMouseLeave={(e) => e.currentTarget.style.color = "#64748b"}
              >{link.label} Portal</Link>
            ))}
          </div>
        </div>
      </div>
      <div style={{ borderTop: "1px solid rgba(255,255,255,0.05)", paddingTop: 25, textAlign: "center" }}>
        <p style={{ color: "#475569", fontSize: 13 }}>© {new Date().getFullYear()} GroupSphere. All rights reserved.</p>
      </div>
    </div>
  );
}