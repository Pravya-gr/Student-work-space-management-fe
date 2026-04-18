import { useState, useEffect } from "react";
import API from "../../api";

export default function AdminMCQ() {
  const [mcqTests, setMcqTests] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedQuiz, setSelectedQuiz] = useState(null);
  const [quizResults, setQuizResults] = useState([]);
  const [showResults, setShowResults] = useState(false);

  useEffect(() => {
    const fetchMCQ = async () => {
      try {
        const res = await fetch(`${API}/mcq`);
        setMcqTests(await res.json());
      } catch (err) {
        console.log("Error fetching test:", err);
      }
    };
    fetchMCQ();
  }, []);

  const viewResults = async (quizId) => {
    try {
      const res = await fetch(`${API}/mcq-results/quiz/${quizId}`);
      setQuizResults(await res.json());
      setShowResults(true);
    } catch (err) {
      alert("Error fetching results");
    }
  };

  // Filter quizzes based on search
  const filteredQuizzes = mcqTests.filter(q =>
    q.title?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      {/* Header & Search */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 25, flexWrap: "wrap", gap: 15 }}>
        <h3 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: "#0f172a" }}>All MCQ Tests ({mcqTests.length})</h3>
        
        <div style={{ position: "relative", width: "300px" }}>
          <span style={{ position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)", color: "#94a3b8", fontSize: 14 }}>🔍</span>
          <input
            type="text"
            placeholder="Search quizzes..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ width: "100%", padding: "10px 14px 10px 38px", borderRadius: 10, border: "2px solid #e2e8f0", fontSize: 14, outline: "none", background: "white", transition: "0.3s" }}
            onFocus={(e) => e.target.style.borderColor = "#fb923c"}
            onBlur={(e) => e.target.style.borderColor = "#e2e8f0"}
          />
        </div>
      </div>

      {/* Quizzes Grid */}
      {filteredQuizzes.length === 0 ? (
        <div style={{ textAlign: "center", padding: "60px 20px", background: "white", borderRadius: 16, border: "1px solid #e2e8f0" }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>{search ? "🔍" : "🧠"}</div>
          <p style={{ fontSize: 16, fontWeight: 600, color: "#64748b" }}>
            {search ? "No quizzes match your search" : "No MCQ tests created yet"}
          </p>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))", gap: 20 }}>
          {filteredQuizzes.map((quiz, i) => {
            const isExpired = new Date(quiz.deadline) < new Date();
            return (
              <div
                key={quiz._id}
                style={{
                  background: "white", padding: 24, borderRadius: 18,
                  boxShadow: "0 4px 15px rgba(0,0,0,0.06)", border: "1px solid #e2e8f0",
                  borderLeft: `4px solid ${isExpired ? "#ef4444" : "#fb923c"}`,
                  transition: "all 0.3s", animation: `fadeInUp 0.4s ease ${i * 0.05}s both`
                }}
                onMouseEnter={(e) => { e.currentTarget.style.transform = "translateY(-5px)"; e.currentTarget.style.boxShadow = "0 12px 30px rgba(0,0,0,0.12)"; }}
                onMouseLeave={(e) => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "0 4px 15px rgba(0,0,0,0.06)"; }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20 }}>
                  <h4 style={{ margin: 0, fontSize: 17, fontWeight: 700, color: "#0f172a", flex: 1 }}>{quiz.title}</h4>
                  <span style={{ padding: "4px 10px", borderRadius: 20, fontSize: 11, fontWeight: 700, color: "white", background: isExpired ? "linear-gradient(135deg, #ef4444, #dc2626)" : "linear-gradient(135deg, #fb923c, #f97316)", whiteSpace: "nowrap" }}>
                    {isExpired ? "Expired" : "Active"}
                  </span>
                </div>
                
                {/* Quiz Meta Grid */}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 20, fontSize: 13, color: "#64748b" }}>
                  <div style={{ background: "#fff7ed", padding: "10px 12px", borderRadius: 8, border: "1px solid #ffedd5" }}>
                    <span style={{ color: "#ea580c", fontWeight: 700 }}>📅 Date:</span> {quiz.testDate}
                  </div>
                  <div style={{ background: "#fff7ed", padding: "10px 12px", borderRadius: 8, border: "1px solid #ffedd5" }}>
                    <span style={{ color: "#ea580c", fontWeight: 700 }}>⏳ Deadline:</span> {quiz.deadline}
                  </div>
                  <div style={{ background: "#f8fafc", padding: "10px 12px", borderRadius: 8, border: "1px solid #e2e8f0" }}>
                    <span style={{ color: "#475569", fontWeight: 700 }}>🏆 Marks:</span> {quiz.marks}
                  </div>
                  <div style={{ background: "#f8fafc", padding: "10px 12px", borderRadius: 8, border: "1px solid #e2e8f0" }}>
                    <span style={{ color: "#475569", fontWeight: 700 }}>❓ Questions:</span> {quiz.questions?.length || 0}
                  </div>
                </div>

                {/* Action Buttons */}
                <div style={{ display: "flex", gap: 10 }}>
                  <button style={{ flex: 1, padding: "9px 10px", background: "rgba(59,130,246,0.1)", color: "#2563eb", border: "1px solid rgba(59,130,246,0.3)", borderRadius: 8, cursor: "pointer", fontWeight: 600, fontSize: 13, transition: "0.2s" }} onClick={() => setSelectedQuiz(quiz)}>Preview</button>
                  <button style={{ flex: 1, padding: "9px 10px", background: "rgba(251,146,60,0.1)", color: "#ea580c", border: "1px solid rgba(251,146,60,0.3)", borderRadius: 8, cursor: "pointer", fontWeight: 600, fontSize: 13, transition: "0.2s" }} onClick={() => viewResults(quiz._id)}>Results ({quizResults.length > 0 ? quizResults.length : '...'})</button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* PREVIEW MODAL */}
      {selectedQuiz && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(15,23,42,0.6)", backdropFilter: "blur(4px)", display: "flex", justifyContent: "center", alignItems: "center", zIndex: 1000 }} onClick={() => setSelectedQuiz(null)}>
          <div style={{ background: "white", borderRadius: 20, padding: 35, width: 650, maxWidth: "90%", maxHeight: "85vh", overflowY: "auto", boxShadow: "0 25px 50px rgba(0,0,0,0.25)", animation: "fadeInUp 0.3s ease" }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 25, borderBottom: "1px solid #f1f5f9", paddingBottom: 15 }}>
              <h2 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: "#0f172a" }}>{selectedQuiz.title}</h2>
              <span style={{ padding: "6px 14px", borderRadius: 20, fontSize: 13, fontWeight: 700, color: "#ea580c", background: "#fff7ed", border: "1px solid #ffedd5" }}>{selectedQuiz.marks} Marks</span>
            </div>
            
            {selectedQuiz.questions?.map((q, i) => (
              <div key={i} style={{ padding: 18, background: "#f8fafc", borderRadius: 14, marginBottom: 14, border: "1px solid #e2e8f0" }}>
                <p style={{ fontWeight: 700, color: "#0f172a", marginBottom: 12, fontSize: 15 }}>Q{i + 1}. {q.question}</p>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {q.options?.map((opt, idx) => (
                    <div key={idx} style={{ padding: "10px 14px", borderRadius: 8, background: opt === q.correctAnswer ? "#ecfdf5" : "white", border: `1px solid ${opt === q.correctAnswer ? "#10b981" : "#e2e8f0"}`, fontSize: 14, color: "#334155", display: "flex", justifyContent: "space-between" }}>
                      <span>{opt}</span>
                      {opt === q.correctAnswer && <span style={{ color: "#059669", fontWeight: 700 }}>✓ Correct</span>}
                    </div>
                  ))}
                </div>
              </div>
            ))}
            <button style={{ width: "100%", marginTop: 20, padding: 12, background: "#f1f5f9", border: "1px solid #e2e8f0", borderRadius: 10, fontWeight: 600, color: "#475569", cursor: "pointer", fontSize: 14 }} onClick={() => setSelectedQuiz(null)}>Close Preview</button>
          </div>
        </div>
      )}

      {/* RESULTS MODAL */}
      {showResults && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(15,23,42,0.6)", backdropFilter: "blur(4px)", display: "flex", justifyContent: "center", alignItems: "center", zIndex: 1000 }} onClick={() => setShowResults(false)}>
          <div style={{ background: "white", borderRadius: 20, padding: 35, width: 700, maxWidth: "90%", maxHeight: "85vh", overflowY: "auto", boxShadow: "0 25px 50px rgba(0,0,0,0.25)", animation: "fadeInUp 0.3s ease" }} onClick={(e) => e.stopPropagation()}>
            <h2 style={{ fontSize: 22, fontWeight: 800, color: "#0f172a", marginBottom: 25 }}>Student Results</h2>
            
            {quizResults.length === 0 ? (
              <div style={{ textAlign: "center", padding: "40px 0", color: "#94a3b8" }}>
                <div style={{ fontSize: 30, marginBottom: 10 }}>📝</div>
                <p style={{ fontWeight: 600 }}>No students have attempted this quiz yet.</p>
              </div>
            ) : (
              <div style={{ overflowX: "auto", borderRadius: 12, border: "1px solid #e2e8f0" }}>
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                  <thead>
                    <tr style={{ background: "linear-gradient(135deg, #0f172a, #1a1a2e)" }}>
                      <th style={{ padding: "14px 16px", textAlign: "left", fontSize: 13, fontWeight: 600, color: "white" }}>Student</th>
                      <th style={{ padding: "14px 16px", textAlign: "left", fontSize: 13, fontWeight: 600, color: "white" }}>UUCMS</th>
                      <th style={{ padding: "14px 16px", textAlign: "center", fontSize: 13, fontWeight: 600, color: "white" }}>Score</th>
                      <th style={{ padding: "14px 16px", textAlign: "center", fontSize: 13, fontWeight: 600, color: "white" }}>Submitted</th>
                    </tr>
                  </thead>
                  <tbody>
                    {quizResults.map((r, i) => (
                      <tr key={r._id || i} style={{ background: i % 2 === 0 ? "white" : "#fafafa" }}>
                        <td style={{ padding: "14px 16px", borderBottom: "1px solid #f1f5f9", fontWeight: 600, color: "#0f172a", fontSize: 14 }}>{r.studentName}</td>
                        <td style={{ padding: "14px 16px", borderBottom: "1px solid #f1f5f9", color: "#64748b", fontSize: 13 }}>{r.uucms}</td>
                        <td style={{ padding: "14px 16px", borderBottom: "1px solid #f1f5f9", textAlign: "center" }}>
                          <span style={{ background: "#fff7ed", color: "#ea580c", padding: "5px 12px", borderRadius: 20, fontWeight: 700, fontSize: 13 }}>
                            {r.score}/{r.totalQuestions}
                          </span>
                        </td>
                        <td style={{ padding: "14px 16px", borderBottom: "1px solid #f1f5f9", textAlign: "center", color: "#94a3b8", fontSize: 12 }}>{new Date(r.createdAt).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <button style={{ width: "100%", marginTop: 25, padding: 12, background: "#f1f5f9", border: "1px solid #e2e8f0", borderRadius: 10, fontWeight: 600, color: "#475569", cursor: "pointer", fontSize: 14 }} onClick={() => setShowResults(false)}>Close Results</button>
          </div>
        </div>
      )}
    </div>
  );
}