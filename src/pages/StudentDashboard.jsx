// import { useLocation, Outlet, useNavigate } from "react-router-dom";
// import { useState, useEffect } from "react";
// import "../App.css";
// import API from "../api";
// import DashboardLayout, { WelcomeBanner } from "../components/DashboardLayout";
// import PerformanceChart from "../components/PerformanceChart";

// export default function StudentDashboard() {
//   const location = useLocation();
//   const navigate = useNavigate();
//   const studentName = localStorage.getItem("username") || "Student";
//   const isMain = location.pathname === "/student-dashboard";

//   // 1. YOUR OTHER STATES
//   const [counts, setCounts] = useState({
//     subjects: 0,
//     assignments: 0,
//     mcqTests: 0,
//     feedbacks: 0,
//     notifications: 0,
//   });

//   // 2. THE MISSING PERFORMANCE STATE!
//   const [performance, setPerformance] = useState({ testSeries: [], assignSeries: [] });

//   useEffect(() => {
//     const fetchCounts = async () => {
//       try {
//         const [subjects, assignments, mcq, feedback, notifications] =
//           await Promise.all([
//             fetch(`${API}/subjects`).then((r) => r.json()),
//             fetch(`${API}/assignments`).then((r) => r.json()),
//             fetch(`${API}/mcq`).then((r) => r.json()),
//             fetch(`${API}/feedback?role=student`).then((r) => r.json()),
//             fetch(`${API}/notifications?role=student`).then((r) => r.json()),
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

//   useEffect(() => {
//     const user = JSON.parse(localStorage.getItem("user"));
//     const studentId = user?.id || user?._id;

//     const fetchPerformance = async () => {
//       try {
//         const res = await fetch(`${API}/performance/${studentId}`);
//         const data = await res.json();
//         setPerformance(data);
//       } catch (err) {
//         console.error("Failed to fetch performance", err);
//       }
//     };

//     if (studentId) fetchPerformance();
//   }, []);

//   const handleLogout = () => {
//     localStorage.clear();
//     navigate("/student-login");
//   };

//   const cards = [
//     { title: "Subjects", count: counts.subjects, label: "Available", icon: "📚", link: "subjects" },
//     { title: "Assignments", count: counts.assignments, label: "Posted", icon: "📋", link: "assignments" },
//     { title: "Test", count: counts.mcqTests, label: "Available", icon: "🧠", link: "mcq" },
//     { title: "Feedback", count: counts.feedbacks, label: "Submitted", icon: "💬", link: "feedback" },
//     { title: "Notifications", count: counts.notifications, label: "Unread", icon: "🔔", link: "notifications" },
//   ];

//   const navItems = [
//     { to: "subjects", icon: "📚", label: "Subjects" },
//     { to: "assignments", icon: "📋", label: "Assignments" },
//     { to: "mcq", icon: "🧠", label: "Test" },
//     { to: "feedback", icon: "💬", label: "Feedback" },
//     { to: "notifications", icon: "🔔", label: "Notifications" },
//   ];

//   // 3. THE RETURN STATEMENT (EVERYTHING MUST BE INSIDE HERE)
//   return (
//     <DashboardLayout
//       role="student"
//       userName={studentName}
//       navItems={navItems}
//       onLogout={handleLogout}
//     >
//       {isMain ? (
//         <div style={{ padding: 35 }}>
//           <WelcomeBanner name={studentName} role="student" />
          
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

//           {/* 4. GRAPH PLACED CORRECTLY INSIDE THE RETURN */}
//           <div style={{ marginTop: 30, width: "100%" }}>
//             <PerformanceChart 
//               testSeries={performance.testSeries} 
//               assignSeries={performance.assignSeries} 
//             />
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
import { useState, useEffect } from "react";
import "../App.css";
import API from "../api";
import DashboardLayout, { WelcomeBanner } from "../components/DashboardLayout";
import PerformanceChart from "../components/PerformanceChart";

export default function StudentDashboard() {
  const location = useLocation();
  const navigate = useNavigate();
  const studentName = localStorage.getItem("username") || "Student";
  const isMain = location.pathname === "/student-dashboard";

  // 1. YOUR OTHER STATES
  const [counts, setCounts] = useState({
    subjects: 0,
    assignments: 0,
    mcqTests: 0,
    feedbacks: 0,
    notifications: 0,
  });

  // 2. THE MISSING PERFORMANCE STATE!
  const [performance, setPerformance] = useState({ testSeries: [], assignSeries: [] });

  useEffect(() => {
    const fetchCounts = async () => {
      try {
        const [subjects, assignments, mcq, feedback, notifications] =
          await Promise.all([
            fetch(`${API}/subjects`).then((r) => r.json()),
            fetch(`${API}/assignments`).then((r) => r.json()),
            fetch(`${API}/mcq`).then((r) => r.json()),
            fetch(`${API}/feedback?role=student`).then((r) => r.json()),
            fetch(`${API}/notifications?role=student`).then((r) => r.json()),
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

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user"));
    const studentId = user?.id || user?._id;

    const fetchPerformance = async () => {
      try {
        const res = await fetch(`${API}/performance/${studentId}`);
        const data = await res.json();
        setPerformance(data);
      } catch (err) {
        console.error("Failed to fetch performance", err);
      }
    };

    if (studentId) fetchPerformance();
  }, []);

  const handleLogout = () => {
    localStorage.clear();
    navigate("/student-login");
  };

  const cards = [
    { title: "Subjects", count: counts.subjects, label: "Available", icon: "📚", link: "subjects" },
    { title: "Assignments", count: counts.assignments, label: "Posted", icon: "📋", link: "assignments" },
    { title: "Test", count: counts.mcqTests, label: "Available", icon: "🧠", link: "mcq" },
    { title: "Feedback", count: counts.feedbacks, label: "Submitted", icon: "💬", link: "feedback" },
    { title: "Notifications", count: counts.notifications, label: "Unread", icon: "🔔", link: "notifications" },
  ];

  const navItems = [
    { to: "/student-dashboard", icon: "🏠", label: "Dashboard" },
    { to: "subjects", icon: "📚", label: "Subjects" },
    { to: "assignments", icon: "📋", label: "Assignments" },
    { to: "mcq", icon: "🧠", label: "Test" },
    { to: "feedback", icon: "💬", label: "Feedback" },
    { to: "notifications", icon: "🔔", label: "Notifications" },
  ];

  // 3. THE RETURN STATEMENT (EVERYTHING MUST BE INSIDE HERE)
  return (
    <DashboardLayout
      role="student"
      userName={studentName}
      navItems={navItems}
      onLogout={handleLogout}
    >
      {isMain ? (
        <div style={{ padding: 35 }}>
          <WelcomeBanner name={studentName} role="student" />
          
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

          {/* 4. GRAPH PLACED CORRECTLY INSIDE THE RETURN */}
          <div style={{ marginTop: 30, width: "100%" }}>
            <PerformanceChart 
              testSeries={performance.testSeries} 
              assignSeries={performance.assignSeries} 
            />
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