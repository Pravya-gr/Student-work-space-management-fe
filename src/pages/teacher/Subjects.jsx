import { useState, useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { AppContext } from "../../context/AppContext";
import API from "../../api";

const s = {
  input: {
    width: "100%", padding: "12px 14px", borderRadius: 10,
    border: "2px solid #e2e8f0", fontSize: 14, outline: "none",
    transition: "0.3s", background: "#f8fafc", color: "#1e293b"
  },
  btnPrimary: {
    padding: "10px 20px", background: "linear-gradient(135deg, #10b981, #059669)",
    color: "white", border: "none", borderRadius: 10, cursor: "pointer",
    fontWeight: 600, fontSize: 14, boxShadow: "0 4px 12px rgba(16,185,129,0.3)", transition: "0.3s"
  },
};

export default function Subjects() {
  const { subjects, setSubjects } = useContext(AppContext);
  const [newSubject, setNewSubject] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchSubjects = async () => {
      try {
        const res = await fetch(`${API}/subjects`);
        const data = await res.json();
        setSubjects(data);
      } catch (err) { console.log("Error fetching subjects:", err); }
    };
    fetchSubjects();
  }, []);

  const addSubject = async () => {
    if (newSubject.trim() !== "") {
      try {
        setLoading(true);
        const user = JSON.parse(localStorage.getItem("user"));
        const res = await fetch(`${API}/subjects`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: newSubject, units: [], published: false, teacherId: user?.id }),
        });
        const data = await res.json();
        setSubjects([...subjects, data]);
        setNewSubject("");
      } catch (err) { alert("Error adding subject"); }
      finally { setLoading(false); }
    }
  };

  const deleteSubject = async (id) => {
    if (!window.confirm("Are you sure you want to delete this subject? All units will be lost.")) return;
    try {
      await fetch(`${API}/subjects/${id}`, { method: "DELETE" });
      setSubjects(subjects.filter((s) => s._id !== id));
    } catch (err) { alert("Error deleting subject"); }
  };

  return (
    <div>
      {/* Add Section */}
      <div style={{ background: "white", padding: 24, borderRadius: 16, boxShadow: "0 4px 15px rgba(0,0,0,0.06)", border: "1px solid #e2e8f0", marginBottom: 30, animation: "fadeInUp 0.4s ease both" }}>
        <h3 style={{ fontSize: 16, fontWeight: 700, color: "#0f172a", marginBottom: 16 }}>Create New Subject</h3>
        <div style={{ display: "flex", gap: 12 }}>
          <input
            style={{ ...s.input, flex: 1 }}
            placeholder="Enter subject name (e.g., Data Structures)"
            value={newSubject}
            onChange={(e) => setNewSubject(e.target.value)}
            onFocus={(e) => { e.target.style.borderColor = "#10b981"; e.target.style.background = "white"; }}
            onBlur={(e) => { e.target.style.borderColor = "#e2e8f0"; e.target.style.background = "#f8fafc"; }}
            onKeyDown={(e) => e.key === "Enter" && addSubject()}
          />
          <button style={s.btnPrimary} onClick={addSubject} disabled={loading}>
            {loading ? "..." : "+ Add Subject"}
          </button>
        </div>
      </div>

      {/* Subjects Grid */}
      {subjects.length === 0 ? (
        <p>No subjects available.</p>
      ) : (
        <div className="card-container">
          {subjects.map((subject) => (
            <div className="dashboard-card" key={subject._id}>
              <h4>{subject.name}</h4>
              <p style={{ color: "#666", fontSize: "13px" }}>
                {subject.units?.length || 0} unit{subject.units?.length !== 1 ? "s" : ""}
              </p>
              <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
                <button
                  className="btn"
                  onClick={() => navigate(`/teacher/subject/${subject._id}`)}
                >
                  Manage Units
                </button>
                <button
                  className="btn"
                  style={{ background: "#fee2e2", color: "#dc2626", border: "1px solid #fecaca" }}
                  onClick={() => deleteSubject(subject._id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}


// import { useState, useEffect, useContext } from "react";
// import { useNavigate } from "react-router-dom";
// import { AppContext } from "../../context/AppContext";
// import API from "../../api";

// export default function Subjects() {
//   const { subjects, setSubjects } = useContext(AppContext);
//   const [newSubject, setNewSubject] = useState("");
//   const [loading, setLoading] = useState(false);
//   const [search, setSearch] = useState("");
//   const navigate = useNavigate();

//   useEffect(() => {
//     const fetchSubjects = async () => {
//       try {
//         const res = await fetch(`${API}/subjects`);
//         const data = await res.json();
//         setSubjects(data);
//       } catch (err) { console.log("Error fetching subjects:", err); }
//     };
//     fetchSubjects();
//   }, []);

//   const addSubject = async () => {
//     if (newSubject.trim() !== "") {
//       try {
//         setLoading(true);
//         const user = JSON.parse(localStorage.getItem("user"));
//         const res = await fetch(`${API}/subjects`, {
//           method: "POST",
//           headers: { "Content-Type": "application/json" },
//           body: JSON.stringify({ name: newSubject, units: [], published: false, teacherId: user?.id }),
//         });
//         const data = await res.json();
//         setSubjects([...subjects, data]);
//         setNewSubject("");
//       } catch (err) { alert("Error adding subject"); }
//       finally { setLoading(false); }
//     }
//   };

//   const deleteSubject = async (id) => {
//     if (!window.confirm("Are you sure you want to delete this subject? All units will be lost.")) return;
//     try {
//       await fetch(`${API}/subjects/${id}`, { method: "DELETE" });
//       setSubjects(subjects.filter((s) => s._id !== id));
//     } catch (err) { alert("Error deleting subject"); }
//   };

//   // Filter subjects based on search
//   const filteredSubjects = subjects.filter(s => 
//     s.name?.toLowerCase().includes(search.toLowerCase())
//   );

//   return (
//     <div style={{ padding: "35px" }}>
      
//       {/* Create & Search Section */}
//       <div style={{ background: "white", padding: 30, borderRadius: 20, boxShadow: "0 4px 20px rgba(0,0,0,0.06)", border: "1px solid #e2e8f0", marginBottom: 30, animation: "fadeInUp 0.4s ease both" }}>
//         <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16, flexWrap: "wrap", gap: 15 }}>
//           <h3 style={{ fontSize: 18, fontWeight: 700, color: "#0f172a", margin: 0 }}>Create New Subject</h3>
          
//           {/* Search Bar */}
//           <div style={{ position: "relative", width: "280px" }}>
//             <span style={{ position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)", color: "#94a3b8", fontSize: 14 }}>🔍</span>
//             <input
//               style={{ width: "100%", padding: "10px 14px 10px 38px", borderRadius: 10, border: "2px solid #e2e8f0", fontSize: 14, outline: "none", background: "#f8fafc", color: "#1e293b", transition: "0.3s" }}
//               placeholder="Search subjects..."
//               value={search}
//               onChange={(e) => setSearch(e.target.value)}
//               onFocus={(e) => { e.target.style.borderColor = "#3b82f6"; e.target.style.background = "white"; }}
//               onBlur={(e) => { e.target.style.borderColor = "#e2e8f0"; e.target.style.background = "#f8fafc"; }}
//             />
//           </div>
//         </div>
        
//         <div style={{ display: "flex", gap: 12 }}>
//           <input
//             style={{ flex: 1, padding: "12px 16px", borderRadius: 12, border: "2px solid #e2e8f0", fontSize: 14, outline: "none", background: "#f8fafc", color: "#1e293b", transition: "0.3s" }}
//             placeholder="Enter subject name (e.g., Data Structures)"
//             value={newSubject}
//             onChange={(e) => setNewSubject(e.target.value)}
//             onFocus={(e) => { e.target.style.borderColor = "#3b82f6"; e.target.style.background = "white"; }}
//             onBlur={(e) => { e.target.style.borderColor = "#e2e8f0"; e.target.style.background = "#f8fafc"; }}
//             onKeyDown={(e) => e.key === "Enter" && addSubject()}
//           />
//           <button 
//             style={{ padding: "12px 24px", background: loading ? "#94a3b8" : "linear-gradient(135deg, #3b82f6, #2563eb)", color: "white", border: "none", borderRadius: 12, cursor: "pointer", fontWeight: 700, fontSize: 14, boxShadow: loading ? "none" : "0 4px 12px rgba(59,130,246,0.3)", transition: "0.3s", whiteSpace: "nowrap" }} 
//             onClick={addSubject} 
//             disabled={loading}
//             onMouseEnter={(e) => { if(!loading) { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "0 6px 16px rgba(59,130,246,0.4)"; }}}
//             onMouseLeave={(e) => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "0 4px 12px rgba(59,130,246,0.3)"; }}
//           >
//             {loading ? "..." : "+ Add Subject"}
//           </button>
//         </div>
//       </div>

//       {/* Subjects Grid */}
//       {filteredSubjects.length === 0 ? (
//         <div style={{ textAlign: "center", padding: "60px 20px", background: "white", borderRadius: 20, border: "1px solid #e2e8f0" }}>
//           <div style={{ fontSize: 50, marginBottom: 15 }}>{search ? "🔍" : "📚"}</div>
//           <p style={{ fontSize: 16, fontWeight: 600, color: "#64748b" }}>{search ? "No subjects match your search" : "No subjects created yet"}</p>
//           {!search && <p style={{ fontSize: 14, color: "#94a3b8", marginTop: 4 }}>Add your first subject using the form above.</p>}
//         </div>
//       ) : (
//         <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 20 }}>
//           {filteredSubjects.map((subject, i) => (
//             <div
//               key={subject._id}
//               style={{
//                 background: "white", padding: 28, borderRadius: 18,
//                 boxShadow: "0 4px 15px rgba(0,0,0,0.05)", border: "1px solid #e2e8f0",
//                 transition: "all 0.3s", animation: `fadeInUp 0.4s ease ${i * 0.05}s both`,
//                 position: "relative", overflow: "hidden"
//               }}
//               onMouseEnter={(e) => { e.currentTarget.style.transform = "translateY(-5px)"; e.currentTarget.style.borderColor = "#93c5fd"; e.currentTarget.style.boxShadow = "0 12px 30px rgba(0,0,0,0.1)"; }}
//               onMouseLeave={(e) => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.borderColor = "#e2e8f0"; e.currentTarget.style.boxShadow = "0 4px 15px rgba(0,0,0,0.05)"; }}
//             >
//               <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 20 }}>
//                 <div style={{ width: 50, height: 50, borderRadius: 14, background: "linear-gradient(135deg, #3b82f6, #2563eb)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, color: "white", boxShadow: "0 4px 12px rgba(59,130,246,0.3)" }}>📖</div>
//                 <div>
//                   <h4 style={{ margin: 0, fontSize: 17, fontWeight: 700, color: "#0f172a" }}>{subject.name}</h4>
//                   <p style={{ margin: "4px 0 0", fontSize: 13, color: "#94a3b8" }}>{subject.units?.length || 0} Units Added</p>
//                 </div>
//               </div>

//               {/* Status Pill */}
//               <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
//                 <span style={{ padding: "5px 12px", borderRadius: 20, fontSize: 11, fontWeight: 700, color: "white", background: subject.published ? "linear-gradient(135deg, #10b981, #059669)" : "linear-gradient(135deg, #94a3b8, #64748b)" }}>
//                   {subject.published ? "Published" : "Draft"}
//                 </span>
//               </div>

//               <div style={{ display: "flex", gap: 10, marginTop: 20, borderTop: "1px solid #f1f5f9", paddingTop: 18 }}>
//                 <button 
//                   style={{ flex: 1, padding: "10px 14px", background: "#eff6ff", color: "#2563eb", border: "1px solid #bfdbfe", borderRadius: 10, cursor: "pointer", fontWeight: 600, fontSize: 13, transition: "0.2s" }} 
//                   onClick={() => navigate(`/teacher/subject/${subject._id}`)}
//                   onMouseEnter={(e) => { e.currentTarget.style.background = "#dbeafe"; e.currentTarget.style.borderColor = "#93c5fd"; }}
//                   onMouseLeave={(e) => { e.currentTarget.style.background = "#eff6ff"; e.currentTarget.style.borderColor = "#bfdbfe"; }}
//                 >
//                   Manage Units
//                 </button>
//                 <button 
//                   style={{ padding: "10px 14px", background: "#fef2f2", color: "#dc2626", border: "1px solid #fecaca", borderRadius: 10, cursor: "pointer", fontWeight: 600, fontSize: 13, transition: "0.2s" }} 
//                   onClick={() => deleteSubject(subject._id)}
//                   onMouseEnter={(e) => { e.currentTarget.style.background = "#fee2e2"; e.currentTarget.style.borderColor = "#fca5a5"; }}
//                   onMouseLeave={(e) => { e.currentTarget.style.background = "#fef2f2"; e.currentTarget.style.borderColor = "#fecaca"; }}
//                 >
//                   🗑️ Delete
//                 </button>
//               </div>
//             </div>
//           ))}
//         </div>
//       )}
//     </div>
//   );
// }