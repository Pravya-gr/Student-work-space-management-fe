import { useState } from "react";

export default function Contact() {
  const [openFaq, setOpenFaq] = useState(null);

  // 🔴 CHANGE THIS TO YOUR ACTUAL GMAIL ADDRESS
  const ADMIN_EMAIL = "groupsphere163@gmail.com"; 

  // Function to open Gmail Compose directly
  const openGmail = () => {
    const subject = encodeURIComponent("GroupSphere Support Query");
    const body = encodeURIComponent("Hello GroupSphere Team,\n\nI need help with the following:\n\nMy User ID: \nIssue: \n\nThank you.");
    
    // This URL opens Gmail directly to the compose screen, pre-filling the To, Subject, and Body
    window.open(`https://mail.google.com/mail/?view=cm&fs=1&to=${ADMIN_EMAIL}&su=${subject}&body=${body}`, '_blank');
  };

  const faqs = [
    {
      q: "How do I reset my password?",
      a: "Go to the login page and click 'Forgot Password'. Enter your registered email address or User ID, and we will send an OTP to your email to securely reset it."
    },
    {
      q: "Where can I find my submitted assignments?",
      a: "Once you upload an assignment, it is permanently saved. You can view the 'Submitted Successfully' tag on that specific assignment card in your dashboard."
    },
    {
      q: "How do teachers grade assignments?",
      a: "Teachers click the 'Submissions' button on any assignment card. From there, they can download your file and assign a mark out of 100."
    },
    {
      q: "Who do I contact if I find a bug?",
      a: "Click the 'Send via Gmail' button below. It will open Gmail directly. Try to include your User ID, the page you were on, and what exactly went wrong."
    }
  ];

  const cardStyle = {
    background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)",
    backdropFilter: "blur(10px)", borderRadius: 20, padding: "35px 30px",
    transition: "all 0.4s", cursor: "pointer", width: "100%", textAlign: "left", font: "inherit", color: "inherit"
  };

  return (
    <div style={{ width: "100%", minHeight: "100vh", background: "#030712", padding: "100px 10% 80px", color: "white", position: "relative", overflow: "hidden" }}>
      <div style={{ position: "absolute", width: "500px", height: "500px", background: "radial-gradient(circle, rgba(251, 146, 60, 0.1), transparent 70%)", top: "10%", left: "10%", filter: "blur(80px)" }} />
      <div style={{ position: "absolute", width: "400px", height: "400px", background: "radial-gradient(circle, rgba(236, 72, 153, 0.1), transparent 70%)", bottom: "10%", right: "10%", filter: "blur(80px)" }} />

      <div style={{ maxWidth: "1000px", margin: "0 auto", position: "relative", zIndex: 2 }}>
        
        <div style={{ textAlign: "center", marginBottom: 60 }}>
          <p style={{ color: "#fb923c", fontWeight: 600, marginBottom: 10, letterSpacing: "1px", textTransform: "uppercase" }}>Helpdesk</p>
          <h1 style={{ fontSize: "clamp(2rem, 5vw, 3.5rem)", fontWeight: 800, marginBottom: 20 }}>How can we <span style={{ background: "linear-gradient(to right, #fb923c, #ec4899)", WebkitBackgroundClip: "text", color: "transparent" }}>help you?</span></h1>
          <p style={{ color: "#94a3b8", fontSize: 18, maxWidth: "600px", margin: "0 auto" }}>Find quick answers in our FAQ, or reach out to our support team directly via Gmail.</p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 25, marginBottom: 60 }}>
          
          {/* Email Card - Now triggers openGmail() */}
          <button onClick={openGmail} style={cardStyle}
            onMouseEnter={(e) => { e.currentTarget.style.borderColor = "#fb923c"; e.currentTarget.style.transform = "translateY(-5px)"; e.currentTarget.style.boxShadow = "0 15px 30px rgba(251,146,60,0.15)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)"; e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "none"; }}
          >
            <div style={{ width: 50, height: 50, borderRadius: 14, background: "linear-gradient(135deg, #fb923c, #f97316)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, marginBottom: 20, boxShadow: "0 8px 20px rgba(251,146,60,0.3)" }}>✉️</div>
            <h3 style={{ margin: "0 0 8px", fontSize: 18, fontWeight: 700 }}>Email Us</h3>
            <p style={{ margin: 0, fontSize: 14, color: "#94a3b8", lineHeight: 1.5 }}>{ADMIN_EMAIL}</p>
            <p style={{ margin: "8px 0 0", fontSize: 12, color: "#fb923c", fontWeight: 600 }}>Click to compose in Gmail →</p>
          </button>

          <div style={{ ...cardStyle, cursor: "default" }}
            onMouseEnter={(e) => { e.currentTarget.style.borderColor = "#ec4899"; e.currentTarget.style.transform = "translateY(-5px)"; e.currentTarget.style.boxShadow = "0 15px 30px rgba(236,72,153,0.15)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)"; e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "none"; }}
          >
            <div style={{ width: 50, height: 50, borderRadius: 14, background: "linear-gradient(135deg, #ec4899, #a855f7)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, marginBottom: 20, boxShadow: "0 8px 20px rgba(236,72,153,0.3)" }}>⏱️</div>
            <h3 style={{ margin: "0 0 8px", fontSize: 18, fontWeight: 700 }}>Response Time</h3>
            <p style={{ margin: 0, fontSize: 14, color: "#94a3b8", lineHeight: 1.5 }}>We typically reply within <strong style={{ color: "white" }}>24 to 48 hours</strong> during working days.</p>
          </div>

          <div style={{ ...cardStyle, cursor: "default" }}
            onMouseEnter={(e) => { e.currentTarget.style.borderColor = "#00d2ff"; e.currentTarget.style.transform = "translateY(-5px)"; e.currentTarget.style.boxShadow = "0 15px 30px rgba(0,210,255,0.15)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)"; e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "none"; }}
          >
            <div style={{ width: 50, height: 50, borderRadius: 14, background: "linear-gradient(135deg, #00d2ff, #0095ff)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, marginBottom: 20, boxShadow: "0 8px 20px rgba(0,210,255,0.3)" }}>🏫</div>
            <h3 style={{ margin: "0 0 8px", fontSize: 18, fontWeight: 700 }}>Working Days</h3>
            <p style={{ margin: 0, fontSize: 14, color: "#94a3b8", lineHeight: 1.5 }}>Monday - Saturday<br/><strong style={{ color: "white" }}>9:00 AM - 5:00 PM</strong></p>
          </div>
        </div>

        <div style={{ marginBottom: 60 }}>
          <h2 style={{ textAlign: "center", fontSize: 28, fontWeight: 800, marginBottom: 35 }}>Frequently Asked Questions</h2>
          
          <div style={{ display: "flex", flexDirection: "column", gap: 15, maxWidth: "800px", margin: "0 auto" }}>
            {faqs.map((faq, index) => (
              <div key={index} style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 16, overflow: "hidden", transition: "all 0.3s" }}
                onMouseEnter={(e) => e.currentTarget.style.borderColor = "rgba(255,255,255,0.15)"}
                onMouseLeave={(e) => e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)"}
              >
                <button 
                  onClick={() => setOpenFaq(openFaq === index ? null : index)} 
                  style={{ width: "100%", padding: "20px 24px", background: "none", border: "none", color: "white", fontSize: 16, fontWeight: 600, cursor: "pointer", display: "flex", justifyContent: "space-between", alignItems: "center", textAlign: "left" }}
                >
                  <span>{faq.q}</span>
                  <span style={{ color: "#fb923c", fontSize: 20, transition: "transform 0.3s", transform: openFaq === index ? "rotate(45deg)" : "rotate(0deg)" }}>+</span>
                </button>
                
                <div style={{ maxHeight: openFaq === index ? "200px" : "0", opacity: openFaq === index ? 1 : 0, transition: "all 0.3s ease", overflow: "hidden" }}>
                  <div style={{ padding: "0 24px 20px", fontSize: 15, color: "#94a3b8", lineHeight: 1.7, borderTop: "1px solid rgba(255,255,255,0.05)", paddingTop: 15 }}>
                    {faq.a}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom CTA - Now triggers openGmail() */}
        <div style={{ textAlign: "center" }}>
          <p style={{ color: "#94a3b8", fontSize: 16, marginBottom: 25 }}>Still need help? Write to us directly.</p>
          <button 
            onClick={openGmail} 
            style={{ padding: "16px 40px", background: "linear-gradient(135deg, #fb923c, #ec4899)", border: "none", borderRadius: "30px", color: "white", fontSize: 17, fontWeight: 700, cursor: "pointer", boxShadow: "0 0 30px rgba(251, 146, 60, 0.4)", transition: "0.3s" }}
            onMouseEnter={(e) => { e.currentTarget.style.boxShadow = "0 0 50px rgba(251, 146, 60, 0.6)"; e.currentTarget.style.transform = "translateY(-3px) scale(1.05)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.boxShadow = "0 0 30px rgba(251, 146, 60, 0.4)"; e.currentTarget.style.transform = "translateY(0) scale(1)"; }}
          >
            ✉️ Send via Gmail
          </button>
        </div>

      </div>
    </div>
  );
}