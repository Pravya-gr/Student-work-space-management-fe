import { useLocation, Outlet, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import "../App.css";
import API from "../api";
import DashboardLayout, { WelcomeBanner } from "../components/DashboardLayout";

export function StatCard({ card, index }) {
  const navigate = useNavigate();
  return (
    <div
      onClick={() => navigate(card.link)}
      style={{
        background: "white",
        padding: 24,
        borderRadius: 18,
        boxShadow: "0 4px 15px rgba(0,0,0,0.06)",
        border: "1px solid #e2e8f0",
        borderLeft: "4px solid #fb923c",
        transition: "all 0.3s",
        animation: `fadeInUp 0.4s ease ${index * 0.05}s both`,
        position: "relative",
        overflow: "hidden",
        cursor: "pointer",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = "translateY(-5px)";
        e.currentTarget.style.boxShadow = "0 12px 30px rgba(0,0,0,0.12)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = "translateY(0)";
        e.currentTarget.style.boxShadow = "0 4px 15px rgba(0,0,0,0.06)";
      }}
    >
      {/* Decorative orb */}
      <div style={{
        position: "absolute", top: -15, right: -15,
        width: 80, height: 80, borderRadius: "50%",
        background: "linear-gradient(135deg, #fb923c, #f97316)",
        opacity: 0.08,
      }} />

      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <div style={{
          width: 46, height: 46, borderRadius: 12,
          background: "linear-gradient(135deg, #fb923c, #f97316)",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 20,
          boxShadow: "0 4px 12px rgba(251,146,60,0.3)",
        }}>
          {card.icon}
        </div>
        <div>
          <h4 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: "#0f172a" }}>
            {card.title}
          </h4>
          <p style={{ margin: "2px 0 0", fontSize: 13, color: "#94a3b8" }}>
            {card.count} Total
          </p>
        </div>
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const location = useLocation();
  const navigate = useNavigate();
  const admin = JSON.parse(localStorage.getItem("admin") || "{}");
  const adminName = admin?.name || "Admin";
  const isMain = location.pathname === "/admin-dashboard";

  const [counts, setCounts] = useState({
    teachers: 0,
    students: 0,
    subjects: 0,
    mcqTests: 0,
    feedbacks: 0,
    notifications: 0,
    batches: 0,
  });

  useEffect(() => {
    const fetchCounts = async () => {
      try {
        const [subjects, mcq, feedback, notifications, users] = await Promise.all([
          fetch(`${API}/subjects`).then((r) => r.json()),
          fetch(`${API}/mcq`).then((r) => r.json()),
          fetch(`${API}/feedback`).then((r) => r.json()),
          fetch(`${API}/notifications`).then((r) => r.json()),
          fetch(`${API}/auth/users`).then((r) => r.json()),
        ]);
        setCounts({
          teachers: users.filter((u) => u.role === "teacher").length,
          students: users.filter((u) => u.role === "student").length,
          subjects: subjects.length,
          mcqTests: mcq.length,
          feedbacks: feedback.length,
          notifications: notifications.length,
          batches: 0,
        });
      } catch (err) {
        console.log("Error fetching counts:", err);
      }
    };
    fetchCounts();
  }, []);

  const handleLogout = () => {
    localStorage.clear();
    navigate("/admin-login");
  };

  const cards = [
    { title: "Teachers",      count: counts.teachers,      icon: "👨‍🏫", link: "teachers" },
    { title: "Students",      count: counts.students,      icon: "🎓",  link: "students" },
    { title: "Subjects",      count: counts.subjects,      icon: "📚",  link: "subjects" },
    { title: "Test",          count: counts.mcqTests,      icon: "🧠",  link: "mcq" },
    { title: "Batches",       count: counts.batches,       icon: "📁",  link: "batches" },
    { title: "Feedback",      count: counts.feedbacks,     icon: "💬",  link: "feedback" },
    { title: "Notifications", count: counts.notifications, icon: "🔔",  link: "notifications" },
  ];

  const navItems = [
    { to: "/admin-dashboard", icon: "🏠", label: "Dashboard" },
    { to: "teachers",         icon: "👨‍🏫", label: "Teachers" },
    { to: "students",         icon: "🎓",  label: "Students" },
    { to: "subjects",         icon: "📚",  label: "Subjects" },
    { to: "mcq",              icon: "🧠",  label: "MCQ Tests" },
    { to: "batches",          icon: "📁",  label: "Batches" },
    { to: "notifications",    icon: "🔔",  label: "Notifications" },
    { to: "feedback",         icon: "💬",  label: "Feedback" },
  ];

  return (
    <DashboardLayout role="admin" userName={adminName} navItems={navItems} onLogout={handleLogout}>
      {isMain ? (
        <div style={{ padding: 35 }}>
          <WelcomeBanner name={adminName} role="admin" />

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
              gap: 20,
              marginBottom: 28,
            }}
          >
            {cards.map((card, i) => (
              <StatCard key={i} card={card} index={i} />
            ))}
          </div>
        </div>
      ) : (
        <div style={{ padding: 35 }}>
          <Outlet />
        </div>
      )}

      <style>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </DashboardLayout>
  );
}