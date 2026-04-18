import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

import Header from "./components/Header";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";

/* Home Pages */
import Home from "./pages/Home";
import About from "./pages/About";
import Features from "./pages/Features";
import Contact from "./pages/Contact";

/* Authentication Pages */
import RoleSelect from "./pages/RoleSelect";
import TeacherLogin from "./pages/TeacherLogin";
import TeacherSignup from "./pages/TeacherSignup";
import StudentLogin from "./pages/StudentLogin";
import StudentSignup from "./pages/StudentSignup";
import StudentDashboard from "./pages/StudentDashboard";
import StudentSubjects from "./pages/student/Subjects";
import StudentSubjectDetail from "./pages/student/StudentSubjectDetail";
import StudentAssignments from "./pages/student/Assignments";
import StudentMCQ from "./pages/student/MCQTests";
import StudentFeedback from "./pages/student/Feedback";
import StudentNotifications from "./pages/student/Notifications";

import AdminLogin from "./pages/AdminLogin";
// import AdminSignup from "./pages/AdminSignup";
import AdminTeachers from "./pages/admin/AdminTeachers";
import AdminSubjects from "./pages/admin/AdminSubjects";
import AdminMCQ from "./pages/admin/AdminMCQ";
import AdminBatches from "./pages/admin/AdminBatches";
import AdminNotifications from "./pages/admin/AdminNotifications";
import AdminFeedback from "./pages/admin/AdminFeedback";
import AdminStudents from "./pages/admin/AdminStudents";
import AdminMessages from "./pages/admin/AdminMessages";

import ForgotPassword from "./pages/ForgotPassword";
import TeacherDashboard from "./pages/TeacherDashboard";
import Subjects from "./pages/teacher/Subjects";
import SubjectDetail from "./pages/teacher/SubjectDetail";
import Assignments from "./pages/teacher/Assignments";
import MCQTests from "./pages/teacher/MCQTests";
import Feedback from "./pages/teacher/Feedback";
import Notifications from "./pages/teacher/Notifications";

import AdminDashboard from "./pages/AdminDashboard";

function App() {
  return (
    <Router>
      <Header />

      <Routes>
        {/* Home Pages */}
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/features" element={<Features />} />
        <Route path="/contact" element={<Contact />} />

        {/* Role Select */}
        <Route path="/role-select" element={<RoleSelect />} />

        {/* Teacher Auth */}
        <Route path="/teacher-login" element={<TeacherLogin />} />
        <Route path="/teacher-signup" element={<TeacherSignup />} />

        {/* Teacher Dashboard - Protected */}
        <Route path="/teacher-dashboard" element={
          <ProtectedRoute role="teacher">
            <TeacherDashboard />
          </ProtectedRoute>
        }>
          <Route path="subjects" element={<Subjects />} />
          <Route path="assignments" element={<Assignments />} />
          <Route path="mcq" element={<MCQTests />} />
          <Route path="feedback" element={<Feedback />} />
          <Route path="notifications" element={<Notifications />} />
        </Route>

        {/* Subject Detail - Protected */}
        <Route path="/teacher/subject/:index" element={
          <ProtectedRoute role="teacher">
            <SubjectDetail />
          </ProtectedRoute>
        } />

        {/* Student Auth */}
        <Route path="/student-login" element={<StudentLogin />} />
        <Route path="/student-signup" element={<StudentSignup />} />

        {/* Student Dashboard - Protected */}
        <Route path="/student-dashboard" element={
          <ProtectedRoute role="student">
            <StudentDashboard />
          </ProtectedRoute>
        }>
          <Route path="subjects" element={<StudentSubjects />} />
          <Route path="assignments" element={<StudentAssignments />} />
          <Route path="mcq" element={<StudentMCQ />} />
          <Route path="feedback" element={<StudentFeedback />} />
          <Route path="notifications" element={<StudentNotifications />} />
        </Route>

        {/* Student Subject Detail - Protected */}
        <Route path="/student/subject/:id" element={
          <ProtectedRoute role="student">
            <StudentSubjectDetail />
          </ProtectedRoute>
        } />

        {/* Admin Auth */}
        <Route path="/admin-login" element={<AdminLogin />} />
        {/* <Route path="/admin-signup" element={<AdminSignup />} /> */}

        {/* Admin Dashboard - Protected */}
        <Route path="/admin-dashboard" element={
          <ProtectedRoute role="admin">
            <AdminDashboard />
          </ProtectedRoute>
        }>
          <Route path="teachers" element={<AdminTeachers />} />
          <Route path="students" element={<AdminStudents />} />
          <Route path="subjects" element={<AdminSubjects />} />
          <Route path="mcq" element={<AdminMCQ />} />
          <Route path="batches" element={<AdminBatches />} />
          <Route path="notifications" element={<AdminNotifications />} />
          <Route path="feedback" element={<AdminFeedback />} />
          <Route path="messages" element={<AdminMessages />} />
        </Route>

        {/* Common */}
        <Route path="/forgot-password" element={<ForgotPassword />} />

      </Routes>

      <Footer />
    </Router>
  );
}

export default App;
