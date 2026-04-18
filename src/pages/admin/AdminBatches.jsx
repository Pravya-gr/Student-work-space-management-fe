import { useState, useEffect } from "react";
import API from "../../api";

export default function AdminBatches() {
  const [students, setStudents] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [archivedStudents, setArchivedStudents] = useState([]);
  const [selectedBatch, setSelectedBatch] = useState(null);
  const [activeTab, setActiveTab] = useState("students");
  const [view, setView] = useState("active"); // "active" or "archived"
  const [selectedPassoutYear, setSelectedPassoutYear] = useState(null);

  useEffect(() => {
    fetchUsers();
    fetchArchived();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await fetch(`${API}/auth/users`);
      const data = await res.json();
      setStudents(data.filter(u => u.role === "student" && u.status !== "archived"));
      setTeachers(data.filter(u => u.role === "teacher"));
    } catch (err) {
      console.log("Error:", err);
    }
  };

  const fetchArchived = async () => {
    try {
      const res = await fetch(`${API}/auth/users/archived`);
      const data = await res.json();
      setArchivedStudents(data);
    } catch (err) {
      console.log("Error fetching archived:", err);
    }
  };

  const promoteStudents = async (year) => {
    const nextYear = parseInt(year) + 1;
    const currentYear = new Date().getFullYear();

    const confirmMsg = parseInt(year) === 3
      ? `Are you sure you want to archive all 3rd year students as Passout Batch ${currentYear}?`
      : `Are you sure you want to promote all ${yearLabel(year)} students to ${yearLabel(String(nextYear))}?`;

    if (!window.confirm(confirmMsg)) return;

    try {
      const res = await fetch(`${API}/auth/users/promote/${year}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
      });
      const data = await res.json();
      if (!res.ok) { alert(data.message); return; }

      alert(data.message);
      await fetchUsers();
      await fetchArchived();
      setSelectedBatch(null);
    } catch (err) {
      alert("Error promoting students");
    }
  };

  const batches = [...new Set(students.map(s => s.year).filter(Boolean))].sort();
  const passoutYears = [...new Set(archivedStudents.map(s => s.passoutYear).filter(Boolean))].sort().reverse();

  const yearLabel = (year) => {
    if (year === "1") return "1st Year";
    if (year === "2") return "2nd Year";
    if (year === "3") return "3rd Year";
    return year;
  };

  const batchStudents = selectedBatch
    ? students.filter(s => s.year === selectedBatch)
    : [];

  // Archived passout year detail view
  if (selectedPassoutYear) {
    const passoutStudents = archivedStudents.filter(s => s.passoutYear === selectedPassoutYear);
    return (
      <div>
        <button className="btn" onClick={() => setSelectedPassoutYear(null)} style={{ marginBottom: "20px" }}>
          ← Back to Archives
        </button>

        <div className="dashboard-card" style={{ marginBottom: "25px", borderLeft: "4px solid #6c757d" }}>
          <h2>Passout Batch {selectedPassoutYear}</h2>
          <p style={{ color: "#666" }}>{passoutStudents.length} Passed Out Students</p>
        </div>

        {passoutStudents.length === 0 ? (
          <p style={{ color: "#888" }}>No students found.</p>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Username</th>
                <th>UUCMS</th>
                <th>Phone</th>
                <th>Department</th>
                <th>Passout Year</th>
              </tr>
            </thead>
            <tbody>
              {passoutStudents.map((s) => (
                <tr key={s._id}>
                  <td>{s.username}</td>
                  <td>{s.uucms}</td>
                  <td>{s.phone}</td>
                  <td>{s.dept}</td>
                  <td>{s.passoutYear}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    );
  }

  // Active batch detail view
  if (selectedBatch) {
    return (
      <div>
        <button className="btn" onClick={() => setSelectedBatch(null)} style={{ marginBottom: "20px" }}>
          ← Back to Batches
        </button>

        <div className="dashboard-card" style={{ marginBottom: "25px" }}>
          <h2>{yearLabel(selectedBatch)} Batch</h2>
          <p style={{ color: "#666" }}>
            {batchStudents.length} Student{batchStudents.length !== 1 ? "s" : ""} &nbsp;|&nbsp;
            {teachers.length} Teacher{teachers.length !== 1 ? "s" : ""}
          </p>
        </div>

        <div style={{ display: "flex", gap: "10px", marginBottom: "20px" }}>
          <button className="btn" style={{ background: activeTab === "students" ? "#4e73df" : "#6c757d" }} onClick={() => setActiveTab("students")}>
            Students ({batchStudents.length})
          </button>
          <button className="btn" style={{ background: activeTab === "teachers" ? "#4e73df" : "#6c757d" }} onClick={() => setActiveTab("teachers")}>
            Teachers ({teachers.length})
          </button>
        </div>

        {activeTab === "students" && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "15px" }}>
              <h3>{yearLabel(selectedBatch)} Students</h3>
              {parseInt(selectedBatch) < 3 ? (
                <button className="btn" style={{ background: "#28a745" }} onClick={() => promoteStudents(selectedBatch)}>
                  Promote All to {yearLabel(String(parseInt(selectedBatch) + 1))} ↑
                </button>
              ) : (
                <button className="btn" style={{ background: "#6c757d" }} onClick={() => promoteStudents(selectedBatch)}>
                  Archive as Passout Batch {new Date().getFullYear()} 🎓
                </button>
              )}
            </div>

            {batchStudents.length === 0 ? (
              <p style={{ color: "#888" }}>No students in this batch.</p>
            ) : (
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Username</th>
                    <th>UUCMS</th>
                    <th>Phone</th>
                    <th>Department</th>
                    <th>Year</th>
                  </tr>
                </thead>
                <tbody>
                  {batchStudents.map((s) => (
                    <tr key={s._id}>
                      <td>{s.username}</td>
                      <td>{s.uucms}</td>
                      <td>{s.phone}</td>
                      <td>{s.dept}</td>
                      <td>{yearLabel(s.year)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {activeTab === "teachers" && (
          <div>
            <h3 style={{ marginBottom: "15px" }}>Teachers</h3>
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Username</th>
                  <th>Teacher ID</th>
                  <th>Phone</th>
                  <th>Department</th>
                </tr>
              </thead>
              <tbody>
                {teachers.map((t) => (
                  <tr key={t._id}>
                    <td>{t.username}</td>
                    <td>{t.teacherId}</td>
                    <td>{t.phone}</td>
                    <td>{t.dept}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    );
  }

  // Main view
  return (
    <div>
      <h2>Batches</h2>

      {/* Toggle Active / Archived */}
      <div style={{ display: "flex", gap: "10px", marginBottom: "25px" }}>
        <button
          className="btn"
          style={{ background: view === "active" ? "#4e73df" : "#6c757d" }}
          onClick={() => setView("active")}
        >
          Active Batches
        </button>
        <button
          className="btn"
          style={{ background: view === "archived" ? "#6c757d" : "#adb5bd" }}
          onClick={() => setView("archived")}
        >
          Passout Archives 🎓
        </button>
      </div>

      {/* Active Batches */}
      {view === "active" && (
        <>
          <p style={{ color: "#666", marginBottom: "20px" }}>
            Batches are auto-created from student year. Use <strong>Promote All</strong> inside each batch to move students up.
          </p>
          {batches.length === 0 ? (
            <p>No active batches. Students need to register first.</p>
          ) : (
            <div className="card-container">
              {batches.map((batch) => (
                <div className="dashboard-card" key={batch}>
                  <h4>{yearLabel(batch)}</h4>
                  <p style={{ color: "#666", fontSize: "13px" }}>
                    {students.filter(s => s.year === batch).length} student{students.filter(s => s.year === batch).length !== 1 ? "s" : ""}
                  </p>
                  {parseInt(batch) < 3 ? (
                    <p style={{ fontSize: "12px", color: "#28a745", marginTop: "4px" }}>
                      Can promote to {yearLabel(String(parseInt(batch) + 1))}
                    </p>
                  ) : (
                    <p style={{ fontSize: "12px", color: "#dc3545", marginTop: "4px" }}>
                      Final Year — Archive on completion
                    </p>
                  )}
                  <button
                    className="btn"
                    style={{ marginTop: "10px" }}
                    onClick={() => { setSelectedBatch(batch); setActiveTab("students"); }}
                  >
                    View
                  </button>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* Archived Passout Batches */}
      {view === "archived" && (
        <>
          <p style={{ color: "#666", marginBottom: "20px" }}>
            Students who have completed their course are archived here by passout year.
          </p>
          {passoutYears.length === 0 ? (
            <p>No archived students yet.</p>
          ) : (
            <div className="card-container">
              {passoutYears.map((year) => (
                <div className="dashboard-card" key={year} style={{ borderLeft: "4px solid #6c757d" }}>
                  <h4>Passout Batch {year} 🎓</h4>
                  <p style={{ color: "#666", fontSize: "13px" }}>
                    {archivedStudents.filter(s => s.passoutYear === year).length} passed out students
                  </p>
                  <button
                    className="btn"
                    style={{ marginTop: "10px", background: "#6c757d" }}
                    onClick={() => setSelectedPassoutYear(year)}
                  >
                    View
                  </button>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}