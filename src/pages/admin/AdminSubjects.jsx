import { useState, useEffect } from "react";
import API from "../../api";

export default function AdminSubjects() {
  const [subjects, setSubjects] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState({ id: null, type: null }); // { id: "subjectId", type: "delete" }
  const [showDeleteModal, setShowDeleteModal] = useState({ show: false, subject: null });
  const [toast, setToast] = useState({ show: false, message: "", type: "" });

  useEffect(() => {
    const fetchSubjects = async () => {
      try {
        const res = await fetch(`${API}/subjects`);
        const data = await res.json();
        setSubjects(data);
      } catch (err) {
        console.log("Error fetching subjects:", err);
      }
    };
    fetchSubjects();
  }, []);

  // Auto-hide toast
  useEffect(() => {
    if (toast.show) {
      const timer = setTimeout(() => setToast({ show: false, message: "", type: "" }), 3000);
      return () => clearTimeout(timer);
    }
  }, [toast.show]);

  // Show toast notification
  const showToast = (message, type = "success") => {
    setToast({ show: true, message, type });
  };

  // Open delete confirmation modal
  const handleDeleteClick = (subject) => {
    setShowDeleteModal({ show: true, subject });
  };

  // Close delete modal
  const closeDeleteModal = () => {
    setShowDeleteModal({ show: false, subject: null });
  };

  // Confirm and execute delete
  const confirmDelete = async () => {
    const { subject } = showDeleteModal;
    if (!subject) return;

    setLoading({ id: subject._id, type: "delete" });

    try {
      const res = await fetch(`${API}/subjects/${subject._id}`, {
        method: "DELETE",
      });

      if (res.ok) {
        setSubjects((prev) => prev.filter((s) => s._id !== subject._id));
        showToast(`"${subject.name}" has been deleted successfully`, "success");
      } else {
        const errData = await res.json().catch(() => ({}));
        showToast(errData.message || "Failed to delete subject", "error");
      }
    } catch (err) {
      console.log("Error deleting subject:", err);
      showToast("Network error. Please try again.", "error");
    } finally {
      setLoading({ id: null, type: null });
      closeDeleteModal();
    }
  };

  // Filter subjects by name or teacher ID
  const filteredSubjects = subjects.filter(
    (s) =>
      s.name?.toLowerCase().includes(search.toLowerCase()) ||
      s.teacherId?.toString().toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      {/* Toast Notification */}
      {toast.show && (
        <div
          style={{
            position: "fixed",
            top: 24,
            right: 24,
            zIndex: 9999,
            padding: "14px 22px",
            borderRadius: 12,
            fontSize: 14,
            fontWeight: 600,
            color: "white",
            background:
              toast.type === "success"
                ? "linear-gradient(135deg, #10b981, #059669)"
                : "linear-gradient(135deg, #ef4444, #dc2626)",
            boxShadow:
              toast.type === "success"
                ? "0 8px 25px rgba(16,185,129,0.35)"
                : "0 8px 25px rgba(239,68,68,0.35)",
            animation: "fadeInUp 0.3s ease",
            display: "flex",
            alignItems: "center",
            gap: 10,
          }}
        >
          <span style={{ fontSize: 18 }}>{toast.type === "success" ? "✅" : "❌"}</span>
          {toast.message}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal.show && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 9998,
            background: "rgba(15, 23, 42, 0.6)",
            backdropFilter: "blur(4px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            animation: "fadeIn 0.2s ease",
          }}
          onClick={closeDeleteModal}
        >
          <div
            style={{
              background: "white",
              borderRadius: 20,
              padding: 32,
              maxWidth: 420,
              width: "90%",
              boxShadow: "0 25px 60px rgba(0,0,0,0.25)",
              animation: "fadeInUp 0.3s ease",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Warning Icon */}
            <div
              style={{
                width: 64,
                height: 64,
                borderRadius: "50%",
                background: "linear-gradient(135deg, #fef2f2, #fee2e2)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 28,
                margin: "0 auto 20px",
                border: "2px solid #fecaca",
              }}
            >
              ⚠️
            </div>

            <h3
              style={{
                margin: "0 0 8px",
                fontSize: 20,
                fontWeight: 700,
                color: "#0f172a",
                textAlign: "center",
              }}
            >
              Delete Subject?
            </h3>

            <p
              style={{
                margin: "0 0 8px",
                fontSize: 14,
                color: "#64748b",
                textAlign: "center",
                lineHeight: 1.6,
              }}
            >
              Are you sure you want to delete{" "}
              <strong style={{ color: "#0f172a" }}>
                "{showDeleteModal.subject?.name}"
              </strong>
              ?
            </p>

            <p
              style={{
                margin: "0 0 28px",
                fontSize: 12,
                color: "#ef4444",
                textAlign: "center",
                fontWeight: 600,
              }}
            >
              This action cannot be undone. All associated units and data will be permanently removed.
            </p>

            {/* Action Buttons */}
            <div style={{ display: "flex", gap: 12 }}>
              <button
                onClick={closeDeleteModal}
                disabled={loading.type === "delete"}
                style={{
                  flex: 1,
                  padding: "12px 20px",
                  borderRadius: 12,
                  border: "2px solid #e2e8f0",
                  background: "white",
                  color: "#475569",
                  fontSize: 14,
                  fontWeight: 600,
                  cursor: loading.type === "delete" ? "not-allowed" : "pointer",
                  opacity: loading.type === "delete" ? 0.6 : 1,
                  transition: "all 0.2s",
                }}
                onMouseEnter={(e) => {
                  if (loading.type !== "delete") e.target.style.background = "#f8fafc";
                }}
                onMouseLeave={(e) => {
                  e.target.style.background = "white";
                }}
              >
                Cancel
              </button>

              <button
                onClick={confirmDelete}
                disabled={loading.type === "delete"}
                style={{
                  flex: 1,
                  padding: "12px 20px",
                  borderRadius: 12,
                  border: "none",
                  background: loading.type === "delete"
                    ? "#fca5a5"
                    : "linear-gradient(135deg, #ef4444, #dc2626)",
                  color: "white",
                  fontSize: 14,
                  fontWeight: 600,
                  cursor: loading.type === "delete" ? "not-allowed" : "pointer",
                  boxShadow: "0 4px 15px rgba(239,68,68,0.3)",
                  transition: "all 0.2s",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 8,
                }}
              >
                {loading.type === "delete" ? (
                  <>
                    <span
                      style={{
                        width: 16,
                        height: 16,
                        border: "2px solid rgba(255,255,255,0.3)",
                        borderTop: "2px solid white",
                        borderRadius: "50%",
                        animation: "spin 0.6s linear infinite",
                      }}
                    />
                    Deleting...
                  </>
                ) : (
                  <>
                    <span style={{ fontSize: 16 }}>🗑️</span>
                    Delete
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header & Search */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 25,
          flexWrap: "wrap",
          gap: 15,
        }}
      >
        <h3 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: "#0f172a" }}>
          All Subjects ({subjects.length})
        </h3>

        {/* Search Bar */}
        <div style={{ position: "relative", width: "300px" }}>
          <span
            style={{
              position: "absolute",
              left: "14px",
              top: "50%",
              transform: "translateY(-50%)",
              color: "#94a3b8",
              fontSize: 14,
            }}
          >
            🔍
          </span>
          <input
            type="text"
            placeholder="Search by name or teacher ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              width: "100%",
              padding: "10px 14px 10px 38px",
              borderRadius: 10,
              border: "2px solid #e2e8f0",
              fontSize: 14,
              outline: "none",
              background: "white",
              transition: "0.3s",
            }}
            onFocus={(e) => (e.target.style.borderColor = "#fb923c")}
            onBlur={(e) => (e.target.style.borderColor = "#e2e8f0")}
          />
        </div>
      </div>

      {/* Subjects Grid */}
      {filteredSubjects.length === 0 ? (
        <div
          style={{
            textAlign: "center",
            padding: "60px 20px",
            background: "white",
            borderRadius: 16,
            border: "1px solid #e2e8f0",
          }}
        >
          <div style={{ fontSize: 40, marginBottom: 12 }}>{search ? "🔍" : "📚"}</div>
          <p style={{ fontSize: 16, fontWeight: 600, color: "#64748b" }}>
            {search ? "No subjects match your search" : "No subjects created yet"}
          </p>
        </div>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))",
            gap: 20,
          }}
        >
          {filteredSubjects.map((subject, i) => {
            const isPublished = subject.published;
            const isDeleting = loading.id === subject._id && loading.type === "delete";
            return (
              <div
                key={subject._id}
                style={{
                  background: isDeleting ? "#fef2f2" : "white",
                  padding: 24,
                  borderRadius: 18,
                  boxShadow: "0 4px 15px rgba(0,0,0,0.06)",
                  border: isDeleting ? "2px solid #fecaca" : "1px solid #e2e8f0",
                  borderLeft: `4px solid ${isDeleting ? "#ef4444" : isPublished ? "#fb923c" : "#94a3b8"}`,
                  transition: "all 0.3s",
                  animation: `fadeInUp 0.4s ease ${i * 0.05}s both`,
                  position: "relative",
                  overflow: "hidden",
                  opacity: isDeleting ? 0.7 : 1,
                }}
                onMouseEnter={(e) => {
                  if (!isDeleting) {
                    e.currentTarget.style.transform = "translateY(-5px)";
                    e.currentTarget.style.boxShadow = "0 12px 30px rgba(0,0,0,0.12)";
                  }
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.boxShadow = "0 4px 15px rgba(0,0,0,0.06)";
                }}
              >
                {/* Decorative Orb */}
                <div
                  style={{
                    position: "absolute",
                    top: -15,
                    right: -15,
                    width: 80,
                    height: 80,
                    borderRadius: "50%",
                    background: isDeleting
                      ? "linear-gradient(135deg, #ef4444, #dc2626)"
                      : "linear-gradient(135deg, #fb923c, #f97316)",
                    opacity: 0.08,
                  }}
                />

                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    marginBottom: 16,
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <div
                      style={{
                        width: 46,
                        height: 46,
                        borderRadius: 12,
                        background: isDeleting
                          ? "linear-gradient(135deg, #ef4444, #dc2626)"
                          : "linear-gradient(135deg, #fb923c, #f97316)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: 20,
                        boxShadow: isDeleting
                          ? "0 4px 12px rgba(239,68,68,0.3)"
                          : "0 4px 12px rgba(251,146,60,0.3)",
                      }}
                    >
                      {isDeleting ? "⏳" : "📖"}
                    </div>
                    <div>
                      <h4
                        style={{
                          margin: 0,
                          fontSize: 16,
                          fontWeight: 700,
                          color: "#0f172a",
                        }}
                      >
                        {subject.name}
                      </h4>
                      <p style={{ margin: "2px 0 0", fontSize: 12, color: "#94a3b8" }}>
                        ID: {subject.teacherId?.slice(-6) || "N/A"}
                      </p>
                    </div>
                  </div>

                  {/* Status Badge */}
                  <span
                    style={{
                      padding: "4px 10px",
                      borderRadius: 20,
                      fontSize: 11,
                      fontWeight: 700,
                      color: "white",
                      background: isPublished
                        ? "linear-gradient(135deg, #10b981, #059669)"
                        : "linear-gradient(135deg, #94a3b8, #64748b)",
                    }}
                  >
                    {isPublished ? "Published" : "Draft"}
                  </span>
                </div>

                <div
                  style={{
                    fontSize: 13,
                    color: "#64748b",
                    fontWeight: 500,
                    marginBottom: 16,
                  }}
                >
                  {subject.units?.length || 0} Units Added
                </div>

                {/* Delete Button */}
                <button
                  onClick={() => handleDeleteClick(subject)}
                  disabled={isDeleting}
                  style={{
                    width: "100%",
                    padding: "10px 16px",
                    borderRadius: 10,
                    border: isDeleting
                      ? "1px solid #fecaca"
                      : "1px solid #fee2e2",
                    background: isDeleting
                      ? "#fef2f2"
                      : "white",
                    color: isDeleting ? "#fca5a5" : "#ef4444",
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: isDeleting ? "not-allowed" : "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 8,
                    transition: "all 0.2s",
                  }}
                  onMouseEnter={(e) => {
                    if (!isDeleting) {
                      e.target.style.background = "#fef2f2";
                      e.target.style.borderColor = "#fca5a5";
                      e.target.style.color = "#dc2626";
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isDeleting) {
                      e.target.style.background = "white";
                      e.target.style.borderColor = "#fee2e2";
                      e.target.style.color = "#ef4444";
                    }
                  }}
                >
                  {isDeleting ? (
                    <>
                      <span
                        style={{
                          width: 14,
                          height: 14,
                          border: "2px solid #fecaca",
                          borderTop: "2px solid #ef4444",
                          borderRadius: "50%",
                          animation: "spin 0.6s linear infinite",
                        }}
                      />
                      Deleting...
                    </>
                  ) : (
                    <>
                      <span style={{ fontSize: 15 }}>🗑️</span>
                      Delete Subject
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Inline keyframes for animations */}
      <style>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}