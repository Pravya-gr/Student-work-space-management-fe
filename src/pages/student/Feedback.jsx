import { useState, useEffect } from "react";
import API from "../../api";

export default function Feedback() {
  const [feedbacks, setFeedbacks] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
  const fetchFeedbacks = async () => {
    try {
      const res = await fetch(`${API}/feedback?role=student`);
      const data = await res.json();
      setFeedbacks(data);
    } catch (err) {
      console.log("Error fetching feedback:", err);
    }
  };
  fetchFeedbacks();
}, []);

  const publishFeedback = async () => {
    if (!title || !message) return;
    try {
      const user = JSON.parse(localStorage.getItem("user"));
      const res = await fetch(`${API}/feedback`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          message,
          role: "student",
          postedBy: user?.id,
        }),
      });
      const data = await res.json();
      setFeedbacks([data, ...feedbacks]);
      setTitle("");
      setMessage("");
      setShowForm(false);
    } catch (err) {
      alert("Error publishing feedback");
    }
  };

  return (
    <div className="dashboard-content">
      <h2>Feedback</h2>

      <button className="btn" onClick={() => setShowForm(true)}>
        Add Feedback
      </button>

      {showForm && (
        <div className="notification-card">
          <input
            type="text"
            placeholder="Feedback Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <textarea
            placeholder="Write your feedback..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
          <button className="publish-btn" onClick={publishFeedback}>Publish</button>
        </div>
      )}

      <div className="notification-list">
        {feedbacks.length === 0 ? (
          <p>No feedback yet.</p>
        ) : (
          feedbacks.map((f) => (
            <div key={f._id} className="notification-item">
              <h4>{f.title}</h4>
              <p>{f.message}</p>
              <span>{new Date(f.createdAt).toLocaleString()}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}