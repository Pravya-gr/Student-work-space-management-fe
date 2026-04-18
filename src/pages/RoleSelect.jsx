import { useNavigate } from "react-router-dom";

export default function RoleSelect() {
  const navigate = useNavigate();

  const roles = [
    { title: "Student", desc: "Access subjects, submit assignments, and take MCQ tests.", icon: "🚀", link: "/student-login", color: "#00d2ff", bg: "linear-gradient(135deg, #00d2ff, #0095ff)" },
    { title: "Teacher", desc: "Create content, manage assignments, and evaluate students.", icon: "✨", link: "/teacher-login", color: "#ec4899", bg: "linear-gradient(135deg, #ec4899, #a855f7)" },
    { title: "Admin", desc: "Oversee the entire platform, users, and analytics.", icon: "⚡", link: "/admin-login", color: "#fb923c", bg: "linear-gradient(135deg, #fb923c, #f97316)" },
  ];

  return (
    <div style={{ width: "100%", minHeight: "100vh", background: "#030712", display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", padding: "60px 20px", position: "relative", overflow: "hidden" }}>
      {/* Background Glow */}
      <div style={{ position: "absolute", width: "500px", height: "500px", background: "radial-gradient(circle, rgba(168, 85, 247, 0.1), transparent 70%)", top: "20%", left: "30%", filter: "blur(80px)" }} />

      <div style={{ textAlign: "center", position: "relative", zIndex: 2, marginBottom: 50 }}>
        <h1 style={{ fontSize: "clamp(2rem, 5vw, 3rem)", fontWeight: 800, color: "white", marginBottom: 15 }}>Choose your Portal</h1>
        <p style={{ color: "#94a3b8", fontSize: 18 }}>Select your role to continue to GroupSphere</p>
      </div>

      <div style={{ display: "flex", gap: 30, flexWrap: "wrap", justifyContent: "center", position: "relative", zIndex: 2 }}>
        {roles.map((role, i) => (
          <div key={i} onClick={() => navigate(role.link)} style={{
            width: "320px", padding: "40px 30px", borderRadius: 24, cursor: "pointer",
            background: "rgba(255,255,255,0.03)", border: `1px solid ${role.color}20`,
            backdropFilter: "blur(10px)", transition: "all 0.4s", textAlign: "center"
          }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "translateY(-10px) scale(1.02)";
              e.currentTarget.style.border = `1px solid ${role.color}`;
              e.currentTarget.style.boxShadow = `0 25px 50px ${role.color}25`;
              e.currentTarget.style.background = `linear-gradient(180deg, ${role.color}15, rgba(255,255,255,0.03))`;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "translateY(0) scale(1)";
              e.currentTarget.style.border = `1px solid ${role.color}20`;
              e.currentTarget.style.boxShadow = "none";
              e.currentTarget.style.background = "rgba(255,255,255,0.03)";
            }}
          >
            <div style={{ width: 70, height: 70, borderRadius: 20, background: role.bg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32, margin: "0 auto 25px", boxShadow: `0 10px 25px ${role.color}40` }}>{role.icon}</div>
            <h2 style={{ fontSize: 24, fontWeight: 800, color: "white", marginBottom: 12 }}>{role.title}</h2>
            <p style={{ color: "#94a3b8", fontSize: 14, lineHeight: 1.6, marginBottom: 25 }}>{role.desc}</p>
            <div style={{ display: "inline-block", padding: "10px 25px", borderRadius: "30px", background: role.bg, color: "white", fontWeight: 700, fontSize: 14, boxShadow: `0 0 20px ${role.color}30` }}>
              Enter Portal →
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}