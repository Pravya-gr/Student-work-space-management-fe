// import { useLocation, Outlet, useNavigate } from "react-router-dom";
// import { useState, useEffect, useContext } from "react";
// import { AppContext } from "../context/AppContext";
// import "../App.css";
// import API from "../api";
// import DashboardLayout, { WelcomeBanner } from "../components/DashboardLayout";

// export default function TeacherDashboard() {
//   const location = useLocation();
//   const navigate = useNavigate();
//   const { teacherName } = useContext(AppContext);
//   const name = teacherName || localStorage.getItem("username") || "Teacher";
//   const isMain = location.pathname === "/teacher-dashboard";

//   const [counts, setCounts] = useState({
//     subjects: 0,
//     assignments: 0,
//     mcqTests: 0,
//     feedbacks: 0,
//     notifications: 0,
//   });

//   useEffect(() => {
//     const fetchCounts = async () => {
//       try {
//         const [subjects, assignments, mcq, feedback, notifications] =
//           await Promise.all([
//             fetch(`${API}/subjects`).then((r) => r.json()),
//             fetch(`${API}/assignments`).then((r) => r.json()),
//             fetch(`${API}/mcq`).then((r) => r.json()),
//             fetch(`${API}/feedback`).then((r) => r.json()),
//             fetch(`${API}/notifications`).then((r) => r.json()),
//           ]);
//         setCounts({
//           subjects: subjects.length,
//           assignments: assignments.length,
//           mcqTests: mcq.length,
//           feedbacks: feedback.length,
//           notifications: notifications.length,
//         });
//       } catch (err) {
//         console.log("Error fetching counts:", err);
//       }
//     };
//     fetchCounts();
//   }, [location.pathname]);

//   const handleLogout = () => {
//     localStorage.clear();
//     navigate("/teacher-login");
//   };

//   const cards = [
//     { title: "Subjects", count: counts.subjects, label: "Created", icon: "📚", link: "subjects" },
//     { title: "Assignments", count: counts.assignments, label: "Posted", icon: "📋", link: "assignments" },
//     { title: "Test", count: counts.mcqTests, label: "Created", icon: "🧠", link: "mcq" },
//     { title: "Feedback", count: counts.feedbacks, label: "Received", icon: "💬", link: "feedback" },
//     { title: "Notifications", count: counts.notifications, label: "Sent", icon: "🔔", link: "notifications" },
//   ];

//   const navItems = [
//     { to: "subjects", icon: "📚", label: "Subjects" },
//     { to: "assignments", icon: "📋", label: "Assignments" },
//     { to: "mcq", icon: "🧠", label: "Test" },
//     { to: "feedback", icon: "💬", label: "Feedback" },
//     { to: "notifications", icon: "🔔", label: "Notifications" },
//   ];

//   return (
//     <DashboardLayout
//       role="teacher"
//       userName={name}
//       navItems={navItems}
//       onLogout={handleLogout}
//     >
//       {isMain ? (
//         <div style={{ padding: 35 }}>
//           <WelcomeBanner name={name} role="teacher" />
//           <div className="card-container">
//             {cards.map((card, i) => (
//               <div className="dashboard-card" key={i}>
//                 <h4>{card.icon} {card.title}</h4>
//                 <p style={{ color: "#666", fontSize: "13px" }}>
//                   {card.count} {card.label}
//                 </p>
//                 <div style={{ marginTop: 8 }}>
//                   <button
//                     className="btn"
//                     onClick={() => navigate(card.link)}
//                   >
//                     Go to {card.title}
//                   </button>
//                 </div>
//               </div>
//             ))}
//           </div>
//         </div>
//       ) : (
//         <div style={{ padding: 35 }}>
//           <Outlet />
//         </div>
//       )}
//     </DashboardLayout>
//   );
// }

import { useLocation, Outlet, useNavigate } from "react-router-dom";
import { useState, useEffect, useContext } from "react";
import { AppContext } from "../context/AppContext";
import "../App.css";
import API from "../api";
import DashboardLayout, { WelcomeBanner } from "../components/DashboardLayout";

export default function TeacherDashboard() {
  const location = useLocation();
  const navigate = useNavigate();
  const { teacherName } = useContext(AppContext);
  const name = teacherName || localStorage.getItem("username") || "Teacher";
  const isMain = location.pathname === "/teacher-dashboard";

  const [counts, setCounts] = useState({
    subjects: 0,
    assignments: 0,
    mcqTests: 0,
    feedbacks: 0,
    notifications: 0,
  });

  useEffect(() => {
    const fetchCounts = async () => {
      try {
        const [subjects, assignments, mcq, feedback, notifications] =
          await Promise.all([
            fetch(`${API}/subjects`).then((r) => r.json()),
            fetch(`${API}/assignments`).then((r) => r.json()),
            fetch(`${API}/mcq`).then((r) => r.json()),
            fetch(`${API}/feedback`).then((r) => r.json()),
            fetch(`${API}/notifications`).then((r) => r.json()),
          ]);
        setCounts({
          subjects: subjects.length,
          assignments: assignments.length,
          mcqTests: mcq.length,
          feedbacks: feedback.length,
          notifications: notifications.length,
        });
      } catch (err) {
        console.log("Error fetching counts:", err);
      }
    };
    fetchCounts();
  }, [location.pathname]);

  const handleLogout = () => {
    localStorage.clear();
    navigate("/teacher-login");
  };

  const cards = [
    { title: "Subjects", count: counts.subjects, label: "Created", icon: "📚", link: "subjects" },
    { title: "Assignments", count: counts.assignments, label: "Posted", icon: "📋", link: "assignments" },
    { title: "Test", count: counts.mcqTests, label: "Created", icon: "🧠", link: "mcq" },
    { title: "Feedback", count: counts.feedbacks, label: "Received", icon: "💬", link: "feedback" },
    { title: "Notifications", count: counts.notifications, label: "Sent", icon: "🔔", link: "notifications" },
  ];

  const navItems = [
    { to: "/teacher-dashboard", icon: "🏠", label: "Dashboard" },
    { to: "subjects", icon: "📚", label: "Subjects" },
    { to: "assignments", icon: "📋", label: "Assignments" },
    { to: "mcq", icon: "🧠", label: "Test" },
    { to: "feedback", icon: "💬", label: "Feedback" },
    { to: "notifications", icon: "🔔", label: "Notifications" },
  ];

  return (
    <DashboardLayout
      role="teacher"
      userName={name}
      navItems={navItems}
      onLogout={handleLogout}
    >
      {isMain ? (
        <div style={{ padding: 35 }}>
          <WelcomeBanner name={name} role="teacher" />
          <div className="card-container">
            {cards.map((card, i) => (
              <div className="dashboard-card" key={i}>
                <h4>{card.icon} {card.title}</h4>
                <p style={{ color: "#666", fontSize: "13px" }}>
                  {card.count} {card.label}
                </p>
                <div style={{ marginTop: 8 }}>
                  <button
                    className="btn"
                    onClick={() => navigate(card.link)}
                  >
                    Go to {card.title}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div style={{ padding: 35 }}>
          <Outlet />
        </div>
      )}
    </DashboardLayout>
  );
}