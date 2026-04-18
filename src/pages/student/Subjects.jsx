import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import API from "../../api";

export default function StudentSubjects() {
  const [subjects, setSubjects] = useState([]);
  const navigate = useNavigate();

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

  return (
    <div>
      <h2>Subjects</h2>
      <div className="card-container">
        {subjects.length === 0 ? (
          <p>No subjects available.</p>
        ) : (
          subjects.map((subject) => (
            <div className="dashboard-card" key={subject._id}>
              <h4>{subject.name}</h4>
              <p style={{ color: "#666", fontSize: "13px" }}>
                {subject.units?.length || 0} unit{subject.units?.length !== 1 ? "s" : ""}
              </p>
              <button
                className="btn"
                onClick={() => navigate(`/student/subject/${subject._id}`)}
              >
                View
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}