import { Outlet, Link } from "react-router-dom";

export default function StudentLayout() {
  return (
    <div className="dashboard-container">
      
      {/* Sidebar */}
      <div className="sidebar">
        <h3>Student Panel</h3>

        <Link to="subjects">Subjects</Link>
        <Link to="assignments">Assignments</Link>
        <Link to="mcq">Test</Link>
        <Link to="feedback">Feedback</Link>
        <Link to="notifications">Notifications</Link>
      </div>

      {/* Main Content */}
      <div className="dashboard-content">
        <Outlet />
      </div>
    </div>
  );
}