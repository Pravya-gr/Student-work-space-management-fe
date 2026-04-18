import { useState, useEffect, useRef, useCallback, memo } from "react";
import API from "../../api";
import html2pdf from "html2pdf.js";
import RichTextEditor from "../../components/RichTextEditor";

const BASE_URL = "http://localhost:5000";

// MEMOIZED EDITOR WRAPPER TO PREVENT UNNECESSARY RERENDERS
const MemoizedEditor = memo(({ value, onChange, editorRef }) => {
  return (
    <RichTextEditor 
      ref={editorRef} 
      value={value} 
      onChange={onChange} 
    />
  );
}, (prevProps, nextProps) => {
  // ONLY RERENDER IF VALUE ACTUALLY CHANGES
  return prevProps.value === nextProps.value;
});

export default function Assignments() {
  const [assignments, setAssignments] = useState([]);
  const [submitting, setSubmitting] = useState({});
  const [submittedIds, setSubmittedIds] = useState(new Set());
  const [downloading, setDownloading] = useState({});
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [submissionTexts, setSubmissionTexts] = useState({});
  
  // USE A REF MAP TO STORE SEPARATE REFS FOR EACH ASSIGNMENT EDITOR
  const editorRefs = useRef({});

  // GET OR CREATE A REF FOR A SPECIFIC ASSIGNMENT
  const getEditorRef = useCallback((assignmentId) => {
    if (!editorRefs.current[assignmentId]) {
      editorRefs.current[assignmentId] = { current: null };
    }
    return editorRefs.current[assignmentId];
  }, []);

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user"));
    const studentId = user?.id || user?._id;

    const fetchAssignments = async () => {
      try { 
        const res = await fetch(`${API}/assignments`); 
        setAssignments(await res.json()); 
      } catch (err) { 
        console.log(err); 
      }
    };

    const fetchSubmitted = async () => {
      try {
        const res = await fetch(`${API}/submissions/student?studentId=${studentId}`);
        const data = await res.json();
        const ids = new Set(data.map(s => s.assignmentId.toString()));
        setSubmittedIds(ids);
      } catch (err) { 
        console.log(err); 
      }
    };

    fetchAssignments();
    if (studentId) fetchSubmitted();
  }, []);

  // STABLE CHANGE HANDLER TO PREVENT UNNECESSARY RERENDERS
  const handleTextChange = useCallback((assignmentId, value) => {
    setSubmissionTexts(prev => ({ ...prev, [assignmentId]: value }));
  }, []);

  const handleDownload = async (fileURL, fileName, assignmentId) => {
    setDownloading(prev => ({ ...prev, [assignmentId]: true }));
    try {
      const res = await fetch(fileURL);
      if (!res.ok) throw new Error("File not found");
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url; 
      a.download = String(fileName || "download");
      document.body.appendChild(a); 
      a.click(); 
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) { 
      alert("Failed to download file."); 
    }
    finally { 
      setDownloading(prev => ({ ...prev, [assignmentId]: false })); 
    }
  };

  const handleSubmit = async (assignmentId, manualFile) => {
    const user = JSON.parse(localStorage.getItem("user"));
    if (!user) return alert("You must be logged in");
    if (submittedIds.has(assignmentId)) return alert("You have already submitted this assignment");

    const textContent = submissionTexts[assignmentId] || "";

    if ((!textContent || textContent.trim() === "<p><br></p>") && !manualFile) {
      return alert("Please type your answer or attach a file!");
    }

    setSubmitting(prev => ({ ...prev, [assignmentId]: true }));

    try {
      const formData = new FormData();
      formData.append("assignmentId", assignmentId);
      formData.append("studentId", user.id || user._id);

      // USE THE CORRECT EDITOR REF FOR THIS SPECIFIC ASSIGNMENT
      if (textContent && textContent.trim() !== "" && textContent.trim() !== "<p><br></p>") {
        const specificEditorRef = editorRefs.current[assignmentId];
        const editorElement = specificEditorRef?.current?.getEditorRoot();
        
        if (!editorElement) {
          setSubmitting(prev => ({ ...prev, [assignmentId]: false }));
          return alert("Cannot access editor. Please try again.");
        }

        const pdfBlob = await html2pdf()
          .set({
            margin: [10, 10, 10, 10],
            filename: `Submission_${assignmentId}.pdf`,
            html2canvas: { scale: 2, useCORS: true, allowTaint: true, logging: false },
            jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
          })
          .from(editorElement)
          .outputPdf("blob");

        formData.append("file", pdfBlob, `Submission_${assignmentId}.pdf`);
      } else if (manualFile) {
        formData.append("file", manualFile);
      }

      const res = await fetch(`${API}/submissions`, { method: "POST", body: formData });

      if (res.ok) {
        setSubmittedIds(prev => new Set([...prev, assignmentId]));
        alert("Assignment submitted successfully!");
      } else {
        const err = await res.json();
        alert(err.message || "Failed to submit");
      }
    } catch (err) {
      console.error(err);
      alert("Error submitting assignment");
    } finally {
      setSubmitting(prev => ({ ...prev, [assignmentId]: false }));
    }
  };

  return (
    <div>
      <h3 style={{ fontSize: 18, fontWeight: 700, color: "#0f172a", marginBottom: 25 }}>
        My Assignments ({assignments.length})
      </h3>

      {assignments.length === 0 ? (
        <div style={{ textAlign: "center", padding: "60px 20px", background: "white", borderRadius: 16, border: "1px solid #e2e8f0" }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>📋</div>
          <p style={{ fontSize: 16, fontWeight: 600, color: "#64748b" }}>No assignments posted yet</p>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(380px, 1fr))", gap: 20 }}>
          {assignments.map((a, i) => {
            const isExpired = new Date(a.deadline) < new Date();
            const isSubmitted = submittedIds.has(a._id.toString());
            const isLoading = submitting[a._id];
            const isDownloading = downloading[a._id];
            // GET THE SPECIFIC REF FOR THIS ASSIGNMENT'S EDITOR
            const currentEditorRef = getEditorRef(a._id);

            return (
              <div 
                key={a._id} 
                style={{
                  background: "white", 
                  padding: 24, 
                  borderRadius: 16,
                  boxShadow: "0 4px 15px rgba(0,0,0,0.06)", 
                  border: "1px solid #e2e8f0",
                  borderLeft: `4px solid ${isExpired ? "#ef4444" : isSubmitted ? "#10b981" : "#3b82f6"}`,
                  transition: "all 0.3s", 
                  animation: `fadeInUp 0.4s ease ${i * 0.05}s both`
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
                  <h4 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: "#0f172a", flex: 1 }}>{a.title}</h4>
                  <span style={{ 
                    padding: "4px 10px", 
                    borderRadius: 20, 
                    fontSize: 11, 
                    fontWeight: 700, 
                    color: "white", 
                    background: isExpired 
                      ? "linear-gradient(135deg, #ef4444, #dc2626)" 
                      : isSubmitted 
                        ? "linear-gradient(135deg, #10b981, #059669)" 
                        : "linear-gradient(135deg, #3b82f6, #2563eb)" 
                  }}>
                    {isExpired ? "Expired" : isSubmitted ? "Submitted" : "Active"}
                  </span>
                </div>

                <div style={{ fontSize: 14, color: "#64748b", marginBottom: 16, lineHeight: 1.5 }}>
                  {a.content ? (
                    <div>
                      <div 
                        style={{ 
                          maxHeight: 65, 
                          overflow: "hidden", 
                          position: "relative", 
                          marginBottom: 8 
                        }} 
                        dangerouslySetInnerHTML={{ __html: a.content }} 
                      />
                      <button 
                        onClick={() => setSelectedAssignment(a)} 
                        style={{ 
                          background: "none", 
                          border: "none", 
                          color: "#2563eb", 
                          fontWeight: 600, 
                          padding: 0, 
                          cursor: "pointer", 
                          fontSize: 13 
                        }}
                      >
                        Read Full Instructions →
                      </button>
                    </div>
                  ) : (
                    <p>{a.description || "No description."}</p>
                  )}
                </div>

                <div style={{ fontSize: 12, color: "#94a3b8", marginBottom: 16, display: "flex", flexDirection: "column", gap: 6 }}>
                  <span>📅 Assigned: <strong style={{ color: "#475569" }}>{a.assignDate}</strong></span>
                  <span style={{ color: isExpired ? "#ef4444" : "#94a3b8" }}>⏳ Deadline: <strong>{a.deadline}</strong></span>
                </div>

                {a.fileURL && (
                  <div style={{ background: "#eff6ff", padding: "10px 12px", borderRadius: 8, marginBottom: 16, border: "1px solid #bfdbfe" }}>
                    <button 
                      onClick={() => handleDownload(a.fileURL, a.fileName, a._id)} 
                      disabled={isDownloading} 
                      style={{ 
                        background: "none", 
                        border: "none", 
                        color: isDownloading ? "#93c5fd" : "#2563eb", 
                        fontWeight: 600, 
                        fontSize: 13, 
                        cursor: isDownloading ? "not-allowed" : "pointer", 
                        padding: 0 
                      }}
                    >
                      {isDownloading ? "⏳ Downloading..." : `📎 Download ${String(a.fileName || "")}`}
                    </button>
                  </div>
                )}

                {/* SUBMISSION AREA - ONLY SHOW IF NOT EXPIRED AND NOT SUBMITTED */}
                {!isExpired && !isSubmitted && (
                  <div style={{ 
                    marginTop: "auto", 
                    padding: "16px", 
                    border: "2px dashed #bfdbfe", 
                    borderRadius: 12, 
                    background: "#f8fafc"
                  }}>
                    <p style={{ 
                      margin: "0 0 10px 0", 
                      fontSize: 13, 
                      fontWeight: 600, 
                      color: "#475569" 
                    }}>
                      Write your answer below:
                    </p>
                    
                    {/* USE MEMOIZED EDITOR WITH UNIQUE REF */}
                    <div style={{ minHeight: 150 }}>
                      <MemoizedEditor 
                        editorRef={currentEditorRef}
                        value={submissionTexts[a._id] || ""} 
                        onChange={(val) => handleTextChange(a._id, val)} 
                      />
                    </div>

                    <div style={{ 
                      display: "flex", 
                      alignItems: "center", 
                      gap: 12, 
                      marginTop: 10 
                    }}>
                      <label style={{ 
                        fontSize: 13, 
                        color: "#64748b", 
                        cursor: "pointer" 
                      }}>
                        Or attach file: 
                        <input 
                          type="file" 
                          style={{ marginLeft: 5 }} 
                          onChange={(e) => { 
                            if (e.target.files[0]) handleSubmit(a._id, e.target.files[0]); 
                          }} 
                        />
                      </label>
                      <button 
                        disabled={isLoading} 
                        onClick={() => handleSubmit(a._id, null)} 
                        style={{ 
                          marginLeft: "auto", 
                          padding: "8px 18px", 
                          background: "linear-gradient(135deg, #3b82f6, #2563eb)", 
                          color: "white", 
                          border: "none", 
                          borderRadius: 8, 
                          fontWeight: 600, 
                          fontSize: 13, 
                          cursor: isLoading ? "not-allowed" : "pointer" 
                        }}
                      >
                        {isLoading ? "⏳ Generating PDF..." : "📤 Submit Answer"}
                      </button>
                    </div>
                  </div>
                )}

                {isSubmitted && (
                  <div style={{ 
                    background: "#f0fdf4", 
                    padding: "10px 12px", 
                    borderRadius: 8, 
                    border: "1px solid #bbf7d0", 
                    color: "#059669", 
                    fontSize: 13, 
                    fontWeight: 600, 
                    textAlign: "center" 
                  }}>
                    ✅ Submitted Successfully
                  </div>
                )}

                {isExpired && !isSubmitted && (
                  <div style={{ 
                    background: "#fef2f2", 
                    padding: "10px 12px", 
                    borderRadius: 8, 
                    border: "1px solid #fecaca", 
                    color: "#b91c1c", 
                    fontSize: 13, 
                    fontWeight: 600, 
                    textAlign: "center" 
                  }}>
                    ⛔ Deadline passed — Submission closed
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Details Modal */}
      {selectedAssignment && (
        <div 
          style={{ 
            position: "fixed", 
            inset: 0, 
            background: "rgba(15,23,42,0.6)", 
            backdropFilter: "blur(4px)", 
            display: "flex", 
            justifyContent: "center", 
            alignItems: "center", 
            zIndex: 1000 
          }} 
          onClick={() => setSelectedAssignment(null)}
        >
          <div 
            style={{ 
              background: "white", 
              borderRadius: 20, 
              padding: 40, 
              width: 700, 
              maxWidth: "90%", 
              maxHeight: "85vh", 
              overflowY: "auto", 
              boxShadow: "0 25px 50px rgba(0,0,0,0.25)" 
            }} 
            onClick={(e) => e.stopPropagation()}
          >
            <h2 style={{ 
              fontSize: 22, 
              fontWeight: 800, 
              color: "#0f172a", 
              marginBottom: 25, 
              borderBottom: "2px solid #f1f5f9", 
              paddingBottom: 15 
            }}>
              {selectedAssignment.title}
            </h2>
            <div 
              style={{ 
                fontSize: 15, 
                lineHeight: 1.8, 
                color: "#1e293b", 
                img: { maxWidth: "100%", height: "auto", borderRadius: 8, margin: "10px 0" } 
              }} 
              dangerouslySetInnerHTML={{ 
                __html: selectedAssignment.content || "<p>No instructions provided.</p>" 
              }} 
            />
            {selectedAssignment.fileURL && (
              <div style={{ marginTop: 30, paddingTop: 20, borderTop: "1px solid #e2e8f0" }}>
                <button 
                  onClick={() => handleDownload(selectedAssignment.fileURL, selectedAssignment.fileName, selectedAssignment._id)} 
                  style={{ 
                    padding: "12px 24px", 
                    background: "linear-gradient(135deg, #3b82f6, #2563eb)", 
                    color: "white", 
                    border: "none", 
                    borderRadius: 10, 
                    fontWeight: 600, 
                    cursor: "pointer", 
                    boxShadow: "0 4px 12px rgba(59,130,246,0.3)" 
                  }}
                >
                  📎 Download Attachment ({selectedAssignment.fileName})
                </button>
              </div>
            )}
            <button 
              style={{ 
                width: "100%", 
                marginTop: 30, 
                padding: 14, 
                background: "#f1f5f9", 
                border: "1px solid #e2e8f0", 
                borderRadius: 10, 
                fontWeight: 600, 
                color: "#475569", 
                cursor: "pointer", 
                fontSize: 15 
              }} 
              onClick={() => setSelectedAssignment(null)}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}