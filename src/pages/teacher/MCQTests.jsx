import { useState, useEffect } from "react";
import API from "../../api";

const QUESTION_TYPES = [
  { value: "mcq", label: "Multiple Choice" },
  { value: "truefalse", label: "True / False" },
  { value: "descriptive", label: "Descriptive" },
  { value: "checklist", label: "Checklist" },
];

const defaultQuestion = (type = "mcq") => {
  if (type === "mcq") return { type: "mcq", question: "", options: ["", "", "", ""], correctAnswer: "" };
  if (type === "truefalse") return { type: "truefalse", question: "", options: ["True", "False"], correctAnswer: "" };
  if (type === "descriptive") return { type: "descriptive", question: "", correctAnswer: "", marks: "" };
  if (type === "checklist") return { type: "checklist", question: "", options: ["", "", "", ""], correctAnswers: [] };
  return { type: "mcq", question: "", options: ["", "", "", ""], correctAnswer: "" };
};

const inputStyle = {
  width: "100%", padding: "10px 12px", borderRadius: 8,
  border: "2px solid #e2e8f0", fontSize: 14, outline: "none",
  transition: "0.2s", background: "#f8fafc", color: "#1e293b", fontFamily: "inherit"
};

export default function MCQTests() {
  const [mcqTests, setMcqTests] = useState([]);
  const [form, setForm] = useState({ title: "", testDate: "", deadline: "", marks: "" });
  const [questions, setQuestions] = useState([defaultQuestion("mcq")]);
  const [selectedQuiz, setSelectedQuiz] = useState(null);
  const [quizResults, setQuizResults] = useState([]);
  const [showResults, setShowResults] = useState(false);
  
  // Grading state
  const [gradingStudent, setGradingStudent] = useState(null);
  const [descMarks, setDescMarks] = useState({});
  const [savingGrades, setSavingGrades] = useState(false);

  useEffect(() => {
    const fetchMCQ = async () => {
      try {
        const res = await fetch(`${API}/mcq`);
        setMcqTests(await res.json());
      } catch (err) { console.log(err); }
    };
    fetchMCQ();
  }, []);

  const handleFormChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const handleQuestionChange = (index, value) => { const u = [...questions]; u[index].question = value; setQuestions(u); };
  const handleOptionChange = (qIndex, oIndex, value) => { const u = [...questions]; u[qIndex].options[oIndex] = value; setQuestions(u); };
  const handleCorrectAnswer = (qIndex, value) => { const u = [...questions]; u[qIndex].correctAnswer = value; setQuestions(u); };

  const handleChecklistCorrect = (qIndex, value) => {
    const u = [...questions]; const c = u[qIndex].correctAnswers || [];
    u[qIndex].correctAnswers = c.includes(value) ? c.filter(v => v !== value) : [...c, value];
    setQuestions(u);
  };

  const handleTypeChange = (qIndex, newType) => {
    const u = [...questions]; u[qIndex] = { ...defaultQuestion(newType), question: u[qIndex].question };
    setQuestions(u);
  };

  const handleCreateQuiz = async () => {
    if (!form.title || !form.testDate || !form.deadline || !form.marks) return alert("Please fill test details");
    for (let q of questions) {
      if (!q.question) return alert("Please fill all questions");
      if (q.type === "descriptive") {
        if (!q.marks) return alert("Please assign marks for descriptive questions");
      } else {
        if (!q.correctAnswer && (!q.correctAnswers || q.correctAnswers.length === 0)) return alert("Please mark correct answers");
      }
    }
    try {
      const user = JSON.parse(localStorage.getItem("user"));
      const res = await fetch(`${API}/mcq`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, questions, teacherId: user?.id }),
      });
      const data = await res.json();
      setMcqTests([data, ...mcqTests]);
      alert("Quiz Created!");
      setForm({ title: "", testDate: "", deadline: "", marks: "" });
      setQuestions([defaultQuestion("mcq")]);
    } catch (err) { alert("Error creating quiz"); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this quiz?")) return;
    try {
      await fetch(`${API}/mcq/${id}`, { method: "DELETE" });
      setMcqTests(mcqTests.filter((q) => q._id !== id));
    } catch (err) { alert("Error deleting"); }
  };

  const viewResults = async (quizId) => {
    try {
      const res = await fetch(`${API}/mcq-results/quiz/${quizId}`);
      const data = await res.json();
      setQuizResults(data);
      setShowResults(true);
    } catch (err) { alert("Error fetching results"); }
  };

  // ========== GRADING FUNCTIONS ==========
  const openGrading = (studentResult) => {
    // FIX: Find the quiz from mcqTests since selectedQuiz is null when Results modal is open
    const quiz = mcqTests.find(q => q._id === studentResult.quizId);
    if (!quiz) { alert("Quiz not found"); return; }

    setSelectedQuiz(quiz);
    setGradingStudent(studentResult);
    const initial = {};
    const answers = studentResult.answers || {};
    quiz.questions.forEach((q, i) => {
      if (q.type === "descriptive") {
        initial[i] = answers[i] !== undefined && answers[i] !== "" ? "" : "";
      }
    });
    setDescMarks(initial);
  };

  const getAutoScore = (studentResult) => {
    if (!selectedQuiz) return 0;
    return selectedQuiz.questions.filter((q, i) => {
      if (q.type === "descriptive") return false;
      const answers = studentResult.answers || {};
      if (q.type === "checklist") {
        const correct = [...(q.correctAnswers || [])].sort().join(",");
        const student = [...(answers[i] || [])].sort().join(",");
        return correct === student;
      }
      return answers[i] === q.correctAnswer;
    }).length;
  };

  const getDescScore = () => {
    let total = 0;
    Object.entries(descMarks).forEach(([idx, val]) => {
      const num = parseFloat(val);
      if (!isNaN(num)) total += num;
    });
    return total;
  };

  const getTotalScore = () => {
    return getAutoScore() + getDescScore();
  };

  const handleSaveGrades = async () => {
    if (!gradingStudent) return;
    
    // Validate descriptive marks don't exceed max
    for (const [idx, val] of Object.entries(descMarks)) {
      const q = selectedQuiz.questions[parseInt(idx)];
      if (q && q.type === "descriptive" && q.marks) {
        const num = parseFloat(val);
        if (!isNaN(num) && num > parseFloat(q.marks)) {
          return alert(`Q${parseInt(idx) + 1}: Marks cannot exceed ${q.marks}`);
        }
      }
    }

    setSavingGrades(true);
    try {
      const newScore = getTotalScore();
      const res = await fetch(`${API}/mcq-results/${gradingStudent._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          score: newScore,
          descriptiveMarks: descMarks,
        }),
      });
      if (res.ok) {
        alert("Grades saved successfully!");
        setQuizResults(quizResults.map(r => 
          r._id === gradingStudent._id ? { ...r, score: newScore, descriptiveMarks: descMarks } : r
        ));
        setGradingStudent(null);
      } else {
        alert("Failed to save grades");
      }
    } catch (err) {
      console.error(err);
      alert("Error saving grades");
    }
    setSavingGrades(false);
  };

  const getType = (q) => {
    if (q.type === "checklist") return "checklist";
    if (q.type === "truefalse") return "truefalse";
    if (q.type === "descriptive") return "descriptive";
    if (q.type === "mcq") return "mcq";
    if (q.correctAnswers && Array.isArray(q.correctAnswers) && q.correctAnswers.length > 0) return "checklist";
    if (!q.options || q.options.length === 0 || q.options.every((o) => !o || o === "")) return "descriptive";
    return "mcq";
  };

  const renderQuestionEditor = (q, qIndex) => (
    <div key={qIndex} style={{ background: "white", padding: 20, borderRadius: 14, border: "1px solid #e2e8f0", marginBottom: 16, boxShadow: "0 2px 8px rgba(0,0,0,0.04)" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
        <h4 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: "#0f172a" }}>Q{qIndex + 1}</h4>
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <select value={q.type} onChange={(e) => handleTypeChange(qIndex, e.target.value)} style={{ padding: "6px 10px", borderRadius: 8, border: "2px solid #e2e8f0", fontSize: 13, background: "white", color: "#1e293b" }}>
            {QUESTION_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>
          {questions.length > 1 && (
            <button onClick={() => setQuestions(questions.filter((_, i) => i !== qIndex))} style={{ background: "#fee2e2", color: "#dc2626", border: "none", borderRadius: 6, padding: "6px 10px", cursor: "pointer", fontWeight: 700, fontSize: 12 }}>Remove</button>
          )}
        </div>
      </div>

      <input style={{ ...inputStyle, marginBottom: 14 }} placeholder="Enter question text" value={q.question} onChange={(e) => handleQuestionChange(qIndex, e.target.value)} />

      {(q.type === "mcq" || q.type === "checklist") && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          {q.options.map((opt, oIndex) => (
            <div key={oIndex} style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <input type={q.type === "checklist" ? "checkbox" : "radio"} name={`q-${qIndex}`} checked={q.type === "checklist" ? (q.correctAnswers || []).includes(opt) && opt !== "" : q.correctAnswer === opt && opt !== ""} onChange={() => q.type === "checklist" ? handleChecklistCorrect(qIndex, opt) : handleCorrectAnswer(qIndex, opt)} />
              <input style={{ ...inputStyle, flex: 1 }} placeholder={`Option ${oIndex + 1}`} value={opt} onChange={(e) => handleOptionChange(qIndex, oIndex, e.target.value)} />
              {(q.type === "checklist" ? (q.correctAnswers || []).includes(opt) : q.correctAnswer === opt) && opt !== "" && <span style={{ color: "#10b981", fontWeight: 700, fontSize: 14 }}>✓</span>}
            </div>
          ))}
        </div>
      )}

      {q.type === "truefalse" && (
        <div style={{ display: "flex", gap: 16 }}>
          {["True", "False"].map((opt) => (
            <label key={opt} style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 20px", borderRadius: 8, border: `2px solid ${q.correctAnswer === opt ? "#10b981" : "#e2e8f0"}`, background: q.correctAnswer === opt ? "#f0fdf4" : "white", cursor: "pointer", fontWeight: 600, color: q.correctAnswer === opt ? "#059669" : "#475569", transition: "0.2s" }}>
              <input type="radio" name={`tf-${qIndex}`} checked={q.correctAnswer === opt} onChange={() => handleCorrectAnswer(qIndex, opt)} style={{ display: "none" }} />
              {opt}
            </label>
          ))}
        </div>
      )}

      {q.type === "descriptive" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <label style={{ fontSize: 13, fontWeight: 600, color: "#475569", whiteSpace: "nowrap" }}>
              Marks for this question: <span style={{ color: "#ef4444" }}>*</span>
            </label>
            <input style={{ ...inputStyle, width: "120px" }} type="number" placeholder="e.g., 10" value={q.marks || ""} onChange={(e) => { const u = [...questions]; u[qIndex].marks = e.target.value; setQuestions(u); }} />
          </div>
          <textarea placeholder="Model answer (for reference)" value={q.correctAnswer || ""} onChange={(e) => handleCorrectAnswer(qIndex, e.target.value)} rows={3} style={{ ...inputStyle, resize: "none" }} />
        </div>
      )}
    </div>
  );

  // ========== RENDER GRADING PANEL ==========
  const renderGradingPanel = () => {
    if (!gradingStudent || !selectedQuiz) return null;
    const answers = gradingStudent.answers || {};
    const savedDescMarks = gradingStudent.descriptiveMarks || {};

    return (
      <div style={{ position: "fixed", inset: 0, background: "rgba(15,23,42,0.6)", backdropFilter: "blur(4px)", display: "flex", justifyContent: "center", alignItems: "center", zIndex: 1001 }} onClick={() => setGradingStudent(null)}>
        <div style={{ background: "white", borderRadius: 20, padding: 0, width: 750, maxWidth: "95%", maxHeight: "90vh", display: "flex", flexDirection: "column", boxShadow: "0 25px 50px rgba(0,0,0,0.25)", animation: "fadeInUp 0.3s ease" }} onClick={(e) => e.stopPropagation()}>
          
          {/* Header */}
          <div style={{ padding: "24px 30px", borderBottom: "1px solid #e2e8f0", background: "#f8fafc", borderRadius: "20px 20px 0 0", flexShrink: 0 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
              <div>
                <h2 style={{ fontSize: 20, fontWeight: 800, color: "#0f172a", margin: 0 }}>Evaluate Student</h2>
                <p style={{ fontSize: 13, color: "#64748b", margin: "4px 0 0" }}>{gradingStudent.studentName} • {gradingStudent.uucms}</p>
              </div>
              <button onClick={() => setGradingStudent(null)} style={{ background: "#f1f5f9", border: "1px solid #e2e8f0", width: 36, height: 36, borderRadius: 8, cursor: "pointer", fontSize: 18, color: "#64748b", display: "flex", alignItems: "center", justifyContent: "center" }}>✕</button>
            </div>
            <p style={{ fontSize: 14, fontWeight: 700, color: "#475569", margin: 0 }}>📝 {selectedQuiz.title}</p>
          </div>

          {/* Questions List */}
          <div style={{ flex: 1, overflowY: "auto", padding: "24px 30px" }}>
            {selectedQuiz.questions.map((q, i) => {
              const qType = getType(q);
              const isDesc = qType === "descriptive";
              const studentAns = answers[i];
              const hasSavedMarks = savedDescMarks[i] !== undefined && savedDescMarks[i] !== "";
              const currentMarks = descMarks[i] !== undefined ? descMarks[i] : (hasSavedMarks ? savedDescMarks[i] : "");

              return (
                <div key={i} style={{ padding: 20, background: isDesc ? "#fffbf5" : "#f8fafc", borderRadius: 14, border: `2px solid ${isDesc ? "#fde68a" : "#e2e8f0"}`, marginBottom: 16 }}>
                  
                  {/* Question Header */}
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
                    <div style={{ flex: 1 }}>
                      <span style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.5px", color: isDesc ? "#d97706" : "#64748b", background: isDesc ? "#fef3c7" : "#f1f5f9", padding: "3px 10px", borderRadius: 10 }}>
                        {isDesc ? "✍️ Descriptive" : qType === "checklist" ? "☑️ Checklist" : qType === "truefalse" ? "⚡ True/False" : "🔘 MCQ"}
                      </span>
                      <p style={{ fontWeight: 700, color: "#0f172a", fontSize: 14, marginTop: 8 }}>Q{i + 1}. {q.question}</p>
                    </div>
                    {!isDesc && (
                      <span style={{
                        padding: "4px 12px", borderRadius: 20, fontSize: 12, fontWeight: 700, whiteSpace: "nowrap",
                        background: (() => {
                          if (qType === "checklist") {
                            const correct = [...(q.correctAnswers || [])].sort().join(",");
                            const student = [...(studentAns || [])].sort().join(",");
                            return correct === student ? "#dcfce7" : "#fee2e2";
                          }
                          return studentAns === q.correctAnswer ? "#dcfce7" : "#fee2e2";
                        })(),
                        color: (() => {
                          if (qType === "checklist") {
                            const correct = [...(q.correctAnswers || [])].sort().join(",");
                            const student = [...(studentAns || [])].sort().join(",");
                            return correct === student ? "#15803d" : "#b91c1c";
                          }
                          return studentAns === q.correctAnswer ? "#15803d" : "#b91c1c";
                        })(),
                      }}>
                        {(() => {
                          if (qType === "checklist") {
                            const correct = [...(q.correctAnswers || [])].sort().join(",");
                            const student = [...(studentAns || [])].sort().join(",");
                            return correct === student ? "✅ Correct" : "❌ Wrong";
                          }
                          return studentAns === q.correctAnswer ? "✅ Correct" : "❌ Wrong";
                        })()}
                      </span>
                    )}
                  </div>

                  {/* Student Answer */}
                  <div style={{ padding: 12, background: "white", borderRadius: 8, border: "1px solid #e2e8f0", marginBottom: 12 }}>
                    <span style={{ fontSize: 11, fontWeight: 700, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.5px" }}>Student's Answer</span>
                    <p style={{ fontSize: 14, color: "#334155", margin: "6px 0 0", lineHeight: 1.6 }}>
                      {isDesc ? (studentAns || <em style={{ color: "#94a3b8" }}>No answer provided</em>) : (
                        qType === "checklist" ? (studentAns || []).join(", ") || "None selected" : studentAns || "Not answered"
                      )}
                    </p>
                  </div>

                  {/* Model Answer (for descriptive) */}
                  {isDesc && q.correctAnswer && (
                    <div style={{ padding: 12, background: "#eff6ff", borderRadius: 8, border: "1px solid #bfdbfe", marginBottom: 12 }}>
                      <span style={{ fontSize: 11, fontWeight: 700, color: "#1e40af", textTransform: "uppercase", letterSpacing: "0.5px" }}>Model Answer</span>
                      <p style={{ fontSize: 14, color: "#1e3a8a", margin: "6px 0 0", lineHeight: 1.6 }}>{q.correctAnswer}</p>
                    </div>
                  )}

                  {/* MCQ Options Visualization */}
                  {!isDesc && (qType === "mcq" || qType === "checklist" || qType === "truefalse") && (
                    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                      {(q.options || []).map((opt, idx) => {
                        let isOptCorrect = false;
                        if (qType === "checklist") isOptCorrect = (q.correctAnswers || []).includes(opt);
                        else isOptCorrect = opt === q.correctAnswer;

                        let isOptSelected = false;
                        if (qType === "checklist") isOptSelected = (studentAns || []).includes(opt);
                        else isOptSelected = studentAns === opt;

                        return (
                          <div key={idx} style={{
                            padding: "8px 12px", borderRadius: 6, fontSize: 13,
                            background: isOptCorrect ? "#dcfce7" : isOptSelected ? "#fee2e2" : "#f8fafc",
                            border: `1px solid ${isOptCorrect ? "#86efac" : isOptSelected ? "#fca5a5" : "#e2e8f0"}`,
                            color: "#334155",
                          }}>
                            {qType === "mcq" ? `${String.fromCharCode(65 + idx)}. ` : ""}{opt}
                            {isOptCorrect && <span style={{ marginLeft: 8, color: "#15803d", fontWeight: 700 }}>✓</span>}
                            {isOptSelected && !isOptCorrect && <span style={{ marginLeft: 8, color: "#b91c1c", fontWeight: 700 }}>✗</span>}
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* MARKS INPUT FOR DESCRIPTIVE */}
                  {isDesc && (
                    <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 14, padding: "12px 14px", background: "white", borderRadius: 10, border: "2px solid #fde68a" }}>
                      <label style={{ fontSize: 13, fontWeight: 700, color: "#92400e", whiteSpace: "nowrap" }}>
                        Award Marks: <span style={{ color: "#dc2626" }}>*</span>
                      </label>
                      <input
                        type="number"
                        min="0"
                        max={q.marks || 100}
                        placeholder={`Out of ${q.marks || "?"}`}
                        value={currentMarks}
                        onChange={(e) => setDescMarks({ ...descMarks, [i]: e.target.value })}
                        style={{ width: 120, padding: "8px 12px", borderRadius: 8, border: "2px solid #fde68a", fontSize: 14, fontWeight: 700, outline: "none", background: "#fffbeb", color: "#92400e" }}
                        onFocus={(e) => e.target.style.borderColor = "#f59e0b"}
                        onBlur={(e) => e.target.style.borderColor = "#fde68a"}
                      />
                      <span style={{ fontSize: 13, color: "#78716c", fontWeight: 600 }}>/ {q.marks || "?"}</span>
                      {hasSavedMarks && !descMarks[i] && descMarks[i] === undefined && (
                        <span style={{ fontSize: 11, color: "#15803d", fontWeight: 700, background: "#dcfce7", padding: "3px 8px", borderRadius: 10 }}>Saved: {savedDescMarks[i]}</span>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Score Footer */}
          <div style={{ padding: "20px 30px", borderTop: "1px solid #e2e8f0", background: "#f8fafc", borderRadius: "0 0 20px 20px", flexShrink: 0 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <div style={{ display: "flex", gap: 20 }}>
                <div>
                  <span style={{ fontSize: 11, fontWeight: 700, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.5px" }}>Auto-Graded (MCQ)</span>
                  <p style={{ fontSize: 22, fontWeight: 800, color: "#0f172a", margin: "2px 0 0" }}>{getAutoScore()}</p>
                </div>
                <div>
                  <span style={{ fontSize: 11, fontWeight: 700, color: "#d97706", textTransform: "uppercase", letterSpacing: "0.5px" }}>Descriptive</span>
                  <p style={{ fontSize: 22, fontWeight: 800, color: "#d97706", margin: "2px 0 0" }}>{getDescScore()}</p>
                </div>
                <div>
                  <span style={{ fontSize: 11, fontWeight: 700, color: "#0f172a", textTransform: "uppercase", letterSpacing: "0.5px" }}>Total Score</span>
                  <p style={{ fontSize: 26, fontWeight: 800, color: "#0f172a", margin: "2px 0 0" }}>{getTotalScore()}<span style={{ fontSize: 14, color: "#94a3b8", fontWeight: 500 }}>{selectedQuiz.marks ? ` / ${selectedQuiz.marks}` : ""}</span></p>
                </div>
              </div>
            </div>
            <div style={{ display: "flex", gap: 12 }}>
              <button onClick={() => setGradingStudent(null)} style={{ flex: 1, padding: "12px 16px", background: "white", border: "2px solid #e2e8f0", borderRadius: 10, fontWeight: 600, color: "#475569", cursor: "pointer", fontSize: 14 }}>Cancel</button>
              <button onClick={handleSaveGrades} disabled={savingGrades} style={{ flex: 1, padding: "12px 16px", background: savingGrades ? "#fca5a5" : "linear-gradient(135deg, #10b981, #059669)", color: "white", border: "none", borderRadius: 10, fontWeight: 700, cursor: savingGrades ? "not-allowed" : "pointer", fontSize: 14, boxShadow: "0 4px 12px rgba(16,185,129,0.3)", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
                {savingGrades ? (
                  <><span style={{ width: 14, height: 14, border: "2px solid rgba(255,255,255,0.3)", borderTop: "2px solid white", borderRadius: "50%", animation: "spin 0.6s linear infinite" }} /> Saving...</>
                ) : "💾 Save Grades"}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div>
      {/* Quiz Creation Section */}
      <div style={{ background: "white", padding: 28, borderRadius: 16, boxShadow: "0 4px 15px rgba(0,0,0,0.06)", border: "1px solid #e2e8f0", marginBottom: 35, animation: "fadeInUp 0.4s ease both" }}>
        <h3 style={{ fontSize: 18, fontWeight: 700, color: "#0f172a", marginBottom: 20, borderBottom: "2px solid #f1f5f9", paddingBottom: 12 }}>Create New Quiz</h3>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16, marginBottom: 25 }}>
          <div>
            <label style={{ fontSize: 13, fontWeight: 600, color: "#475569", marginBottom: 6, display: "block" }}>Quiz Title *</label>
            <input style={inputStyle} name="title" placeholder="e.g., Midterm Test" value={form.title} onChange={handleFormChange} />
          </div>
          <div>
            <label style={{ fontSize: 13, fontWeight: 600, color: "#475569", marginBottom: 6, display: "block" }}>Test Date *</label>
            <input style={inputStyle} type="date" name="testDate" value={form.testDate} onChange={handleFormChange} />
          </div>
          <div>
            <label style={{ fontSize: 13, fontWeight: 600, color: "#475569", marginBottom: 6, display: "block" }}>Deadline *</label>
            <input style={inputStyle} type="date" name="deadline" value={form.deadline} onChange={handleFormChange} />
          </div>
          <div>
            <label style={{ fontSize: 13, fontWeight: 600, color: "#475569", marginBottom: 6, display: "block" }}>Total Marks (Auto/MCQ) *</label>
            <input style={inputStyle} type="number" name="marks" placeholder="100" value={form.marks} onChange={handleFormChange} />
          </div>
        </div>

        <h4 style={{ fontSize: 16, fontWeight: 700, color: "#0f172a", marginBottom: 16 }}>Questions</h4>
        {questions.map((q, i) => renderQuestionEditor(q, i))}

        <div style={{ display: "flex", gap: 12, marginTop: 10 }}>
          <button onClick={() => setQuestions([...questions, defaultQuestion("mcq")])} style={{ padding: "10px 20px", background: "#f1f5f9", color: "#475569", border: "1px solid #e2e8f0", borderRadius: 10, cursor: "pointer", fontWeight: 600, fontSize: 14, transition: "0.2s" }}>+ Add Question</button>
          <button onClick={handleCreateQuiz} style={{ padding: "10px 24px", background: "linear-gradient(135deg, #10b981, #059669)", color: "white", border: "none", borderRadius: 10, cursor: "pointer", fontWeight: 600, fontSize: 14, boxShadow: "0 4px 12px rgba(16,185,129,0.3)" }}>Publish Quiz</button>
        </div>
      </div>

      {/* Published Quizzes */}
      <h3 style={{ fontSize: 18, fontWeight: 700, color: "#0f172a", marginBottom: 20 }}>
        Published Quizzes ({mcqTests?.length})
      </h3>

      {mcqTests?.length === 0 ? (
        <div style={{ textAlign: "center", padding: "60px 20px", background: "white", borderRadius: 16, border: "1px solid #e2e8f0" }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>🧠</div>
          <p style={{ fontSize: 16, fontWeight: 600, color: "#64748b" }}>No quizzes created yet</p>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))", gap: 20, marginBottom: 40 }}>
          {mcqTests?.map((quiz, i) => {
            const isExpired = new Date(quiz.deadline) < new Date();
            return (
              <div key={quiz._id} style={{ background: "white", padding: 24, borderRadius: 16, boxShadow: "0 4px 15px rgba(0,0,0,0.06)", border: "1px solid #e2e8f0", borderLeft: `4px solid ${isExpired ? "#ef4444" : "#3b82f6"}`, transition: "all 0.3s", animation: `fadeInUp 0.4s ease ${i * 0.05}s both` }}
                onMouseEnter={(e) => { e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.boxShadow = "0 12px 25px rgba(0,0,0,0.1)"; }}
                onMouseLeave={(e) => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "0 4px 15px rgba(0,0,0,0.06)"; }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
                  <h4 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: "#0f172a", flex: 1 }}>{quiz.title}</h4>
                  <span style={{ padding: "4px 10px", borderRadius: 20, fontSize: 11, fontWeight: 700, color: "white", background: isExpired ? "linear-gradient(135deg, #ef4444, #dc2626)" : "linear-gradient(135deg, #3b82f6, #2563eb)", whiteSpace: "nowrap", marginLeft: 8 }}>
                    {isExpired ? "Expired" : "Active"}
                  </span>
                </div>
                <div style={{ fontSize: 12, color: "#94a3b8", marginBottom: 16, display: "flex", flexDirection: "column", gap: 6 }}>
                  <span>📅 Test Date: <strong style={{ color: "#475569" }}>{quiz.testDate}</strong></span>
                  <span style={{ color: isExpired ? "#ef4444" : "#94a3b8", fontWeight: isExpired ? 600 : 400 }}>⏳ Deadline: <strong>{quiz.deadline}</strong></span>
                  <span>Marks: <strong style={{ color: "#475569" }}>{quiz.marks}</strong> </span>
                  <span>Questions: <strong style={{ color: "#475569" }}>{quiz.questions?.length}</strong></span>
                </div>
                <div style={{ display: "flex", gap: 10 }}>
                  <button style={{ flex: 1, padding: "8px 10px", background: "rgba(16,185,129,0.1)", color: "#059669", border: "1px solid rgba(16,185,129,0.3)", borderRadius: 8, cursor: "pointer", fontWeight: 600, fontSize: 13 }} onClick={() => setSelectedQuiz(quiz)}>Preview</button>
                  <button style={{ flex: 1, padding: "8px 10px", background: "rgba(59,130,246,0.1)", color: "#2563eb", border: "1px solid rgba(59,130,246,0.3)", borderRadius: 8, cursor: "pointer", fontWeight: 600, fontSize: 13 }} onClick={() => viewResults(quiz._id)}>Results</button>
                  <button style={{ padding: "8px 14px", background: "#fee2e2", color: "#dc2626", border: "1px solid #fecaca", borderRadius: 8, cursor: "pointer", fontWeight: 600, fontSize: 13 }} onClick={() => handleDelete(quiz._id)}>Delete</button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Preview Modal */}
      {selectedQuiz && !gradingStudent && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(15,23,42,0.6)", backdropFilter: "blur(4px)", display: "flex", justifyContent: "center", alignItems: "center", zIndex: 1000 }} onClick={() => setSelectedQuiz(null)}>
          <div style={{ background: "white", borderRadius: 20, padding: 35, width: 650, maxWidth: "90%", maxHeight: "85vh", overflowY: "auto", boxShadow: "0 25px 50px rgba(0,0,0,0.25)", animation: "fadeInUp 0.3s ease" }} onClick={(e) => e.stopPropagation()}>
            <h2 style={{ fontSize: 22, fontWeight: 800, color: "#0f172a", marginBottom: 10 }}>{selectedQuiz.title}</h2>
            <p style={{ fontSize: 14, color: "#64748b", marginBottom: 25 }}>Marks: {selectedQuiz.marks} | Questions: {selectedQuiz.questions.length}</p>
            {selectedQuiz.questions.map((q, i) => (
              <div key={i} style={{ padding: 16, background: "#f8fafc", borderRadius: 12, marginBottom: 12, border: "1px solid #e2e8f0" }}>
                <p style={{ fontWeight: 700, color: "#0f172a", marginBottom: 10, fontSize: 14 }}>Q{i + 1}. {q.question} <span style={{ fontSize: 11, fontWeight: 500, color: "#94a3b8" }}>({QUESTION_TYPES.find(t => t.value === q.type)?.label}{q.type === "descriptive" && q.marks ? ` - ${q.marks} Marks` : ""})</span></p>
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  {(q.type === "mcq" || q.type === "truefalse") && q.options?.map((opt, idx) => (
                    <div key={idx} style={{ padding: "8px 12px", borderRadius: 8, background: opt === q.correctAnswer ? "#ecfdf5" : "white", border: `1px solid ${opt === q.correctAnswer ? "#10b981" : "#e2e8f0"}`, fontSize: 13, color: "#334155", display: "flex", justifyContent: "space-between" }}>
                      {opt} {opt === q.correctAnswer && <span style={{ color: "#059669", fontWeight: 700 }}>✓ Correct</span>}
                    </div>
                  ))}
                  {q.type === "checklist" && q.options?.map((opt, idx) => (
                    <div key={idx} style={{ padding: "8px 12px", borderRadius: 8, background: (q.correctAnswers || []).includes(opt) ? "#ecfdf5" : "white", border: `1px solid ${(q.correctAnswers || []).includes(opt) ? "#10b981" : "#e2e8f0"}`, fontSize: 13, color: "#334155" }}>
                      {opt} {(q.correctAnswers || []).includes(opt) && <span style={{ color: "#059669", fontWeight: 700, marginLeft: 8 }}>✓</span>}
                    </div>
                  ))}
                  {q.type === "descriptive" && (
                    <div style={{ padding: 12, background: "#eff6ff", borderRadius: 8, border: "1px solid #bfdbfe", fontSize: 13, color: "#1e40af" }}>
                      <strong>{q.marks ? `[${q.marks} Marks] ` : ""}Model Answer:</strong> {q.correctAnswer || "Not provided"}
                    </div>
                  )}
                </div>
              </div>
            ))}
            <button style={{ width: "100%", marginTop: 20, padding: 12, background: "#f1f5f9", border: "1px solid #e2e8f0", borderRadius: 10, fontWeight: 600, color: "#475569", cursor: "pointer", fontSize: 14 }} onClick={() => setSelectedQuiz(null)}>Close Preview</button>
          </div>
        </div>
      )}

      {/* Results Modal */}
      {showResults && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(15,23,42,0.6)", backdropFilter: "blur(4px)", display: "flex", justifyContent: "center", alignItems: "center", zIndex: 1000 }} onClick={() => setShowResults(false)}>
          <div style={{ background: "white", borderRadius: 20, padding: 35, width: 750, maxWidth: "95%", maxHeight: "85vh", display: "flex", flexDirection: "column", boxShadow: "0 25px 50px rgba(0,0,0,0.25)", animation: "fadeInUp 0.3s ease" }} onClick={(e) => e.stopPropagation()}>
            <h2 style={{ fontSize: 20, fontWeight: 800, color: "#0f172a", marginBottom: 25 }}>Student Results</h2>

            {quizResults.length === 0 ? (
              <div style={{ textAlign: "center", padding: "40px 0", color: "#94a3b8" }}>
                <div style={{ fontSize: 30, marginBottom: 10 }}>📝</div>
                <p style={{ fontWeight: 600 }}>No attempts yet</p>
              </div>
            ) : (
              <div style={{ flex: 1, overflowY: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
                  <thead>
                    <tr style={{ background: "linear-gradient(135deg, #0f172a, #1e3a5f)", color: "white" }}>
                      <th style={{ padding: "12px 16px", textAlign: "left", borderRadius: "8px 0 0 0" }}>Student</th>
                      <th style={{ padding: "12px 16px", textAlign: "left" }}>UUCMS</th>
                      <th style={{ padding: "12px 16px", textAlign: "center" }}>Score</th>
                      <th style={{ padding: "12px 16px", textAlign: "center" }}>Date</th>
                      <th style={{ padding: "12px 16px", textAlign: "center", borderRadius: "0 8px 0 0" }}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {quizResults.map((r, i) => (
                      <tr key={r._id || i} style={{ background: i % 2 === 0 ? "white" : "#f8fafc" }}>
                        <td style={{ padding: "12px 16px", borderBottom: "1px solid #f1f5f9", fontWeight: 600, color: "#0f172a" }}>{r.studentName}</td>
                        <td style={{ padding: "12px 16px", borderBottom: "1px solid #f1f5f9", color: "#64748b" }}>{r.uucms}</td>
                        <td style={{ padding: "12px 16px", borderBottom: "1px solid #f1f5f9", textAlign: "center" }}>
                          <span style={{ background: "#ecfdf5", color: "#059669", padding: "4px 10px", borderRadius: 20, fontWeight: 700, fontSize: 13 }}>
                            {r.score}/{r.totalQuestions}
                          </span>
                          {r.descriptiveMarks && Object.keys(r.descriptiveMarks).length > 0 && (
                            <div style={{ fontSize: 10, color: "#d97706", marginTop: 4, fontWeight: 600 }}>✍️ Evaluated</div>
                          )}
                        </td>
                        <td style={{ padding: "12px 16px", borderBottom: "1px solid #f1f5f9", textAlign: "center", color: "#94a3b8", fontSize: 12 }}>{new Date(r.createdAt).toLocaleDateString()}</td>
                        <td style={{ padding: "12px 16px", borderBottom: "1px solid #f1f5f9", textAlign: "center" }}>
                          <button
                            onClick={(e) => { e.stopPropagation(); openGrading(r); }}
                            style={{ padding: "6px 14px", background: "linear-gradient(135deg, #f59e0b, #d97706)", color: "white", border: "none", borderRadius: 8, cursor: "pointer", fontWeight: 600, fontSize: 12, boxShadow: "0 2px 8px rgba(245,158,11,0.3)" }}
                          >
                            ✍️ Evaluate
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <button style={{ width: "100%", marginTop: 25, padding: 12, background: "#f1f5f9", border: "1px solid #e2e8f0", borderRadius: 10, fontWeight: 600, color: "#475569", cursor: "pointer", fontSize: 14, flexShrink: 0 }} onClick={() => setShowResults(false)}>Close</button>
          </div>
        </div>
      )}

      {/* Grading Panel Modal */}
      {gradingStudent && renderGradingPanel()}

      <style>{`
        @keyframes fadeInUp { from { opacity: 0; transform: translateY(18px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}