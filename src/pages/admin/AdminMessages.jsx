import { useState, useEffect } from "react";
import API from "../../api";

export default function AdminMessages() {
  const [messages, setMessages] = useState([]);

  useEffect(() => {
    const fetchMessages = async () => {
      try {
        const res = await fetch(`${API}/contact`);
        setMessages(await res.json());
      } catch (err) {
        console.log("Error fetching messages:", err);
      }
    };
    fetchMessages();
  }, []);

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 25 }}>
        <h3 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: "#0f172a" }}>User Messages ({messages.length})</h3>
      </div>

      {messages.length === 0 ? (
        <div style={{ textAlign: "center", padding: "60px 20px", background: "white", borderRadius: 16, border: "1px solid #e2e8f0" }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>📭</div>
          <p style={{ fontSize: 16, fontWeight: 600, color: "#64748b" }}>No messages yet</p>
          <p style={{ fontSize: 14, color: "#94a3b8", marginTop: 4 }}>Messages from the contact page will appear here.</p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {messages.map((msg, i) => (
            <div
              key={msg._id}
              style={{
                background: "white", padding: 24, borderRadius: 16,
                border: "1px solid #e2e8f0", borderLeft: `4px solid #8b5cf6`,
                boxShadow: "0 2px 8px rgba(0,0,0,0.04)", transition: "all 0.3s",
                animation: `fadeInUp 0.4s ease ${i * 0.05}s both`
              }}
              onMouseEnter={(e) => { e.currentTarget.style.transform = "translateX(6px)"; e.currentTarget.style.boxShadow = "0 6px 20px rgba(0,0,0,0.08)"; }}
              onMouseLeave={(e) => { e.currentTarget.style.transform = "translateX(0)"; e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.04)"; }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
                <div>
                  <h4 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: "#0f172a" }}>{msg.name}</h4>
                  <a href={`mailto:${msg.email}`} style={{ fontSize: 13, color: "#8b5cf6", textDecoration: "none", fontWeight: 600 }}>{msg.email}</a>
                </div>
                <span style={{ fontSize: 12, color: "#94a3b8", background: "#f1f5f9", padding: "4px 10px", borderRadius: 20, whiteSpace: "nowrap" }}>
                  {new Date(msg.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                </span>
              </div>
              
              <div style={{ background: "#f8fafc", padding: "16px", borderRadius: 10, border: "1px solid #e2e8f0" }}>
                <p style={{ margin: 0, fontSize: 14, color: "#475569", lineHeight: 1.7 }}>{msg.message}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}