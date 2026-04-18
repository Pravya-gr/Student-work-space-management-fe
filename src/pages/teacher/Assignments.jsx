import { useState, useEffect, useRef } from "react";
import API from "../../api";
import html2pdf from "html2pdf.js";
import RichTextEditor from "../../components/RichTextEditor";

const s = {
  input: { width: "100%", padding: "11px 14px", borderRadius: 10, border: "2px solid #e2e8f0", fontSize: 14, outline: "none", transition: "0.3s", background: "#f8fafc", color: "#1e293b", fontFamily: "inherit" },
  label: { fontSize: 13, fontWeight: 600, color: "#475569", marginBottom: 6, display: "block" },
  btnView: { padding: "8px 14px", background: "rgba(16,185,129,0.1)", color: "#059669", border: "1px solid rgba(16,185,129,0.3)", borderRadius: 8, cursor: "pointer", fontWeight: 600, fontSize: 13, transition: "0.2s" },
  btnDanger: { padding: "8px 14px", background: "#fee2e2", color: "#dc2626", border: "1px solid #fecaca", borderRadius: 8, cursor: "pointer", fontWeight: 600, fontSize: 13, transition: "0.2s" }
};

export default function Assignments() {
  const [assignments, setAssignments] = useState([]);
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [selectedSubmissions, setSelectedSubmissions] = useState(null);
  const [grading, setGrading] = useState({});
  const [form, setForm] = useState({ title: "", description: "", content: "", assignDate: "", deadline: "", file: null });
  
  // ADDED REF
  const editorRef = useRef(null);

  useEffect(() => {
    const fetchAssignments = async () => {
      try { const res = await fetch(`${API}/assignments`); setAssignments(await res.json()); } catch (err) { console.log(err); }
    };
    fetchAssignments();
  }, []);

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === "file") setForm({ ...form, file: files[0] });
    else setForm({ ...form, [name]: value });
  };

  const handleAddAssignment = async () => {
    if (!form.title || !form.assignDate || !form.deadline) return alert("Please fill all required fields");
    try {
      const user = JSON.parse(localStorage.getItem("user"));
      const formData = new FormData();
      formData.append("title", form.title);
      formData.append("description", form.description);
      formData.append("assignDate", form.assignDate);
      formData.append("deadline", form.deadline);
      formData.append("content", form.content);
      formData.append("teacherId", user?.id || user?._id);

      // DIRECT SCREENSHOT PDF GENERATION
      if (form.content && form.content.trim() !== "" && form.content.trim() !== "<p><br></p>") {
        const editorElement = editorRef.current?.getEditorRoot();
        if (!editorElement) return alert("Cannot access editor");

        const pdfBlob = await html2pdf()
          .set({
            margin: [10, 10, 10, 10],
            filename: `${form.title}.pdf`,
            html2canvas: { scale: 2, useCORS: true, allowTaint: true, logging: false },
            jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
          })
          .from(editorElement)
          .outputPdf("blob");

        formData.append("file", pdfBlob, `${form.title}.pdf`);
      } 
      else if (form.file) {
        formData.append("file", form.file); 
      }

      const res = await fetch(`${API}/assignments`, { method: "POST", body: formData });
      if(res.ok) {
        setAssignments([await res.json(), ...assignments]);
        setForm({ title: "", description: "", content: "", assignDate: "", deadline: "", file: null });
        document.getElementById("fileInput").value = "";
        alert("Assignment published as PDF!");
      } else {
        alert("Failed to publish");
      }
    } catch (err) { 
      console.error(err);
      alert("Error creating assignment"); 
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this assignment?")) return;
    try { await fetch(`${API}/assignments/${id}`, { method: "DELETE" }); setAssignments(assignments.filter((a) => a._id !== id)); } catch (err) { alert("Error deleting"); }
  };

  const openSubmissions = async (assignmentId) => {
    try {
      const res = await fetch(`${API}/submissions?assignmentId=${assignmentId}`);
      const data = await res.json();
      setSelectedSubmissions(data);
      const initialGrading = {};
      data.forEach(sub => { initialGrading[sub._id] = sub.marks || ""; });
      setGrading(initialGrading);
    } catch (err) { alert("Error fetching submissions"); }
  };

  const handleGrade = async (submissionId) => {
    const marks = grading[submissionId];
    if (marks === "" || marks < 0 || marks > 100) return alert("Please enter valid marks (0-100)");
    try {
      const res = await fetch(`${API}/submissions/${submissionId}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ marks: Number(marks) }) });
      if (res.ok) alert("Marks saved!"); else alert("Failed to save marks");
    } catch (err) { alert("Error saving marks"); }
  };

  return (
    <div>
      {/* Create Form */}
      <div style={{ background: "white", padding: 28, borderRadius: 16, boxShadow: "0 4px 15px rgba(0,0,0,0.06)", border: "1px solid #e2e8f0", marginBottom: 35, animation: "fadeInUp 0.4s ease both" }}>
        <h3 style={{ fontSize: 18, fontWeight: 700, color: "#0f172a", marginBottom: 20, borderBottom: "2px solid #f1f5f9", paddingBottom: 12 }}>Post New Assignment</h3>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          <div style={{ gridColumn: "span 2" }}><label style={s.label}>Title *</label><input style={s.input} name="title" placeholder="Assignment Title" value={form.title} onChange={handleChange} /></div>
          
          <div style={{ gridColumn: "span 2" }}>
            <label style={s.label}>Assignment Document / Instructions</label>
            <RichTextEditor ref={editorRef} value={form.content} onChange={(val) => setForm({ ...form, content: val })} />
          </div>

          <div><label style={s.label}>Assign Date *</label><input style={s.input} type="date" name="assignDate" value={form.assignDate} onChange={handleChange} /></div>
          <div><label style={s.label}>Deadline *</label><input style={s.input} type="date" name="deadline" value={form.deadline} onChange={handleChange} /></div>
          <div style={{ gridColumn: "span 2" }}><label style={s.label}>Attach Additional File (Optional - Only if editor blank)</label><input style={{ ...s.input, padding: 8 }} type="file" name="file" id="fileInput" onChange={handleChange} /></div>
          <div style={{ gridColumn: "span 2", display: "flex", justifyContent: "flex-end", marginTop: 10 }}>
            <button style={{ padding: "11px 28px", background: "linear-gradient(135deg, #10b981, #059669)", color: "white", border: "none", borderRadius: 10, cursor: "pointer", fontWeight: 600, fontSize: 14, boxShadow: "0 4px 12px rgba(16,185,129,0.3)" }} onClick={handleAddAssignment}>Publish Assignment</button>
          </div>
        </div>
      </div>

      {/* Assignments List */}
      <h3 style={{ fontSize: 18, fontWeight: 700, color: "#0f172a", marginBottom: 20 }}>Posted Assignments ({assignments.length})</h3>
      {assignments.length === 0 ? (
         <div style={{ textAlign: "center", padding: "60px 20px", color: "#94a3b8" }}><div style={{ fontSize: 40, marginBottom: 12 }}>📋</div><p style={{ fontSize: 16, fontWeight: 600 }}>No assignments posted yet</p></div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 20 }}>
          {assignments.map((a, i) => {
            const isExpired = new Date(a.deadline) < new Date();
            return (
              <div key={a._id} style={{ background: "white", padding: 24, borderRadius: 16, boxShadow: "0 4px 15px rgba(0,0,0,0.06)", border: "1px solid #e2e8f0", borderLeft: `4px solid ${isExpired ? "#ef4444" : "#10b981"}`, transition: "all 0.3s", animation: `fadeInUp 0.4s ease ${i * 0.05}s both` }}
                onMouseEnter={(e) => { e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.boxShadow = "0 12px 25px rgba(0,0,0,0.1)"; }}
                onMouseLeave={(e) => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "0 4px 15px rgba(0,0,0,0.06)"; }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
                  <h4 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: "#0f172a", flex: 1 }}>{a.title}</h4>
                  <span style={{ padding: "4px 10px", borderRadius: 20, fontSize: 11, fontWeight: 700, color: "white", background: isExpired ? "linear-gradient(135deg, #ef4444, #dc2626)" : "linear-gradient(135deg, #10b981, #059669)" }}>{isExpired ? "Expired" : "Active"}</span>
                </div>
                <div style={{ fontSize: 12, color: "#94a3b8", marginBottom: 16, display: "flex", gap: 15 }}>
                  <span>Assigned: <strong style={{ color: "#475569" }}>{a.assignDate}</strong></span>
                  <span style={{ color: isExpired ? "#ef4444" : "#94a3b8" }}>Deadline: <strong>{a.deadline}</strong></span>
                </div>
                {a.fileURL && (
                  <div style={{ background: "#f0fdf4", padding: "8px 12px", borderRadius: 8, marginBottom: 16, border: "1px solid #bbf7d0", fontSize: 13 }}>
                    <a href={a.fileURL} target="_blank" download={a.fileName} style={{ color: "#059669", fontWeight: 600, textDecoration: "none" }}>📎 {a.fileName}</a>
                  </div>
                )}
                <div style={{ display: "flex", gap: 10 }}>
                  <button style={{ ...s.btnView, flex: 1 }} onClick={() => setSelectedAssignment(a)}>Details</button>
                  <button style={{ flex: 1, padding: "8px 14px", background: "rgba(59,130,246,0.1)", color: "#2563eb", border: "1px solid rgba(59,130,246,0.3)", borderRadius: 8, cursor: "pointer", fontWeight: 600, fontSize: 13 }} onClick={() => openSubmissions(a._id)}>👥 Submissions</button>
                  <button style={s.btnDanger} onClick={() => handleDelete(a._id)}>Del</button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Details Modal */}
      {selectedAssignment && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(15,23,42,0.6)", backdropFilter: "blur(4px)", display: "flex", justifyContent: "center", alignItems: "center", zIndex: 1000 }} onClick={() => setSelectedAssignment(null)}>
          <div style={{ background: "white", borderRadius: 20, padding: 35, width: 600, maxWidth: "90%", maxHeight: "80vh", overflowY: "auto", boxShadow: "0 25px 50px rgba(0,0,0,0.25)" }} onClick={(e) => e.stopPropagation()}>
            <h2 style={{ fontSize: 22, fontWeight: 800, color: "#0f172a", marginBottom: 20 }}>{selectedAssignment.title}</h2>
            <div style={{ fontSize: 15, lineHeight: 1.8, color: "#1e293b", img: { maxWidth: "100%", height: "auto", borderRadius: 8, margin: "10px 0" } }} dangerouslySetInnerHTML={{ __html: selectedAssignment.content || "<p>No detailed instructions provided.</p>" }} />
            <div style={{ fontSize: 14, color: "#475569", lineHeight: 1.8, borderTop: "1px solid #e2e8f0", paddingTop: 15, marginTop: 20 }}>
              <p><strong>Assigned:</strong> {selectedAssignment.assignDate}</p>
              <p><strong>Deadline:</strong> {selectedAssignment.deadline}</p>
              {selectedAssignment.fileURL && <p><strong>Attachment:</strong> <a href={selectedAssignment.fileURL} download style={{ color: "#059669", fontWeight: 600 }}>{selectedAssignment.fileName}</a></p>}
            </div>
            <button style={{ width: "100%", marginTop: 25, padding: 12, background: "#f1f5f9", border: "1px solid #e2e8f0", borderRadius: 10, fontWeight: 600, color: "#475569", cursor: "pointer" }} onClick={() => setSelectedAssignment(null)}>Close</button>
          </div>
        </div>
      )}

      {/* SUBMISSIONS & GRADING MODAL */}
      {selectedSubmissions !== null && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(15,23,42,0.6)", backdropFilter: "blur(4px)", display: "flex", justifyContent: "center", alignItems: "center", zIndex: 1000 }} onClick={() => setSelectedSubmissions(null)}>
          <div style={{ background: "white", borderRadius: 20, padding: 35, width: 700, maxWidth: "90%", maxHeight: "85vh", overflowY: "auto", boxShadow: "0 25px 50px rgba(0,0,0,0.25)" }} onClick={(e) => e.stopPropagation()}>
            <h2 style={{ fontSize: 20, fontWeight: 800, color: "#0f172a", marginBottom: 25 }}>Student Submissions</h2>
            {selectedSubmissions.length === 0 ? (
              <div style={{ textAlign: "center", padding: "40px 0", color: "#94a3b8" }}><div style={{ fontSize: 30, marginBottom: 10 }}>📭</div><p style={{ fontWeight: 600 }}>No students have submitted yet.</p></div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 15 }}>
                {selectedSubmissions.map((sub) => (
                  <div key={sub._id} style={{ padding: 20, border: "1px solid #e2e8f0", borderRadius: 14, background: "#fafafa" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 15 }}>
                      <div>
                        <p style={{ margin: 0, fontWeight: 700, fontSize: 15, color: "#0f172a" }}>{sub.studentId?.username || "Unknown Student"}</p>
                        <p style={{ margin: 0, fontSize: 12, color: "#94a3b8" }}>ID: {sub.studentId?._id || sub.studentId}</p>
                      </div>
                      {sub.marks !== undefined && sub.marks !== null && (<span style={{ background: "#ecfdf5", color: "#059669", padding: "6px 14px", borderRadius: 20, fontWeight: 700, fontSize: 14 }}>{sub.marks}/100</span>)}
                    </div>
                    {sub.fileURL && (
                      <div style={{ background: "white", padding: "12px", borderRadius: 8, border: "1px solid #e2e8f0", marginBottom: 15, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                        <span style={{ fontSize: 13, color: "#475569" }}>📎 Submitted File</span>
                        <a href={`${API.replace('/api', '')}${sub.fileURL}`} target="_blank" rel="noopener noreferrer" style={{ fontSize: 13, color: "#2563eb", fontWeight: 600, textDecoration: "none" }}>Download & View →</a>
                      </div>
                    )}
                    <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                      <input type="number" placeholder="Enter marks out of 100" value={grading[sub._id] || ""} onChange={(e) => setGrading({ ...grading, [sub._id]: e.target.value })} style={{ flex: 1, padding: "10px 14px", borderRadius: 8, border: "2px solid #e2e8f0", outline: "none", fontSize: 14 }} onFocus={(e) => e.target.style.borderColor = "#10b981"} onBlur={(e) => e.target.style.borderColor = "#e2e8f0"} />
                      <button onClick={() => handleGrade(sub._id)} style={{ padding: "10px 20px", background: "linear-gradient(135deg, #10b981, #059669)", color: "white", border: "none", borderRadius: 8, fontWeight: 600, fontSize: 14, cursor: "pointer", whiteSpace: "nowrap" }}>Save Marks</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
            <button style={{ width: "100%", marginTop: 25, padding: 12, background: "#f1f5f9", border: "1px solid #e2e8f0", borderRadius: 10, fontWeight: 600, color: "#475569", cursor: "pointer" }} onClick={() => setSelectedSubmissions(null)}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
}