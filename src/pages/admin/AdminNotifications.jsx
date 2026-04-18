import { useState, useEffect } from "react";
import API from "../../api";

export default function AdminNotifications() {
  const [notifications, setNotifications] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [role, setRole] = useState("all");
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      const res = await fetch(`${API}/notifications`);
      const data = await res.json();
      setNotifications(data);
    } catch (err) {
      console.log("Error fetching notifications:", err);
    }
  };

  const publishNotification = async () => {
    if (!title || !message) return;
    try {
      const res = await fetch(`${API}/notifications`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, message, role, sentBy: "admin" }),
      });
      const data = await res.json();
      setNotifications([data, ...notifications]);
      setTitle("");
      setMessage("");
      setRole("all");
      setShowForm(false);
    } catch (err) {
      alert("Error sending notification");
    }
  };

  const filtered = filter === "all"
    ? notifications
    : notifications.filter(n => n.role === filter || n.role === "all");

  return (
    <div className="dashboard-content">
      <h2>Notifications</h2>

      <button className="btn" onClick={() => setShowForm(!showForm)} style={{ marginBottom: "15px" }}>
        {showForm ? "Cancel" : "Send Notification"}
      </button>

      {showForm && (
        <div className="notification-card">
          <input
            type="text"
            placeholder="Notification Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <textarea
            placeholder="Write your notification..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />

          {/* Role Selection */}
          <label style={{ fontWeight: "500", display: "block", marginTop: "10px", marginBottom: "6px" }}>
            Send To:
          </label>
          <div style={{ display: "flex", gap: "10px", marginBottom: "10px" }}>
            {["all", "teacher", "student"].map((r) => (
              <button
                key={r}
                onClick={() => setRole(r)}
                style={{
                  padding: "6px 16px",
                  borderRadius: "6px",
                  border: "none",
                  cursor: "pointer",
                  fontWeight: "bold",
                  background: role === r ? "#4e73df" : "#e0e0e0",
                  color: role === r ? "#fff" : "#333",
                }}
              >
                {r === "all" ? "Everyone" : r.charAt(0).toUpperCase() + r.slice(1)}
              </button>
            ))}
          </div>

          <button className="publish-btn" onClick={publishNotification}>Publish</button>
        </div>
      )}

      {/* Filter */}
      <div style={{ display: "flex", gap: "10px", marginBottom: "20px", marginTop: "15px" }}>
        {["all", "teacher", "student"].map((r) => (
          <button
            key={r}
            className="btn"
            style={{ background: filter === r ? "#4e73df" : "#6c757d" }}
            onClick={() => setFilter(r)}
          >
            {r === "all" ? "All" : r.charAt(0).toUpperCase() + r.slice(1)}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <p>No notifications available.</p>
      ) : (
        <div className="notification-list">
          {filtered.map((n) => (
            <div key={n._id} className="notification-item">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <h4>{n.title}</h4>
                <span style={{
                  padding: "3px 10px",
                  borderRadius: "12px",
                  fontSize: "12px",
                  fontWeight: "bold",
                  background: n.role === "teacher" ? "#cce5ff" : n.role === "student" ? "#d4edda" : "#fff3cd",
                  color: n.role === "teacher" ? "#004085" : n.role === "student" ? "#155724" : "#856404",
                }}>
                  {n.role === "all" ? "Everyone" : n.role.charAt(0).toUpperCase() + n.role.slice(1)}
                </span>
              </div>
              <p>{n.message}</p>
              <span>{new Date(n.createdAt).toLocaleString()}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}