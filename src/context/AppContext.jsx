
import { createContext, useState } from "react";

export const AppContext = createContext();

export function AppProvider({ children }) {

  const [teacherName, setTeacherName] = useState(
    localStorage.getItem("teacherName") || ""
  );
  const [subjects, setSubjects] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [mcqTests, setMcqTests] = useState([]);
  const [notifications, setNotifications] = useState([]);

  const updateTeacherName = (name) => {
    localStorage.setItem("teacherName", name);
    setTeacherName(name);
  };

  return (
    <AppContext.Provider
      value={{
        teacherName,
        setTeacherName: updateTeacherName,
        subjects, setSubjects,
        assignments, setAssignments,
        mcqTests, setMcqTests,
        notifications, setNotifications,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}