import { useState, useEffect } from "react";
import API from "../../api";

export default function AdminStudents() {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const res = await fetch(`${API}/auth/users`);
        const data = await res.json();
        setStudents(data.filter(u => u.role === "student"));
      } catch (err) { console.log("Error fetching students:", err); }
    };
    fetchStudents();
  }, []);

  const filtered = students.filter(s => 
    s.username?.toLowerCase().includes(search.toLowerCase()) || 
    s.uucms?.includes(search)
  );

  return (
    <div>
      {/* Header & Search */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 25, flexWrap: "wrap", gap: 15 }}>
        <h3 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: "#0f172a" }}>Registered Students ({students.length})</h3>
        <input
          type="text"
          placeholder="Search by name or UUCMS..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ width: "280px", padding: "10px 14px", borderRadius: 10, border: "2px solid #e2e8f0", fontSize: 14, outline: "none", background: "white", transition: "0.3s" }}
          onFocus={(e) => e.target.style.borderColor = "#8b5cf6"}
          onBlur={(e) => e.target.style.borderColor = "#e2e8f0"}
        />
      </div>

      {/* Table Wrapper */}
      {filtered.length === 0 ? (
        <div style={{ textAlign: "center", padding: "60px 20px", background: "white", borderRadius: 16, border: "1px solid #e2e8f0" }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>🎓</div>
          <p style={{ fontSize: 16, fontWeight: 600, color: "#64748b" }}>
            {search ? "No students match your search" : "No Students Registered Yet"}
          </p>
        </div>
      ) : (
        <div style={{ background: "white", borderRadius: 16, boxShadow: "0 4px 15px rgba(0,0,0,0.06)", border: "1px solid #e2e8f0", overflow: "hidden", animation: "fadeInUp 0.4s ease both" }}>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ background: "linear-gradient(135deg, #0f172a, #2e1065)" }}>
                  <th style={tHeadStyle}>Student</th>
                  <th style={tHeadStyle}>UUCMS</th>
                  <th style={tHeadStyle}>Phone</th>
                  <th style={tHeadStyle}>Department</th>
                  <th style={{ ...tHeadStyle, borderRadius: 0 }}>Year</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((s, i) => (
                  <tr key={s._id} style={{ background: i % 2 === 0 ? "white" : "#faf5ff", transition: "0.2s" }}
                    onMouseEnter={(e) => e.currentTarget.style.background = "#ede9fe"}
                    onMouseLeave={(e) => e.currentTarget.style.background = i % 2 === 0 ? "white" : "#faf5ff"}
                  >
                    <td style={tCellStyle}>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <div style={{ width: 32, height: 32, borderRadius: "50%", background: "linear-gradient(135deg, #8b5cf6, #7c3aed)", color: "white", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 700, flexShrink: 0 }}>
                          {s.username?.charAt(0).toUpperCase()}
                        </div>
                        <span style={{ fontWeight: 600, color: "#0f172a" }}>{s.username}</span>
                      </div>
                    </td>
                    <td style={{ ...tCellStyle, fontFamily: "monospace", color: "#7c3aed", fontWeight: 600 }}>{s.uucms}</td>
                    <td style={tCellStyle}>{s.phone || "—"}</td>
                    <td style={tCellStyle}>{s.dept || "—"}</td>
                    <td style={tCellStyle}>{s.year || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

const tHeadStyle = {
  padding: "14px 16px", textAlign: "left", fontSize: 13, fontWeight: 600,
  color: "white", letterSpacing: "0.5px", textTransform: "uppercase"
};

const tCellStyle = {
  padding: "14px 16px", borderBottom: "1px solid #f1f5f9", fontSize: 14, color: "#475569"
};