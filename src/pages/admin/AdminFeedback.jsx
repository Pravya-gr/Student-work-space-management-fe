import { useState, useEffect } from "react";
import API from "../../api";

export default function AdminFeedback() {
  const [feedbacks, setFeedbacks] = useState([]);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    const fetchFeedbacks = async () => {
      try {
        const res = await fetch(`${API}/feedback`);
        const data = await res.json();
        setFeedbacks(data);
      } catch (err) {
        console.log("Error fetching feedback:", err);
      }
    };
    fetchFeedbacks();
  }, []);

  const filtered = filter === "all"
    ? feedbacks
    : feedbacks.filter(f => f.role === filter);

  return (
    <div className="dashboard-content">
      <h2>All Feedback</h2>

      {/* Filter Buttons */}
      <div style={{ display: "flex", gap: "10px", marginBottom: "20px" }}>
        <button
          className="btn"
          style={{ background: filter === "all" ? "#4e73df" : "#6c757d" }}
          onClick={() => setFilter("all")}
        >
          All
        </button>
        <button
          className="btn"
          style={{ background: filter === "teacher" ? "#4e73df" : "#6c757d" }}
          onClick={() => setFilter("teacher")}
        >
          Teacher
        </button>
        <button
          className="btn"
          style={{ background: filter === "student" ? "#4e73df" : "#6c757d" }}
          onClick={() => setFilter("student")}
        >
          Student
        </button>
      </div>

      {filtered.length === 0 ? (
        <p>No feedback available.</p>
      ) : (
        <div className="notification-list">
          {filtered.map((f) => (
            <div key={f._id} className="notification-item">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <h4>{f.title}</h4>
                <span style={{
                  padding: "3px 10px",
                  borderRadius: "12px",
                  fontSize: "12px",
                  fontWeight: "bold",
                  background: f.role === "teacher" ? "#cce5ff" : "#d4edda",
                  color: f.role === "teacher" ? "#004085" : "#155724",
                }}>
                  {f.role === "teacher" ? "Teacher" : "Student"}
                </span>
              </div>
              <p>{f.message}</p>
              <span>{new Date(f.createdAt).toLocaleString()}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}