import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from "../../api";
import html2pdf from "html2pdf.js";
import RichTextEditor from "../../components/RichTextEditor";

const s = {
  input: {
    width: "100%", padding: "12px 14px", borderRadius: 10,
    border: "2px solid #e2e8f0", fontSize: 14, outline: "none",
    transition: "0.3s", background: "#f8fafc", color: "#1e293b",
    boxSizing: "border-box"
  },
  textarea: {
    width: "100%", padding: "12px 14px", borderRadius: 10,
    border: "2px solid #e2e8f0", fontSize: 14, outline: "none",
    transition: "0.3s", background: "#f8fafc", color: "#1e293b",
    resize: "vertical", fontFamily: "inherit", boxSizing: "border-box"
  },
  btnPrimary: {
    padding: "10px 22px", background: "linear-gradient(135deg, #10b981, #059669)",
    color: "white", border: "none", borderRadius: 10, cursor: "pointer",
    fontWeight: 600, fontSize: 14, boxShadow: "0 4px 12px rgba(16,185,129,0.3)", transition: "0.3s"
  },
  btnSecondary: {
    padding: "10px 18px", background: "#f1f5f9",
    color: "#475569", border: "1px solid #e2e8f0", borderRadius: 10, cursor: "pointer",
    fontWeight: 600, fontSize: 14, transition: "0.3s"
  },
  btnDanger: {
    padding: "8px 14px", background: "#fee2e2", color: "#dc2626",
    border: "1px solid #fecaca", borderRadius: 8, cursor: "pointer",
    fontWeight: 600, fontSize: 13, transition: "0.2s"
  },
  btnPublish: {
    padding: "10px 22px", background: "linear-gradient(135deg, #3b82f6, #2563eb)",
    color: "white", border: "none", borderRadius: 10, cursor: "pointer",
    fontWeight: 600, fontSize: 14, boxShadow: "0 4px 12px rgba(59,130,246,0.3)", transition: "0.3s"
  },
  btnUnpublish: {
    padding: "10px 22px", background: "linear-gradient(135deg, #f59e0b, #d97706)",
    color: "white", border: "none", borderRadius: 10, cursor: "pointer",
    fontWeight: 600, fontSize: 14, boxShadow: "0 4px 12px rgba(245,158,11,0.3)", transition: "0.3s"
  },
  label: {
    fontSize: 13, fontWeight: 600, color: "#475569", marginBottom: 6, display: "block"
  }
};

export default function SubjectDetail() {
  const { index: subjectId } = useParams();
  const navigate = useNavigate();

  // 1. ALL STATES
  const [subject, setSubject] = useState(null);
  const [unitName, setUnitName] = useState("");
  const [unitDescription, setUnitDescription] = useState("");
  const [unitFile, setUnitFile] = useState(null);
  const [unitContent, setUnitContent] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [publishing, setPublishing] = useState(false);

  // 2. ALL REFS (MUST BE BEFORE ANY IF STATEMENTS)
  const editorRef = useRef(null);

  // 3. USE EFFECTS
  useEffect(() => {
    const fetchSubject = async () => {
      try {
        const res = await fetch(`${API}/subjects/${subjectId}`);
        const data = await res.json();
        setSubject(data);
      } catch (err) {
        console.log("Error fetching subject:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchSubject();
  }, [subjectId]);

  // 4. EARLY RETURNS (AFTER HOOKS)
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

  // 5. FUNCTIONS
  const handleAddUnit = async () => {
    if (!unitName.trim()) { alert("Please enter a unit name"); return; }
    try {
      const formData = new FormData();
      formData.append("name", unitName);
      formData.append("description", unitDescription || "");
      formData.append("content", unitContent); // Save HTML for student screen

      // Generate PDF ONLY if they typed something
      if (unitContent && unitContent.trim() !== "" && unitContent.trim() !== "<p><br></p>") {
        
        // 1. Get the actual text box sitting on the screen
        const editorElement = editorRef.current?.getEditorRoot();
        if (!editorElement) return alert("Cannot access editor");

        // 2. Take a direct screenshot of exactly what the teacher sees
        const pdfBlob = await html2pdf()
          .set({
            margin: [10, 10, 10, 10], // Add margins so text isn't on the edge
            filename: `${unitName}.pdf`,
            html2canvas: { 
                scale: 2, 
                useCORS: true, 
                allowTaint: true,
                logging: false 
            },
            jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
          })
          .from(editorElement) // NO HIDDEN DIVS, JUST THE REAL EDITOR
          .outputPdf("blob");

        formData.append("file", pdfBlob, `${unitName}.pdf`);
      } 
      else if (unitFile) {
        formData.append("file", unitFile); 
      }

      // Send to backend
      const res = await fetch(`${API}/subjects/${subjectId}/units`, { method: "POST", body: formData });
      
      if (!res.ok) throw new Error("Failed to save to database");

      const data = await res.json();
      setSubject(data);
      
      // Reset form
      setUnitName(""); 
      setUnitDescription(""); 
      setUnitContent(""); 
      setUnitFile(null);
      setShowForm(false);
      const fileInput = document.getElementById("unitFileInput");
      if (fileInput) fileInput.value = "";
      
    } catch (err) { 
      console.error("Unit Add Error:", err);
      alert("Error adding unit: " + err.message); 
    }
  };

  const handleDeleteUnit = async (unitId) => {
    if (!window.confirm("Delete this unit?")) return;
    try {
      const res = await fetch(`${API}/subjects/${subjectId}/units/${unitId}`, { method: "DELETE" });
      const data = await res.json();
      setSubject(data);
    } catch (err) { alert("Error deleting unit"); }
  };

  const handleTogglePublish = async () => {
    setPublishing(true);
    try {
      const res = await fetch(`${API}/subjects/${subjectId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ published: !subject.published }),
      });
      const data = await res.json();
      setSubject(data);
    } catch (err) {
      alert("Error updating publish status");
    } finally {
      setPublishing(false);
    }
  };

  const focusStyle = (e) => { e.target.style.borderColor = "#10b981"; e.target.style.background = "white"; };
  const blurStyle = (e) => { e.target.style.borderColor = "#e2e8f0"; e.target.style.background = "#f8fafc"; };

  // 6. RENDER
  return (
    <div style={{ width: "100%", padding: "24px", boxSizing: "border-box" }}>

      {/* ── Top Bar ── */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 28 }}>
        <button style={s.btnSecondary} onClick={() => navigate(-1)}>← Back</button>
        <button
          style={publishing ? { ...s.btnPublish, opacity: 0.7 } : subject.published ? s.btnUnpublish : s.btnPublish}
          onClick={handleTogglePublish}
          disabled={publishing}
        >
          {publishing ? "Saving..." : subject.published ? "⚠ Unpublish" : "🚀 Publish"}
        </button>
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
            {(subject.units || []).length} unit{(subject.units || []).length !== 1 ? "s" : ""} added
          </p>
        </div>
        <span style={{
          padding: "6px 14px", borderRadius: 20, fontSize: 12, fontWeight: 700,
          background: subject.published ? "rgba(16,185,129,0.2)" : "rgba(148,163,184,0.2)",
          color: subject.published ? "#10b981" : "#94a3b8",
          border: `1px solid ${subject.published ? "#10b981" : "#475569"}`
        }}>
          {subject.published ? "✓ Published" : "Draft"}
        </span>
      </div>

      {/* ── Add Unit Button ── */}
      <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 20 }}>
        <button style={s.btnPrimary} onClick={() => setShowForm(!showForm)}>
          {showForm ? "✕ Cancel" : "+ Add Unit"}
        </button>
      </div>

      {/* ── Add Unit Form ── */}
      {showForm && (
        <div style={{
          background: "white", padding: 28, borderRadius: 16,
          boxShadow: "0 4px 20px rgba(0,0,0,0.08)", border: "1px solid #e2e8f0",
          marginBottom: 28
        }}>
          <h3 style={{ fontSize: 16, fontWeight: 700, color: "#0f172a", marginBottom: 20, borderBottom: "2px solid #f1f5f9", paddingBottom: 12 }}>
            📦 New Unit
          </h3>

          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            <div>
              <label style={s.label}>Unit Name *</label>
              <input
                style={s.input} type="text" placeholder="e.g., Introduction to Arrays"
                value={unitName} onChange={(e) => setUnitName(e.target.value)}
                onFocus={focusStyle} onBlur={blurStyle}
              />
            </div>

            <div>
              <label style={s.label}>Unit Description</label>
              <textarea
                style={s.textarea} placeholder="Brief description of this unit..."
                value={unitDescription} onChange={(e) => setUnitDescription(e.target.value)}
                rows={2} onFocus={focusStyle} onBlur={blurStyle}
              />
            </div>

            {/* --- NEW RICH TEXT EDITOR --- */}
            <div>
              <label style={s.label}>Unit Document / Content</label>
              <RichTextEditor ref={editorRef} value={unitContent} onChange={(val) => setUnitContent(val)} />
            </div>

            {/* FALLBACK FILE INPUT */}
            <div>
              <label style={s.label}>Or Attach Existing File (Optional - Only used if editor is blank)</label>
              <div style={{ padding: "12px 14px", borderRadius: 10, border: "2px solid #e2e8f0", background: "#f8fafc" }}>
                <input type="file" id="unitFileInput" onChange={(e) => setUnitFile(e.target.files[0])} />
              </div>
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <button style={s.btnPrimary} onClick={handleAddUnit}>✓ Save Unit</button>
            </div>
          </div>
        </div>
      )}

      {/* ── Units List ── */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
        <h3 style={{ fontSize: 16, fontWeight: 700, color: "#0f172a", margin: 0 }}>
          Units
        </h3>
        <span style={{ fontSize: 13, color: "#94a3b8", fontWeight: 600 }}>
          {(subject.units || []).length} total
        </span>
      </div>

      {(subject.units || []).length === 0 ? (
        <div style={{
          textAlign: "center", padding: "60px 20px", background: "white",
          borderRadius: 16, border: "2px dashed #e2e8f0", color: "#94a3b8"
        }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>📭</div>
          <p style={{ margin: 0, fontWeight: 600 }}>No units added yet</p>
          <p style={{ margin: "6px 0 0", fontSize: 13 }}>Click "+ Add Unit" to get started</p>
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
                display: "flex", alignItems: "center", justifyContent: "space-between",
                padding: "16px 20px", borderBottom: unit.description || unit.fileURL || unit.content ? "1px solid #f1f5f9" : "none"
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <span style={{
                    width: 32, height: 32, borderRadius: 8, background: "linear-gradient(135deg, #10b981, #059669)",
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
                <button style={s.btnDanger} onClick={() => handleDeleteUnit(unit._id)}>
                  Delete
                </button>
              </div>

              {/* Unit Body */}
              {(unit.fileURL || unit.content) && (
                <div style={{ padding: "14px 20px", display: "flex", flexDirection: "column", gap: 12 }}>
                  {unit.fileURL && (
                    <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13 }}>
                      <span style={{ fontSize: 16 }}>📎</span>
                      <a href={unit.fileURL} target="_blank" rel="noopener noreferrer" download={unit.fileName}
                        style={{ color: "#3b82f6", fontWeight: 600, textDecoration: "none" }}>
                        Download Generated PDF ({unit.fileName})
                      </a>
                    </div>
                  )}
                  
                  {/* UPDATED: Render HTML properly instead of monospace text */}
                  {unit.content && (
                    <div 
                      style={{
                        background: "#f8fafc", borderRadius: 8, padding: "14px",
                        fontSize: 14, color: "#334155",
                        border: "1px solid #e2e8f0", lineHeight: 1.7,
                        img: { maxWidth: "100%", height: "auto", borderRadius: 6, margin: "8px 0" } // Prevents image overflow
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