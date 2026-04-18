export default function Features() {
  const cardStyle = { background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 20, padding: "35px 25px", transition: "all 0.4s", cursor: "default" };

  const features = [
    { icon: "📚", title: "Subject Management", desc: "Organize subjects, upload materials, and publish units for students instantly.", color: "#00d2ff" },
    { icon: "📝", title: "Smart Assignments", desc: "Post assignments with deadlines, accept file submissions, and grade digitally.", color: "#ec4899" },
    { icon: "🧠", title: "Dynamic MCQs", desc: "Create multiple-choice, true/false, or descriptive quizzes with automatic grading.", color: "#a855f7" },
    { icon: "📊", title: "Performance Analytics", desc: "Track student progress visually with charts mapping assignment and quiz scores.", color: "#fb923c" },
    { icon: "🔔", title: "Real-time Alerts", desc: "Broadcast notifications to specific roles or the entire institution seamlessly.", color: "#10b981" },
    { icon: "🔒", title: "Role-Based Security", desc: "Strict separation between Admin, Teacher, and Student portals with JWT auth.", color: "#ef4444" }
  ];

  return (
    <div style={{ width: "100%", minHeight: "100vh", background: "#030712", padding: "100px 10% 80px", color: "white" }}>
      <div style={{ textAlign: "center", maxWidth: "700px", margin: "0 auto 60px" }}>
        <p style={{ color: "#ec4899", fontWeight: 600, marginBottom: 10, letterSpacing: "1px", textTransform: "uppercase" }}>Features</p>
        <h1 style={{ fontSize: "clamp(2rem, 5vw, 3.5rem)", fontWeight: 800, marginBottom: 20 }}>Everything you need to <span style={{ background: "linear-gradient(to right, #ec4899, #fb923c)", WebkitBackgroundClip: "text", color: "transparent" }}>Run a Classroom</span></h1>
        <p style={{ color: "#94a3b8", fontSize: 18 }}>A complete toolkit designed for modern educational demands.</p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 25, maxWidth: "1200px", margin: "0 auto" }}>
        {features.map((f, i) => (
          <div key={i} style={cardStyle}
            onMouseEnter={(e) => { e.currentTarget.style.borderColor = f.color; e.currentTarget.style.transform = "translateY(-8px)"; e.currentTarget.style.background = `linear-gradient(180deg, ${f.color}10, rgba(255,255,255,0.03))`; e.currentTarget.style.boxShadow = `0 20px 40px ${f.color}20`; }}
            onMouseLeave={(e) => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)"; e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.background = "rgba(255,255,255,0.03)"; e.currentTarget.style.boxShadow = "none"; }}
          >
            <div style={{ width: 50, height: 50, borderRadius: 14, background: `${f.color}15`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, marginBottom: 20 }}>{f.icon}</div>
            <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 10, color: "white" }}>{f.title}</h3>
            <p style={{ color: "#94a3b8", fontSize: 14, lineHeight: 1.7 }}>{f.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}