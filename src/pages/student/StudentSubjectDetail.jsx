import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from "../../api";

const s = {
  btnSecondary: {
    padding: "10px 18px", background: "#f1f5f9",
    color: "#475569", border: "1px solid #e2e8f0", borderRadius: 10, cursor: "pointer",
    fontWeight: 600, fontSize: 14, transition: "0.3s"
  },
  label: {
    fontSize: 13, fontWeight: 600, color: "#475569", marginBottom: 6, display: "block"
  }
};

export default function StudentSubjectDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [subject, setSubject] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSubject = async () => {
      try {
        const res = await fetch(`${API}/subjects/${id}`);
        const data = await res.json();
        setSubject(data);
      } catch (err) {
        console.log("Error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchSubject();
  }, [id]);

  if (loading) return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "60vh", fontSize: 16, color: "#94a3b8" }}>
      Loading...
    </div>
  );

  if (!subject) return (
    <div style={{ padding: "40px" }}>
      <button style={s.btnSecondary} onClick={() => navigate(-1)}>← Back</button>
      <p style={{ marginTop: 20, color: "#888" }}>Subject not found.</p>
    </div>
  );

  return (
    <div style={{ width: "100%", padding: "24px", boxSizing: "border-box" }}>

      {/* ── Top Bar ── */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 28 }}>
        <button style={s.btnSecondary} onClick={() => navigate(-1)}>← Back</button>
      </div>

      {/* ── Subject Header ── */}
      <div style={{
        background: "linear-gradient(135deg, #0f172a, #1e293b)",
        padding: "28px 32px", borderRadius: 16,
        boxShadow: "0 8px 30px rgba(0,0,0,0.12)", marginBottom: 28,
        display: "flex", alignItems: "center", justifyContent: "space-between"
      }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 22, fontWeight: 700, color: "white" }}>
            {subject.name}
          </h2>
          <p style={{ margin: "6px 0 0", fontSize: 13, color: "#94a3b8" }}>
            {(subject.units || []).length} unit{(subject.units || []).length !== 1 ? "s" : ""} available
          </p>
        </div>
        <span style={{
          padding: "6px 14px", borderRadius: 20, fontSize: 12, fontWeight: 700,
          background: "rgba(16,185,129,0.2)", color: "#10b981",
          border: "1px solid #10b981"
        }}>
          ✓ Published
        </span>
      </div>

      {/* ── Units Header ── */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
        <h3 style={{ fontSize: 16, fontWeight: 700, color: "#0f172a", margin: 0 }}>Units</h3>
        <span style={{ fontSize: 13, color: "#94a3b8", fontWeight: 600 }}>
          {(subject.units || []).length} total
        </span>
      </div>

      {/* ── Units List ── */}
      {(subject.units || []).length === 0 ? (
        <div style={{
          textAlign: "center", padding: "60px 20px", background: "white",
          borderRadius: 16, border: "2px dashed #e2e8f0", color: "#94a3b8"
        }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>📭</div>
          <p style={{ margin: 0, fontWeight: 600 }}>No units available yet</p>
          <p style={{ margin: "6px 0 0", fontSize: 13 }}>Check back later</p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {(subject.units || []).map((unit, idx) => (
            <div key={unit._id} style={{
              background: "white", borderRadius: 14,
              boxShadow: "0 2px 12px rgba(0,0,0,0.06)",
              border: "1px solid #e2e8f0", overflow: "hidden"
            }}>
              {/* Unit Header */}
              <div style={{
                display: "flex", alignItems: "center",
                padding: "16px 20px",
                borderBottom: unit.fileURL || unit.content ? "1px solid #f1f5f9" : "none"
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <span style={{
                    width: 32, height: 32, borderRadius: 8,
                    background: "linear-gradient(135deg, #10b981, #059669)",
                    color: "white", fontWeight: 700, fontSize: 13,
                    display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0
                  }}>
                    {idx + 1}
                  </span>
                  <div>
                    <h4 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: "#0f172a" }}>
                      {unit.name}
                    </h4>
                    {unit.description && (
                      <p style={{ margin: "2px 0 0", fontSize: 13, color: "#64748b" }}>
                        {unit.description}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Unit Body - FIXED RENDERING HERE */}
              {(unit.fileURL || unit.content) && (
                <div style={{ padding: "14px 20px", display: "flex", flexDirection: "column", gap: 12 }}>
                  
                  {unit.fileURL && (
                    <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13 }}>
                      <span style={{ fontSize: 16 }}>📎</span>
                      <a 
                        href={unit.fileURL} 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        download={String(unit.fileName || "")}
                        style={{ color: "#3b82f6", fontWeight: 600, textDecoration: "none" }}
                      >
                        Download PDF ({String(unit.fileName || "")})
                      </a>
                    </div>
                  )}
                  
                  {/* FIXED: Use dangerouslySetInnerHTML so images and text format properly */}
                  {unit.content && (
                    <div 
                      style={{
                        background: "#f8fafc", borderRadius: 8, padding: "14px",
                        fontSize: 14, color: "#334155", 
                        border: "1px solid #e2e8f0", lineHeight: 1.7,
                        img: { maxWidth: "100%", height: "auto", borderRadius: 6, margin: "8px 0" }
                      }}
                      dangerouslySetInnerHTML={{ __html: unit.content }} 
                    />
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}