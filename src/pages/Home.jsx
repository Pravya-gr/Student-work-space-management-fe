import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";

export default function Home() {
  const navigate = useNavigate();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setTimeout(() => setVisible(true), 100);
  }, []);

  // Glowing Glass Button Style
  const glassBtn = {
    padding: "14px 32px",
    borderRadius: "50px",
    border: "1px solid rgba(255,255,255,0.2)",
    background: "rgba(255, 255, 255, 0.05)",
    backdropFilter: "blur(10px)",
    color: "white",
    fontWeight: 600,
    fontSize: 16,
    cursor: "pointer",
    transition: "all 0.3s ease",
    display: "inline-block",
    textDecoration: "none",
  };

  return (
    <div style={{ position: "relative", width: "100%", minHeight: "100vh", background: "#030712", overflow: "hidden", display: "flex", flexDirection: "column" }}>
      
      {/* Animated Background Orbs */}
      <div style={{ position: "absolute", width: "600px", height: "600px", background: "radial-gradient(circle, rgba(0, 210, 255, 0.15), transparent 70%)", top: "-10%", left: "-10%", borderRadius: "50%", filter: "blur(60px)", animation: "float1 8s ease-in-out infinite" }} />
      <div style={{ position: "absolute", width: "500px", height: "500px", background: "radial-gradient(circle, rgba(236, 72, 153, 0.15), transparent 70%)", bottom: "-10%", right: "-10%", borderRadius: "50%", filter: "blur(60px)", animation: "float2 10s ease-in-out infinite" }} />
      <div style={{ position: "absolute", width: "400px", height: "400px", background: "radial-gradient(circle, rgba(251, 146, 60, 0.1), transparent 70%)", top: "40%", left: "50%", borderRadius: "50%", filter: "blur(80px)", animation: "float1 12s ease-in-out infinite" }} />

      {/* Grid Overlay for texture */}
      <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)", backgroundSize: "60px 60px", pointerEvents: "none" }} />

      {/* Hero Content */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", textAlign: "center", padding: "120px 20px 80px", position: "relative", zIndex: 2, transition: "all 1s ease", opacity: visible ? 1 : 0, transform: visible ? "translateY(0)" : "translateY(30px)" }}>
        
        {/* Badge */}
        <div style={{ padding: "8px 20px", borderRadius: "30px", border: "1px solid rgba(0, 210, 255, 0.3)", background: "rgba(0, 210, 255, 0.05)", color: "#00d2ff", fontWeight: 600, fontSize: 14, marginBottom: 30, letterSpacing: "1px", textTransform: "uppercase", backdropFilter: "blur(5px)" }}>
          ✨ Next-Gen Education Platform
        </div>

        {/* Main Heading with Gradient */}
        <h1 style={{ 
          fontSize: "clamp(2.5rem, 6vw, 4.5rem)", 
          fontWeight: 800, 
          lineHeight: 1.1, 
          maxWidth: "900px", 
          marginBottom: "25px", 
          color: "transparent", 
          background: "linear-gradient(to right, #ffffff, #00d2ff, #ec4899, #fb923c, #ffffff)",
          backgroundSize: "300% 300%",
          WebkitBackgroundClip: "text",
          animation: "gradientText 6s ease infinite",
          textShadow: "0 0 80px rgba(0, 210, 255, 0.3)"
        }}>
          Empowering Education Through Collaboration
        </h1>

        {/* Subtext */}
        <p style={{ fontSize: "18px", color: "#94a3b8", maxWidth: "600px", lineHeight: 1.8, marginBottom: "45px" }}>
          The digital workspace connecting students, teachers, and administration. Elevate learning efficiency and streamline academic workflows seamlessly.
        </p>

        {/* Buttons */}
        <div style={{ display: "flex", gap: "20px", flexWrap: "wrap", justifyContent: "center" }}>
          <button 
            onClick={() => navigate("/role-select")} 
            style={{ 
              ...glassBtn, 
              background: "linear-gradient(135deg, #00d2ff, #0095ff)", 
              border: "none", 
              color: "white", 
              boxShadow: "0 0 30px rgba(0, 210, 255, 0.4)" 
            }}
            onMouseEnter={(e) => { e.currentTarget.style.transform = "translateY(-3px) scale(1.05)"; e.currentTarget.style.boxShadow = "0 0 50px rgba(0, 210, 255, 0.6)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.transform = "translateY(0) scale(1)"; e.currentTarget.style.boxShadow = "0 0 30px rgba(0, 210, 255, 0.4)"; }}
          >
            Live Demo →
          </button>
          
          <button 
            style={glassBtn}
            onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.1)"; e.currentTarget.style.transform = "translateY(-3px)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(255, 255, 255, 0.05)"; e.currentTarget.style.transform = "translateY(0)"; }}
          >
            Learn More
          </button>
        </div>
      </div>

      {/* Bottom Feature Stats */}
      <div style={{ position: "relative", zIndex: 2, padding: "0 20px 60px", display: "flex", justifyContent: "center", gap: "40px", flexWrap: "wrap" }}>
        {[
          { num: "3", label: "Role Portals" },
          { num: "100%", label: "Real-time Sync" },
          { num: "∞", label: "Scalability" }
        ].map((stat, i) => (
          <div key={i} style={{ textAlign: "center" }}>
            <div style={{ fontSize: "32px", fontWeight: 800, background: "linear-gradient(135deg, #00d2ff, #ec4899)", WebkitBackgroundClip: "text", color: "transparent" }}>{stat.num}</div>
            <div style={{ fontSize: "14px", color: "#64748b", fontWeight: 500, marginTop: "4px" }}>{stat.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}