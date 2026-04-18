export default function About() {
  const cardStyle = { background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", backdropFilter: "blur(10px)", borderRadius: 20, padding: "35px 30px", transition: "all 0.3s" };

  return (
    <div style={{ width: "100%", minHeight: "100vh", background: "#030712", padding: "100px 10% 80px", color: "white" }}>
      <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
        <p style={{ color: "#00d2ff", fontWeight: 600, marginBottom: 10, letterSpacing: "1px", textTransform: "uppercase" }}>About Us</p>
        <h1 style={{ fontSize: "clamp(2rem, 5vw, 3.5rem)", fontWeight: 800, marginBottom: 20, lineHeight: 1.2 }}>Built for the future of <span style={{ background: "linear-gradient(to right, #00d2ff, #ec4899)", WebkitBackgroundClip: "text", color: "transparent" }}>Education</span></h1>
        <p style={{ color: "#94a3b8", fontSize: 18, maxWidth: "700px", lineHeight: 1.8, marginBottom: 60 }}>
          GroupSphere transforms the traditional classroom into a seamless digital ecosystem. We bridge the gap between students, teachers, and administration.
        </p>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 30 }}>
          {[
            { icon: "🎯", title: "Our Mission", desc: "To provide a zero-friction platform where academic resources, assignments, and evaluations are just a click away.", color: "#00d2ff" },
            { icon: "👁️", title: "Our Vision", desc: "To become the standard operating system for educational institutions globally, making learning collaborative and boundless.", color: "#ec4899" },
            { icon: "💡", title: "Why GroupSphere?", desc: "Unlike bloated legacy systems, we offer a modern, lightning-fast interface designed specifically for the mobile-first generation.", color: "#fb923c" }
          ].map((item, i) => (
            <div key={i} style={cardStyle}
              onMouseEnter={(e) => { e.currentTarget.style.borderColor = item.color; e.currentTarget.style.transform = "translateY(-5px)"; e.currentTarget.style.boxShadow = `0 15px 30px ${item.color}15`; }}
              onMouseLeave={(e) => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)"; e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "none"; }}
            >
              <div style={{ fontSize: 40, marginBottom: 20 }}>{item.icon}</div>
              <h3 style={{ fontSize: 20, fontWeight: 700, marginBottom: 12, color: item.color }}>{item.title}</h3>
              <p style={{ color: "#94a3b8", fontSize: 15, lineHeight: 1.7 }}>{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}