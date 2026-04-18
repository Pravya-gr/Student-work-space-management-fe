import { useState, useEffect } from "react";
import API from "../../api";

export default function StudentMCQ() {
  const [mcqTests, setMcqTests] = useState([]);
  const [attemptedQuizzes, setAttemptedQuizzes] = useState([]);
  const [selectedQuiz, setSelectedQuiz] = useState(null);
  const [studentAnswers, setStudentAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  useEffect(() => {
    fetchMCQ();
    fetchAttempted();
  }, []);

  const fetchMCQ = async () => {
    try {
      const res = await fetch(`${API}/mcq`);
      const data = await res.json();
      setMcqTests(data);
    } catch (err) {
      console.log("Error fetching MCQ:", err);
    }
  };

  const fetchAttempted = async () => {
    try {
      const res = await fetch(`${API}/mcq-results/student/${user.id}`);
      const data = await res.json();
      setAttemptedQuizzes(data.map((r) => r.quizId));
    } catch (err) {
      console.log("Error fetching attempted:", err);
    }
  };

  // BULLETPROOF TYPE DETECTION
  const getType = (q) => {
    // 1. Explicit type field
    if (q.type === "checklist") return "checklist";
    if (q.type === "truefalse") return "truefalse";
    if (q.type === "descriptive") return "descriptive";
    if (q.type === "mcq") return "mcq";

    // 2. Fallback: if it has correctAnswers array, it's a checklist
    if (q.correctAnswers && Array.isArray(q.correctAnswers) && q.correctAnswers.length > 0) {
      return "checklist";
    }

    // 3. Fallback: if no options, it's descriptive
    if (!q.options || q.options.length === 0 || q.options.every((o) => !o || o === "")) {
      return "descriptive";
    }

    // 4. Fallback: if options are True/False, it's truefalse
    if (q.options.length === 2 && q.options.includes("True") && q.options.includes("False")) {
      return "truefalse";
    }

    // 5. Default to mcq
    return "mcq";
  };

  const hasAttempted = (quizId) => attemptedQuizzes.includes(quizId);

  const openQuiz = (quiz) => {
    if (hasAttempted(quiz._id)) {
      alert("You have already attempted this quiz!");
      return;
    }
    setSelectedQuiz(quiz);
    setStudentAnswers({});
    setSubmitted(false);
  };

  const handleStudentAnswer = (qIndex, value) => {
    setStudentAnswers({ ...studentAnswers, [qIndex]: value });
  };

  const handleChecklistAnswer = (qIndex, value) => {
    const current = studentAnswers[qIndex] || [];
    if (current.includes(value)) {
      setStudentAnswers({
        ...studentAnswers,
        [qIndex]: current.filter((v) => v !== value),
      });
    } else {
      setStudentAnswers({
        ...studentAnswers,
        [qIndex]: [...current, value],
      });
    }
  };

  const getScore = () => {
    if (!selectedQuiz) return 0;
    return selectedQuiz.questions.filter((q, i) => {
      const type = getType(q);
      if (type === "descriptive") return true;
      if (type === "checklist") {
        const correct = [...(q.correctAnswers || [])].sort().join(",");
        const student = [...(studentAnswers[i] || [])].sort().join(",");
        return correct === student;
      }
      return studentAnswers[i] === q.correctAnswer;
    }).length;
  };

  const handleSubmit = async () => {
    const unanswered = selectedQuiz.questions.some((q, i) => {
      const type = getType(q);
      if (type === "descriptive") return false;
      if (type === "checklist")
        return !studentAnswers[i] || studentAnswers[i].length === 0;
      return !studentAnswers[i];
    });

    if (unanswered) {
      alert("Please answer all questions before submitting");
      return;
    }

    const score = getScore();
    setSubmitted(true);

    try {
      await fetch(`${API}/mcq-results`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          quizId: selectedQuiz._id,
          quizTitle: selectedQuiz.title,
          studentId: user?.id,
          studentName: user?.username,
          uucms: user?.uucms,
          score: score,
          totalQuestions: selectedQuiz.questions.length,
          totalMarks: selectedQuiz.marks,
          answers: studentAnswers,
        }),
      });
      setAttemptedQuizzes([...attemptedQuizzes, selectedQuiz._id]);
    } catch (err) {
      console.log("Error saving result:", err);
    }
  };

  // ===================== RENDER QUESTION =====================
  const renderQuestion = (q, qIndex) => {
    const isSubmitted = submitted;
    const questionType = getType(q);

    // --------- DESCRIPTIVE ---------
    if (questionType === "descriptive") {
      return (
        <div
          key={qIndex}
          style={{
            marginBottom: "20px",
            padding: "15px",
            border: "1px solid #e0e0e0",
            borderRadius: "8px",
            background: "#f9f9f9",
          }}
        >
          <p style={{ fontWeight: "700", marginBottom: "10px" }}>
            Q{qIndex + 1}. {q.question}
            <span
              style={{
                fontSize: "11px",
                color: "#4f8ef7",
                marginLeft: "8px",
                fontWeight: "600",
                background: "#dbeafe",
                padding: "2px 8px",
                borderRadius: "10px",
              }}
            >
              Descriptive ({q.marks || "N/A"} Marks)
            </span>
          </p>
          {!isSubmitted && (
            <textarea
              placeholder="Write your answer here..."
              value={studentAnswers[qIndex] || ""}
              onChange={(e) => handleStudentAnswer(qIndex, e.target.value)}
              rows={5}
              style={{
                width: "100%",
                padding: "12px",
                borderRadius: "8px",
                border: "2px solid #bfdbfe",
                resize: "vertical",
                fontSize: "14px",
                outline: "none",
                lineHeight: "1.6",
                fontFamily: "inherit",
              }}
              onFocus={(e) => (e.target.style.borderColor = "#4f8ef7")}
              onBlur={(e) => (e.target.style.borderColor = "#bfdbfe")}
            />
          )}
          {isSubmitted && (
            <>
              <div
                style={{
                  padding: "12px",
                  background: "#f8fafc",
                  borderRadius: "8px",
                  border: "1px solid #e2e8f0",
                  fontSize: "14px",
                  color: "#334155",
                  marginBottom: "10px",
                }}
              >
                <strong style={{ color: "#475569" }}>Your Answer:</strong>
                <br />
                {studentAnswers[qIndex] || (
                  <em style={{ color: "#94a3b8" }}>No answer provided</em>
                )}
              </div>
              <div
                style={{
                  padding: "12px",
                  background: "#dbeafe",
                  borderRadius: "8px",
                  border: "1px solid #bfdbfe",
                  fontSize: "14px",
                }}
              >
                <strong style={{ color: "#1e40af" }}>Model Answer:</strong>
                <br />
                <span style={{ color: "#1e3a8a" }}>
                  {q.correctAnswer || "No model answer provided"}
                </span>
              </div>
            </>
          )}
        </div>
      );
    }

    // --------- CHECKLIST (MULTI-SELECT) ---------
    if (questionType === "checklist") {
      return (
        <div
          key={qIndex}
          style={{
            marginBottom: "20px",
            padding: "18px",
            border: "1px solid #e0e0e0",
            borderRadius: "8px",
            background: "#f9f9f9",
          }}
        >
          <p style={{ fontWeight: "700", marginBottom: "14px" }}>
            Q{qIndex + 1}. {q.question}
            <span
              style={{
                fontSize: "11px",
                color: "#7c5cbf",
                marginLeft: "8px",
                fontWeight: "600",
                background: "#ede9fe",
                padding: "3px 10px",
                borderRadius: "10px",
              }}
            >
              ☑️ Select Multiple
            </span>
          </p>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "10px",
            }}
          >
            {(q.options || []).map((opt, oIndex) => {
              const isChecked = (studentAnswers[qIndex] || []).includes(opt);
              const isCorrect = (q.correctAnswers || []).includes(opt);

              let bg = "#ffffff";
              let border = "#cbd5e1";
              let checkBg = "#ffffff";
              let checkBorder = "#94a3b8";

              if (isSubmitted) {
                if (isCorrect) {
                  bg = "#f0fdf4";
                  border = "#22c55e";
                  checkBg = "#22c55e";
                  checkBorder = "#22c55e";
                } else if (isChecked && !isCorrect) {
                  bg = "#fef2f2";
                  border = "#ef4444";
                  checkBg = "#ef4444";
                  checkBorder = "#ef4444";
                }
              } else if (isChecked) {
                bg = "#eff6ff";
                border = "#3b82f6";
                checkBg = "#3b82f6";
                checkBorder = "#3b82f6";
              }

              return (
                <div
                  key={oIndex}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                    padding: "12px 14px",
                    borderRadius: "8px",
                    border: `2px solid ${border}`,
                    background: bg,
                    cursor: isSubmitted ? "default" : "pointer",
                    transition: "all 0.2s ease",
                  }}
                  onClick={() =>
                    !isSubmitted && handleChecklistAnswer(qIndex, opt)
                  }
                  onMouseEnter={(e) => {
                    if (!isSubmitted && !isChecked) {
                      e.currentTarget.style.borderColor = "#a5b4fc";
                      e.currentTarget.style.background = "#f8faff";
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isSubmitted && !isChecked) {
                      e.currentTarget.style.borderColor = "#cbd5e1";
                      e.currentTarget.style.background = "#ffffff";
                    }
                  }}
                >
                  {/* SQUARE CHECKBOX */}
                  <div
                    style={{
                      width: "22px",
                      height: "22px",
                      minWidth: "22px",
                      borderRadius: "5px",
                      border: `2px solid ${checkBorder}`,
                      background: checkBg,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      transition: "all 0.2s ease",
                    }}
                  >
                    {isChecked && (
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="white"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <polyline points="20 6 9 17 4 12"></polyline>
                      </svg>
                    )}
                  </div>

                  {/* OPTION TEXT */}
                  <span
                    style={{
                      fontSize: "14px",
                      color: "#334155",
                      fontWeight: isChecked ? 600 : 400,
                    }}
                  >
                    {opt}
                  </span>

                  {/* RESULT ICONS */}
                  {isSubmitted && isCorrect && (
                    <span
                      style={{
                        marginLeft: "auto",
                        color: "#16a34a",
                        fontWeight: 700,
                        fontSize: "14px",
                      }}
                    >
                      ✅
                    </span>
                  )}
                  {isSubmitted && isChecked && !isCorrect && (
                    <span
                      style={{
                        marginLeft: "auto",
                        color: "#dc2626",
                        fontWeight: 700,
                        fontSize: "14px",
                      }}
                    >
                      ❌
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    // --------- TRUE/FALSE ---------
    if (questionType === "truefalse") {
      return (
        <div
          key={qIndex}
          style={{
            marginBottom: "20px",
            padding: "15px",
            border: "1px solid #e0e0e0",
            borderRadius: "8px",
            background: "#f9f9f9",
          }}
        >
          <p style={{ fontWeight: "700", marginBottom: "10px" }}>
            Q{qIndex + 1}. {q.question}
            <span
              style={{
                fontSize: "11px",
                color: "#f97316",
                marginLeft: "8px",
                fontWeight: "600",
                background: "#ffedd5",
                padding: "2px 8px",
                borderRadius: "10px",
              }}
            >
              True/False
            </span>
          </p>
          <div style={{ display: "flex", gap: "16px" }}>
            {(q.options || []).map((opt) => {
              const isSelected = studentAnswers[qIndex] === opt;
              const isCorrect = opt === q.correctAnswer;
              let bg = "#fff", border = "#ddd", color = "#333";
              if (isSubmitted) {
                if (isCorrect) { bg = "#d4edda"; border = "#28a745"; color = "#155724"; }
                else if (isSelected && !isCorrect) { bg = "#f8d7da"; border = "#dc3545"; color = "#721c24"; }
              } else if (isSelected) { bg = "#dbeafe"; border = "#4f8ef7"; color = "#1e40af"; }
              return (
                <div
                  key={opt}
                  onClick={() => !isSubmitted && handleStudentAnswer(qIndex, opt)}
                  style={{
                    flex: 1, padding: "14px 20px", borderRadius: "8px",
                    border: `2px solid ${border}`, background: bg, color,
                    cursor: isSubmitted ? "default" : "pointer",
                    textAlign: "center", fontWeight: 600, fontSize: "15px",
                    transition: "0.2s",
                  }}
                >
                  {opt}
                  {isSubmitted && isCorrect && <div style={{ fontSize: "12px", marginTop: "4px" }}>✅ Correct</div>}
                  {isSubmitted && isSelected && !isCorrect && <div style={{ fontSize: "12px", marginTop: "4px" }}>❌ Wrong</div>}
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    // --------- DEFAULT MCQ (SINGLE SELECT) ---------
    return (
      <div
        key={qIndex}
        style={{
          marginBottom: "20px",
          padding: "15px",
          border: "1px solid #e0e0e0",
          borderRadius: "8px",
          background: "#f9f9f9",
        }}
      >
        <p style={{ fontWeight: "700", marginBottom: "10px" }}>
          Q{qIndex + 1}. {q.question}
          <span
            style={{
              fontSize: "11px",
              color: "#3b82f6",
              marginLeft: "8px",
              fontWeight: "600",
              background: "#dbeafe",
              padding: "2px 8px",
              borderRadius: "10px",
            }}
          >
            Single Choice
          </span>
        </p>
        {(q.options || []).map((opt, oIndex) => {
          const isSelected = studentAnswers[qIndex] === opt;
          const isCorrect = opt === q.correctAnswer;
          let bg = "#fff", border = "#ddd", color = "#333";
          if (isSubmitted) {
            if (isCorrect) { bg = "#d4edda"; border = "#28a745"; color = "#155724"; }
            else if (isSelected && !isCorrect) { bg = "#f8d7da"; border = "#dc3545"; color = "#721c24"; }
          } else if (isSelected) { bg = "#dbeafe"; border = "#4f8ef7"; color = "#1e40af"; }
          return (
            <div
              key={oIndex}
              onClick={() => !isSubmitted && handleStudentAnswer(qIndex, opt)}
              style={{
                padding: "10px 14px",
                marginBottom: "8px",
                borderRadius: "6px",
                border: `1px solid ${border}`,
                background: bg,
                color,
                cursor: isSubmitted ? "default" : "pointer",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                transition: "0.2s",
              }}
            >
              <span>
                {String.fromCharCode(65 + oIndex)}. {opt}
              </span>
              {isSubmitted && isCorrect && (
                <span style={{ fontWeight: "700", fontSize: "13px" }}>
                  ✅ Correct
                </span>
              )}
              {isSubmitted && isSelected && !isCorrect && (
                <span style={{ fontWeight: "700", fontSize: "13px" }}>
                  ❌ Wrong
                </span>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div>
      <h3
        style={{
          fontSize: 18,
          fontWeight: 700,
          color: "#0f172a",
          marginBottom: 25,
        }}
      >
        Test ({mcqTests.length})
      </h3>

      {mcqTests.length === 0 ? (
        <div
          style={{
            textAlign: "center",
            padding: "60px 20px",
            background: "white",
            borderRadius: 16,
            border: "1px solid #e2e8f0",
          }}
        >
          <div style={{ fontSize: 40, marginBottom: 12 }}>📝</div>
          <p style={{ fontSize: 16, fontWeight: 600, color: "#64748b" }}>
            No tests available
          </p>
        </div>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))",
            gap: 20,
          }}
        >
          {mcqTests.map((quiz, i) => {
            const isExpired = new Date(quiz.deadline) < new Date();
            const attempted = hasAttempted(quiz._id);

            return (
              <div
                key={quiz._id}
                style={{
                  background: "white",
                  padding: 24,
                  borderRadius: 16,
                  boxShadow: "0 4px 15px rgba(0,0,0,0.06)",
                  border: "1px solid #e2e8f0",
                  borderLeft: `4px solid ${
                    attempted
                      ? "#10b981"
                      : isExpired
                      ? "#ef4444"
                      : "#3b82f6"
                  }`,
                  transition: "all 0.3s",
                  animation: `fadeInUp 0.4s ease ${i * 0.05}s both`,
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "translateY(-4px)";
                  e.currentTarget.style.boxShadow =
                    "0 12px 25px rgba(0,0,0,0.1)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.boxShadow =
                    "0 4px 15px rgba(0,0,0,0.06)";
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    marginBottom: 14,
                  }}
                >
                  <h4
                    style={{
                      margin: 0,
                      fontSize: 16,
                      fontWeight: 700,
                      color: "#0f172a",
                      flex: 1,
                    }}
                  >
                    {quiz.title}
                  </h4>
                  <span
                    style={{
                      padding: "4px 10px",
                      borderRadius: 20,
                      fontSize: 11,
                      fontWeight: 700,
                      color: "white",
                      background: attempted
                        ? "linear-gradient(135deg, #10b981, #059669)"
                        : isExpired
                        ? "linear-gradient(135deg, #ef4444, #dc2626)"
                        : "linear-gradient(135deg, #3b82f6, #2563eb)",
                      whiteSpace: "nowrap",
                      marginLeft: 8,
                    }}
                  >
                    {attempted ? "Attempted" : isExpired ? "Expired" : "Active"}
                  </span>
                </div>

                <div
                  style={{
                    fontSize: 12,
                    color: "#94a3b8",
                    marginBottom: 16,
                    display: "flex",
                    flexDirection: "column",
                    gap: 6,
                  }}
                >
                  <span>
                    📅 Test Date:{" "}
                    <strong style={{ color: "#475569" }}>
                      {quiz.testDate}
                    </strong>
                  </span>
                  <span
                    style={{
                      color: isExpired ? "#ef4444" : "#94a3b8",
                      fontWeight: isExpired ? 600 : 400,
                    }}
                  >
                    ⏳ Deadline: <strong>{quiz.deadline}</strong>
                  </span>
                  <span>
                    🏆 Marks:{" "}
                    <strong style={{ color: "#475569" }}>{quiz.marks}</strong>
                  </span>
                  <span>
                    ❓ Questions:{" "}
                    <strong style={{ color: "#475569" }}>
                      {quiz.questions.length}
                    </strong>
                  </span>
                </div>

                {attempted ? (
                  <div
                    style={{
                      background: "#dcfce7",
                      padding: "10px 12px",
                      borderRadius: 8,
                      border: "1px solid #bbf7d0",
                      color: "#15803d",
                      fontWeight: 600,
                      fontSize: 13,
                      textAlign: "center",
                    }}
                  >
                    ✅ Already Attempted
                  </div>
                ) : isExpired ? (
                  <div
                    style={{
                      background: "#fef2f2",
                      padding: "10px 12px",
                      borderRadius: 8,
                      border: "1px solid #fecaca",
                      color: "#b91c1c",
                      fontSize: 13,
                      fontWeight: 600,
                      textAlign: "center",
                    }}
                  >
                    ⛔ Deadline passed — Attempt closed
                  </div>
                ) : (
                  <div
                    style={{
                      marginTop: "auto",
                      padding: "14px 16px",
                      border: "2px dashed #bfdbfe",
                      borderRadius: 12,
                      background: "#f8fafc",
                      textAlign: "center",
                      cursor: "pointer",
                    }}
                    onClick={() => openQuiz(quiz)}
                  >
                    <span
                      style={{
                        color: "#3b82f6",
                        fontWeight: 600,
                        fontSize: 14,
                      }}
                    >
                      🖊️ Click to Attempt Quiz
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Quiz Modal */}
      {selectedQuiz && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100vw",
            height: "100vh",
            backgroundColor: "rgba(0,0,0,0.6)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 1000,
          }}
          onClick={() => !submitted && setSelectedQuiz(null)}
        >
          <div
            style={{
              background: "#fff",
              borderRadius: "12px",
              padding: "30px",
              width: "700px",
              maxWidth: "90%",
              maxHeight: "85vh",
              overflowY: "auto",
              boxShadow: "0 8px 30px rgba(0,0,0,0.3)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <h2 style={{ marginBottom: "5px" }}>{selectedQuiz.title}</h2>
            <p>
              <strong>Total Marks:</strong> {selectedQuiz.marks}
            </p>
            <p>
              <strong>Questions:</strong> {selectedQuiz.questions.length}
            </p>

            {submitted && (
              <div
                style={{
                  margin: "15px 0",
                  padding: "12px 16px",
                  borderRadius: "8px",
                  background: "#d4edda",
                  border: "1px solid #28a745",
                  fontWeight: "bold",
                  color: "#155724",
                }}
              >
                ✅ Submitted!
                {selectedQuiz.questions.some(
                  (q) => getType(q) === "descriptive"
                ) && (
                  <p
                    style={{
                      fontSize: "12px",
                      marginTop: "4px",
                      color: "#475569",
                      fontWeight: "400",
                    }}
                  >
                    * Descriptive questions will be graded by your teacher
                  </p>
                )}
              </div>
            )}

            <hr style={{ margin: "15px 0" }} />

            {selectedQuiz.questions.map((q, qIndex) =>
              renderQuestion(q, qIndex)
            )}

            <div
              style={{
                display: "flex",
                gap: "10px",
                marginTop: "10px",
              }}
            >
              {!submitted && (
                <button className="btn" onClick={handleSubmit}>
                  Submit
                </button>
              )}
              <button
                className="btn"
                onClick={() => setSelectedQuiz(null)}
                style={{
                  background: submitted ? "#4f8ef7" : "#6c757d",
                }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(18px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}