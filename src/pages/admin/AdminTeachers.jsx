import { useState, useEffect } from "react";
import API from "../../api";

export default function AdminTeachers() {
  const [teachers, setTeachers] = useState([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const fetchTeachers = async () => {
      try {
        const res = await fetch(`${API}/auth/users`);
        const data = await res.json();
        setTeachers(data.filter(u => u.role === "teacher"));
      } catch (err) { console.log("Error fetching teachers:", err); }
    };
    fetchTeachers();
  }, []);

  const filtered = teachers.filter(t => 
    t.username?.toLowerCase().includes(search.toLowerCase()) || 
    t.teacherId?.includes(search)
  );

  return (
    <div>
      {/* Header & Search */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 25, flexWrap: "wrap", gap: 15 }}>
        <h3 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: "#0f172a" }}>Registered Teachers ({teachers.length})</h3>
        <input
          type="text"
          placeholder="Search by name or Teacher ID..."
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
          <div style={{ fontSize: 40, marginBottom: 12 }}>👨‍🏫</div>
          <p style={{ fontSize: 16, fontWeight: 600, color: "#64748b" }}>
            {search ? "No teachers match your search" : "No Teachers Registered Yet"}
          </p>
        </div>
      ) : (
        <div style={{ background: "white", borderRadius: 16, boxShadow: "0 4px 15px rgba(0,0,0,0.06)", border: "1px solid #e2e8f0", overflow: "hidden", animation: "fadeInUp 0.4s ease both" }}>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ background: "linear-gradient(135deg, #0f172a, #2e1065)" }}>
                  <th style={tHeadStyle}>Teacher</th>
                  <th style={tHeadStyle}>Teacher ID</th>
                  <th style={tHeadStyle}>Phone</th>
                  <th style={{ ...tHeadStyle, borderRadius: 0 }}>Department</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((t, i) => (
                  <tr key={t._id} style={{ background: i % 2 === 0 ? "white" : "#faf5ff", transition: "0.2s" }}
                    onMouseEnter={(e) => e.currentTarget.style.background = "#ede9fe"}
                    onMouseLeave={(e) => e.currentTarget.style.background = i % 2 === 0 ? "white" : "#faf5ff"}
                  >
                    <td style={tCellStyle}>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <div style={{ width: 32, height: 32, borderRadius: "50%", background: "linear-gradient(135deg, #8b5cf6, #7c3aed)", color: "white", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 700, flexShrink: 0 }}>
                          {t.username?.charAt(0).toUpperCase()}
                        </div>
                        <span style={{ fontWeight: 600, color: "#0f172a" }}>{t.username}</span>
                      </div>
                    </td>
                    <td style={{ ...tCellStyle, fontFamily: "monospace", color: "#7c3aed", fontWeight: 600 }}>{t.teacherId}</td>
                    <td style={tCellStyle}>{t.phone || "—"}</td>
                    <td style={tCellStyle}>{t.dept || "—"}</td>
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