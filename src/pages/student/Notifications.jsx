import { useState, useEffect } from "react";
import API from "../../api";

export default function StudentNotifications() {
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const res = await fetch(`${API}/notifications?role=student`);
        const data = await res.json();
        setNotifications(data);
      } catch (err) { console.log("Error fetching notifications:", err); }
    };
    fetchNotifications();
  }, []);

  return (
    <div>
      <h3 style={{ fontSize: 18, fontWeight: 700, color: "#0f172a", marginBottom: 25 }}>Notifications ({notifications.length})</h3>

      {notifications.length === 0 ? (
        <div style={{ textAlign: "center", padding: "60px 20px", background: "white", borderRadius: 16, border: "1px solid #e2e8f0" }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>🔔</div>
          <p style={{ fontSize: 16, fontWeight: 600, color: "#64748b" }}>No notifications yet</p>
          <p style={{ fontSize: 14, color: "#94a3b8", marginTop: 4 }}>New alerts from your teachers will appear here.</p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {notifications.map((n, i) => (
            <div
              key={n._id}
              style={{
                background: "white",
                padding: "20px 24px",
                borderRadius: 14,
                border: "1px solid #e2e8f0",
                borderLeft: `4px solid #3b82f6`,
                boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
                transition: "all 0.3s",
                animation: `fadeInUp 0.4s ease ${i * 0.05}s both`
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "translateX(6px)";
                e.currentTarget.style.boxShadow = "0 6px 20px rgba(0,0,0,0.08)";
                e.currentTarget.style.borderLeftColor = "#2563eb";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateX(0)";
                e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.04)";
                e.currentTarget.style.borderLeftColor = "#3b82f6";
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
                <h4 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: "#0f172a" }}>{n.title}</h4>
                {n.sentBy && (
                  <span style={{ fontSize: 11, fontWeight: 600, color: "#3b82f6", background: "#eff6ff", padding: "4px 10px", borderRadius: 20, whiteSpace: "nowrap" }}>
                    {n.sentBy}
                  </span>
                )}
              </div>
              <p style={{ margin: 0, fontSize: 14, color: "#475569", lineHeight: 1.6, marginBottom: 10 }}>
                {n.message}
              </p>
              <span style={{ fontSize: 12, color: "#94a3b8", fontWeight: 500 }}>
                {new Date(n.createdAt).toLocaleDateString("en-US", { 
                  weekday: "short", year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" 
                })}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}