import { useState, useEffect } from "react";
import API from "../../api";

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");

 useEffect(() => {
  const fetchNotifications = async () => {
    try {
      const res = await fetch(`${API}/notifications?role=teacher`);
      const data = await res.json();
      setNotifications(data);
    } catch (err) {
      console.log("Error fetching notifications:", err);
    }
  };
  fetchNotifications();
}, []);

  const publishNotification = async () => {
    if (!title || !message) return;
    try {
      const user = JSON.parse(localStorage.getItem("user"));
      const res = await fetch(`${API}/notifications`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, message, teacherId: user?.id }),
      });
      const data = await res.json();
      setNotifications([data, ...notifications]);
      setTitle("");
      setMessage("");
      setShowForm(false);
    } catch (err) {
      alert("Error publishing notification");
    }
  };

  return (
    <div className="dashboard-content">
      <h2>Notifications</h2>

      <button className="btn" onClick={() => setShowForm(true)}>
        Add Notification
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
          <button className="publish-btn" onClick={publishNotification}>Publish</button>
        </div>
      )}

      <div className="notification-list">
        {notifications.length === 0 ? (
          <p>No notifications yet.</p>
        ) : (
          notifications.map((n) => (
            <div key={n._id} className="notification-item">
              <h4>{n.title}</h4>
              <p>{n.message}</p>
              <span>{new Date(n.createdAt).toLocaleString()}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}