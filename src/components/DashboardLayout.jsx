import { useState, useEffect, useRef, useCallback } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import Cropper from "react-easy-crop";

// 🌟 COLOR PALETTES
const ROLES = {
  student: {
    label: "Student Portal",
    accent: "#00d2ff", accentDark: "#0095ff",
    accentBg: "linear-gradient(135deg, #00d2ff, #0095ff)",
    accentLight: "rgba(0, 210, 255, 0.12)",
    accentBorder: "rgba(0, 210, 255, 0.25)",
    sidebarBg: "linear-gradient(180deg, #0b0f19 0%, #111b2e 100%)",
    bannerBg: "linear-gradient(135deg, #0f172a 0%, #1e3a5f 50%, #0b0f19 100%)",
    bannerEmoji: "🚀",
    bannerMsg: "Here's what's happening in your academic journey today.",
  },
  teacher: {
    label: "Teacher Portal",
    accent: "#ec4899", accentDark: "#a855f7",
    accentBg: "linear-gradient(135deg, #ec4899, #a855f7)",
    accentLight: "rgba(236, 72, 153, 0.12)",
    accentBorder: "rgba(236, 72, 153, 0.25)",
    sidebarBg: "linear-gradient(180deg, #0f0c29 0%, #302b63 50%, #24243e 100%)",
    bannerBg: "linear-gradient(135deg, #1a0533 0%, #302b63 50%, #0f0c29 100%)",
    bannerEmoji: "✨",
    bannerMsg: "Manage your classroom, assignments, and track student progress.",
  },
  admin: {
    label: "Admin Portal",
    accent: "#fb923c", accentDark: "#f97316",
    accentBg: "linear-gradient(135deg, #fb923c, #f97316)",
    accentLight: "rgba(251, 146, 60, 0.12)",
    accentBorder: "rgba(251, 146, 60, 0.25)",
    sidebarBg: "linear-gradient(180deg, #0a0a0a 0%, #1a1a2e 100%)",
    bannerBg: "linear-gradient(135deg, #1c1917 0%, #292524 50%, #0a0a0a 100%)",
    bannerEmoji: "⚡",
    bannerMsg: "Oversee teachers, students, subjects, and platform activity.",
  },
};

// ===== IndexedDB PERSISTENCE (survives localStorage.clear()) =====
const PROFILE_DB_NAME = "GroupSphereProfileDB";
const PROFILE_STORE_NAME = "profilePics";

const openProfileDB = () =>
  new Promise((resolve, reject) => {
    const req = indexedDB.open(PROFILE_DB_NAME, 1);
    req.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains(PROFILE_STORE_NAME)) {
        db.createObjectStore(PROFILE_STORE_NAME);
      }
    };
    req.onsuccess = (e) => resolve(e.target.result);
    req.onerror = (e) => reject(e.target.error);
  });

const savePicToIndexedDB = async (key, data) => {
  try {
    const db = await openProfileDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(PROFILE_STORE_NAME, "readwrite");
      tx.objectStore(PROFILE_STORE_NAME).put(data, key);
      tx.oncomplete = () => { db.close(); resolve(); };
      tx.onerror = (e) => { db.close(); reject(e.target.error); };
    });
  } catch (err) {
    console.warn("IndexedDB save failed, fallback to localStorage:", err);
    localStorage.setItem(key, data);
  }
};

const loadPicFromIndexedDB = async (key) => {
  try {
    const db = await openProfileDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(PROFILE_STORE_NAME, "readonly");
      const req = tx.objectStore(PROFILE_STORE_NAME).get(key);
      req.onsuccess = () => { db.close(); resolve(req.result || ""); };
      req.onerror = (e) => { db.close(); reject(e.target.error); };
    });
  } catch (err) {
    console.warn("IndexedDB load failed, fallback to localStorage:", err);
    return localStorage.getItem(key) || "";
  }
};

const removePicFromIndexedDB = async (key) => {
  try {
    const db = await openProfileDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(PROFILE_STORE_NAME, "readwrite");
      tx.objectStore(PROFILE_STORE_NAME).delete(key);
      tx.oncomplete = () => { db.close(); resolve(); };
      tx.onerror = (e) => { db.close(); reject(e.target.error); };
    });
  } catch (err) {
    console.warn("IndexedDB remove failed:", err);
  }
  localStorage.removeItem(key);
};

// Helper: create cropped image from canvas
const createImage = (url) =>
  new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = url;
  });

const getCroppedImg = async (imageSrc, pixelCrop) => {
  const image = await createImage(imageSrc);
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");

  const maxSize = 400;
  canvas.width = maxSize;
  canvas.height = maxSize;

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, maxSize, maxSize);

  const scaleX = image.naturalWidth / image.width;
  const scaleY = image.naturalHeight / image.height;

  const srcX = pixelCrop.x * scaleX;
  const srcY = pixelCrop.y * scaleY;
  const srcW = pixelCrop.width * scaleX;
  const srcH = pixelCrop.height * scaleY;

  ctx.drawImage(image, srcX, srcY, srcW, srcH, 0, 0, maxSize, maxSize);

  return new Promise((resolve) => {
    canvas.toBlob((blob) => {
      const reader = new FileReader();
      reader.readAsDataURL(blob);
      reader.onloadend = () => resolve(reader.result);
    }, "image/jpeg", 0.85);
  });
};

export default function DashboardLayout({ role, userName, navItems, onLogout, children }) {
  const [open, setOpen] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const c = ROLES[role];
  const isMain = location.pathname === `/${role}-dashboard`;
  const expanded = open || mobileOpen;
  const pageTitle = isMain
    ? "Dashboard"
    : location.pathname.split("/").pop().replace(/-/g, " ").replace(/\b\w/g, (l) => l.toUpperCase());

  const [mobile, setMobile] = useState(window.innerWidth < 768);
  const [smallMobile, setSmallMobile] = useState(window.innerWidth < 480);

  useEffect(() => {
    const fn = () => { setMobile(window.innerWidth < 768); setSmallMobile(window.innerWidth < 480); };
    window.addEventListener("resize", fn);
    return () => window.removeEventListener("resize", fn);
  }, []);

  useEffect(() => { setMobileOpen(false); }, [location.pathname]);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) navigate(`/${role}-login`, { replace: true });
  }, [navigate, role]);

  // ===== ROLE-SPECIFIC STORAGE KEY =====
  const picStorageKey = `profilePic_${role}`;

  // Profile states
  const [profileName, setProfileName] = useState(userName);
  const [profilePic, setProfilePic] = useState(""); // loaded async from IndexedDB
  const [picLoaded, setPicLoaded] = useState(false); // tracks if IndexedDB load is done
  const [tempPic, setTempPic] = useState("");
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState({ show: false, msg: "", type: "" });
  const fileRef = useRef(null);

  // Crop states
  const [cropModalOpen, setCropModalOpen] = useState(false);
  const [imageSrc, setImageSrc] = useState(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
  const [cropping, setCropping] = useState(false);

  useEffect(() => { setProfileName(userName); }, [userName]);

  // ===== LOAD PROFILE PIC FROM IndexedDB ON MOUNT =====
  // This also migrates old localStorage data to IndexedDB
  useEffect(() => {
    let cancelled = false;
    const loadPic = async () => {
      try {
        // Check if there's old data in localStorage that hasn't been migrated
        const legacyPic = localStorage.getItem("profilePic");
        if (legacyPic) {
          const dbPic = await loadPicFromIndexedDB(picStorageKey);
          if (!dbPic) {
            // Migrate: save to IndexedDB
            await savePicToIndexedDB(picStorageKey, legacyPic);
          }
          if (!cancelled) {
            setProfilePic(dbPic || legacyPic);
            setPicLoaded(true);
          }
        } else {
          // No legacy data, load directly from IndexedDB
          const pic = await loadPicFromIndexedDB(picStorageKey);
          if (!cancelled) {
            setProfilePic(pic);
            setPicLoaded(true);
          }
        }
      } catch (err) {
        console.warn("Failed to load profile pic:", err);
        if (!cancelled) setPicLoaded(true);
      }
    };
    loadPic();
    return () => { cancelled = true; };
  }, [picStorageKey]);

  useEffect(() => {
    if (toast.show) {
      const t = setTimeout(() => setToast({ show: false, msg: "", type: "" }), 2500);
      return () => clearTimeout(t);
    }
  }, [toast.show]);

  // Open crop modal when file selected
  const handlePicUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setToast({ show: true, msg: "Image must be under 5MB", type: "error" });
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      setImageSrc(ev.target.result);
      setCrop({ x: 0, y: 0 });
      setZoom(1);
      setCropModalOpen(true);
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const onCropComplete = useCallback((_, croppedPixels) => {
    setCroppedAreaPixels(croppedPixels);
  }, []);

  const applyCrop = async () => {
    if (!croppedAreaPixels) return;
    setCropping(true);
    try {
      const cropped = await getCroppedImg(imageSrc, croppedAreaPixels);
      setTempPic(cropped);
      setCropModalOpen(false);
    } catch (err) {
      console.log("Crop error:", err);
      setToast({ show: true, msg: "Failed to crop image", type: "error" });
    }
    setCropping(false);
  };

  // ===== SAVE PROFILE — persists to IndexedDB + localStorage =====
  const saveProfile = () => {
    if (!profileName.trim()) {
      setToast({ show: true, msg: "Name cannot be empty", type: "error" });
      return;
    }
    setSaving(true);
    setTimeout(() => {
      localStorage.setItem("user", JSON.stringify({ ...JSON.parse(localStorage.getItem("user") || "{}"), name: profileName.trim() }));

      const finalPic = tempPic || profilePic;
      if (finalPic) {
        // ✅ Save to IndexedDB (survives localStorage.clear())
        savePicToIndexedDB(picStorageKey, finalPic);
        // Also keep in localStorage for backward compat / fast reads
        localStorage.setItem("profilePic", finalPic);
      }

      setProfilePic(finalPic);
      setTempPic("");
      setProfileOpen(false);
      setSaving(false);
      setToast({ show: true, msg: "Profile updated!", type: "success" });
    }, 500);
  };

  // ===== REMOVE PIC — clears from both storages =====
  const removePic = () => {
    setTempPic("");
    // ✅ Remove from IndexedDB
    removePicFromIndexedDB(picStorageKey);
    localStorage.removeItem("profilePic");
    setProfilePic("");
  };

  const avatarSrc = tempPic || profilePic;
  const displayInitial = profileName?.charAt(0).toUpperCase() || "?";

  const sidebar = {
    width: mobile ? (mobileOpen ? 260 : 0) : open ? 260 : 72,
    background: c.sidebarBg,
    display: "flex", flexDirection: "column",
    boxShadow: "4px 0 25px rgba(0,0,0,0.5)",
    position: mobile ? "fixed" : "sticky",
    top: 0, left: 0, height: "100vh",
    zIndex: mobile ? 50 : 10,
    overflow: "hidden",
    transition: "width 0.3s cubic-bezier(0.4,0,0.2,1)",
    borderRight: `1px solid ${c.accentBorder}`,
  };

  const avatarStyle = (size, fs) => ({
    width: size, height: size, borderRadius: "50%",
    background: avatarSrc ? "transparent" : c.accentBg,
    display: "flex", alignItems: "center", justifyContent: "center",
    fontSize: fs, fontWeight: 700, color: "white", flexShrink: 0,
    boxShadow: `0 0 15px ${c.accent}50`,
    overflow: "hidden",
  });

  const iconBtn = {
    background: "#f1f5f9", border: "none",
    width: smallMobile ? 32 : 36, height: smallMobile ? 32 : 36,
    borderRadius: 8, cursor: "pointer", fontSize: smallMobile ? 16 : 18,
    display: "flex", alignItems: "center", justifyContent: "center",
    color: "#0f172a", transition: "0.2s", flexShrink: 0,
  };

  const pill = {
    background: `linear-gradient(135deg, ${c.accentLight}, rgba(255,255,255,0.8))`,
    border: `1px solid ${c.accentBorder}`,
    borderRadius: 25,
    padding: smallMobile ? "5px 10px" : "7px 16px",
    display: mobile ? "none" : "flex",
    alignItems: "center", gap: 8,
    boxShadow: `0 2px 10px ${c.accent}15`,
    cursor: "pointer", transition: "0.2s",
  };

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#f8fafc" }}>

      {/* ===== TOAST ===== */}
      {toast.show && (
        <div style={{
          position: "fixed", top: 20, right: 20, zIndex: 99999,
          padding: "12px 20px", borderRadius: 10, fontSize: 13, fontWeight: 600, color: "white",
          background: toast.type === "success" ? "linear-gradient(135deg, #10b981, #059669)" : "linear-gradient(135deg, #ef4444, #dc2626)",
          boxShadow: "0 6px 20px rgba(0,0,0,0.25)", animation: "fadeInUp 0.3s ease",
        }}>
          {toast.type === "success" ? "✅" : "❌"} {toast.msg}
        </div>
      )}

      {/* ===== CROP MODAL ===== */}
      {cropModalOpen && (
        <div style={{
          position: "fixed", inset: 0, zIndex: 99999,
          background: "rgba(0,0,0,0.8)", backdropFilter: "blur(8px)",
          display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
          padding: 20, animation: "fadeIn 0.2s ease",
        }}>
          <div style={{
            width: "100%", maxWidth: 480, marginBottom: 16,
            display: "flex", justifyContent: "space-between", alignItems: "center",
          }}>
            <h3 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: "white" }}>
              ✂️ Crop Profile Photo
            </h3>
            <button onClick={() => setCropModalOpen(false)} style={{
              background: "rgba(255,255,255,0.15)", border: "none", width: 36, height: 36,
              borderRadius: 8, cursor: "pointer", fontSize: 18, color: "white",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>✕</button>
          </div>

          <div style={{
            width: "100%", maxWidth: 480, height: smallMobile ? 300 : 380,
            background: "#1a1a2e", borderRadius: 16, overflow: "hidden",
            position: "relative",
          }}>
            <Cropper
              image={imageSrc}
              crop={crop}
              zoom={zoom}
              aspect={1}
              onCropChange={setCrop}
              onZoomChange={setZoom}
              onCropComplete={onCropComplete}
              style={{ containerStyle: { borderRadius: 16 } }}
            />
          </div>

          <div style={{
            width: "100%", maxWidth: 480, marginTop: 16,
            display: "flex", alignItems: "center", gap: 12,
          }}>
            <span style={{ fontSize: 14, color: "#94a3b8" }}>🔍</span>
            <input
              type="range"
              min={1}
              max={3}
              step={0.05}
              value={zoom}
              onChange={(e) => setZoom(Number(e.target.value))}
              style={{
                flex: 1, height: 6, borderRadius: 3,
                background: "rgba(255,255,255,0.2)", outline: "none",
                WebkitAppearance: "none", cursor: "pointer",
              }}
            />
            <span style={{ fontSize: 12, color: "#94a3b8", minWidth: 36, textAlign: "right" }}>
              {zoom.toFixed(1)}x
            </span>
          </div>

          <div style={{
            width: "100%", maxWidth: 480, marginTop: 20,
            display: "flex", gap: 12,
          }}>
            <button onClick={() => setCropModalOpen(false)} style={{
              flex: 1, padding: "13px 16px", borderRadius: 12,
              border: "2px solid rgba(255,255,255,0.2)", background: "rgba(255,255,255,0.1)",
              color: "white", fontSize: 14, fontWeight: 600, cursor: "pointer",
            }}>
              Cancel
            </button>
            <button onClick={applyCrop} disabled={cropping} style={{
              flex: 1, padding: "13px 16px", borderRadius: 12,
              border: "none", background: c.accentBg,
              color: "white", fontSize: 14, fontWeight: 700, cursor: cropping ? "not-allowed" : "pointer",
              boxShadow: `0 4px 15px ${c.accent}40`,
              display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
              opacity: cropping ? 0.7 : 1,
            }}>
              {cropping ? (
                <><span style={{ width: 14, height: 14, border: "2px solid rgba(255,255,255,0.3)", borderTop: "2px solid white", borderRadius: "50%", animation: "spin 0.6s linear infinite" }} /> Processing...</>
              ) : "✂️ Crop & Preview"}
            </button>
          </div>
        </div>
      )}

      {/* ===== PROFILE EDIT MODAL ===== */}
      {profileOpen && (
        <div onClick={() => setProfileOpen(false)} style={{
          position: "fixed", inset: 0, zIndex: 9998,
          background: "rgba(0,0,0,0.5)", backdropFilter: "blur(4px)",
          display: "flex", alignItems: "center", justifyContent: "center",
          animation: "fadeIn 0.2s ease",
        }}>
          <div onClick={(e) => e.stopPropagation()} style={{
            background: "white", borderRadius: 20,
            padding: smallMobile ? "24px 18px" : "32px",
            width: "90%", maxWidth: 420,
            boxShadow: "0 25px 60px rgba(0,0,0,0.3)",
            animation: "fadeInUp 0.3s ease",
            maxHeight: "90vh", overflowY: "auto",
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
              <h3 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: "#0f172a" }}>Edit Profile</h3>
              <button onClick={() => { setProfileOpen(false); setTempPic(""); }} style={{
                background: "#f1f5f9", border: "none", width: 32, height: 32,
                borderRadius: 8, cursor: "pointer", fontSize: 16, color: "#64748b",
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>✕</button>
            </div>

            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginBottom: 24 }}>
              <div style={{ position: "relative" }}>
                <div style={{
                  width: smallMobile ? 90 : 110, height: smallMobile ? 90 : 110,
                  borderRadius: "50%", overflow: "hidden",
                  border: `3px solid ${c.accent}`,
                  boxShadow: `0 8px 25px ${c.accent}30`,
                  background: c.accentBg,
                  display: "flex", alignItems: "center", justifyContent: "center",
                }}>
                  {avatarSrc ? (
                    <img src={avatarSrc} alt="Preview" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
                  ) : (
                    <span style={{ fontSize: smallMobile ? 30 : 38, fontWeight: 800, color: "white" }}>
                      {displayInitial}
                    </span>
                  )}
                </div>

                <button
                  onClick={() => fileRef.current.click()}
                  style={{
                    position: "absolute", bottom: 2, right: 2,
                    width: 32, height: 32, borderRadius: "50%",
                    background: c.accentBg, border: "2px solid white",
                    color: "white", fontSize: 14,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    cursor: "pointer", boxShadow: "0 2px 8px rgba(0,0,0,0.2)",
                    transition: "0.2s",
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.transform = "scale(1.1)"}
                  onMouseLeave={(e) => e.currentTarget.style.transform = "scale(1)"}
                >
                  📷
                </button>
              </div>

              <input ref={fileRef} type="file" accept="image/*" onChange={handlePicUpload} style={{ display: "none" }} />

              <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
                <button onClick={() => fileRef.current.click()} style={{
                  padding: "7px 16px", borderRadius: 8, border: `1px solid ${c.accentBorder}`,
                  background: "white", color: c.accentDark, fontSize: 12, fontWeight: 600,
                  cursor: "pointer", transition: "0.2s",
                }}
                  onMouseEnter={(e) => e.currentTarget.style.background = c.accentLight}
                  onMouseLeave={(e) => e.currentTarget.style.background = "white"}
                >
                  ✂️ Upload & Crop
                </button>
                {(tempPic || profilePic) && (
                  <button onClick={removePic} style={{
                    padding: "7px 16px", borderRadius: 8, border: "1px solid #fecaca",
                    background: "white", color: "#ef4444", fontSize: 12, fontWeight: 600,
                    cursor: "pointer", transition: "0.2s",
                  }}
                    onMouseEnter={(e) => e.currentTarget.style.background = "#fef2f2"}
                    onMouseLeave={(e) => e.currentTarget.style.background = "white"}
                  >
                    🗑️ Remove
                  </button>
                )}
              </div>
              <p style={{ fontSize: 11, color: "#94a3b8", marginTop: 6 }}>Max 5MB · JPG, PNG · Square crop</p>
            </div>

            <div style={{ marginBottom: 20 }}>
              <label style={{
                display: "block", fontSize: 12, fontWeight: 700, color: "#475569",
                marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.5px",
              }}>
                Display Name
              </label>
              <input
                type="text"
                value={profileName}
                onChange={(e) => setProfileName(e.target.value)}
                style={{
                  width: "100%", padding: "12px 14px", borderRadius: 10,
                  border: "2px solid #e2e8f0", fontSize: 14, outline: "none",
                  transition: "0.2s", background: "#f8fafc", color: "#0f172a", fontWeight: 500,
                }}
                onFocus={(e) => { e.target.style.borderColor = c.accent; e.target.style.background = "white"; }}
                onBlur={(e) => { e.target.style.borderColor = "#e2e8f0"; e.target.style.background = "#f8fafc"; }}
                placeholder="Enter your name"
              />
            </div>

            <div style={{
              display: "inline-flex", alignItems: "center", gap: 6,
              padding: "6px 14px", borderRadius: 20,
              background: c.accentLight, border: `1px solid ${c.accentBorder}`,
              marginBottom: 24,
            }}>
              <span style={{ fontSize: 13 }}>{role === "admin" ? "⚡" : role === "teacher" ? "✨" : "🚀"}</span>
              <span style={{ fontSize: 12, fontWeight: 700, color: c.accentDark, textTransform: "capitalize" }}>{role}</span>
            </div>

            <div style={{ display: "flex", gap: 10 }}>
              <button onClick={() => { setProfileOpen(false); setTempPic(""); }} style={{
                flex: 1, padding: "12px 16px", borderRadius: 10,
                border: "2px solid #e2e8f0", background: "white",
                color: "#475569", fontSize: 14, fontWeight: 600, cursor: "pointer",
              }}>
                Cancel
              </button>
              <button onClick={saveProfile} disabled={saving} style={{
                flex: 1, padding: "12px 16px", borderRadius: 10,
                border: "none", background: c.accentBg,
                color: "white", fontSize: 14, fontWeight: 700,
                cursor: saving ? "not-allowed" : "pointer",
                boxShadow: `0 4px 15px ${c.accent}40`,
                display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                opacity: saving ? 0.7 : 1,
              }}>
                {saving ? (
                  <><span style={{ width: 14, height: 14, border: "2px solid rgba(255,255,255,0.3)", borderTop: "2px solid white", borderRadius: "50%", animation: "spin 0.6s linear infinite" }} /> Saving...</>
                ) : "💾 Save Changes"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile overlay */}
      {mobile && mobileOpen && (
        <div onClick={() => setMobileOpen(false)} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", zIndex: 40, backdropFilter: "blur(6px)" }} />
      )}

      {/* ===== SIDEBAR ===== */}
      <div style={sidebar}>
        <div style={{ padding: expanded ? (mobile ? "20px 16px 14px" : "24px 20px 18px") : (smallMobile ? "18px 0 14px" : "24px 0 18px"), borderBottom: `1px solid ${c.accentBorder}`, whiteSpace: "nowrap", overflow: "hidden" }}>
          {expanded ? (
            <>
              <div style={{ color: c.accent, fontSize: mobile ? 18 : 20, fontWeight: 800, letterSpacing: 0.5, textShadow: `0 0 10px ${c.accent}50` }}>Group Sphere</div>
              <div style={{ color: "#94a3b8", fontSize: 11, marginTop: 3 }}>{c.label}</div>
            </>
          ) : (
            <div style={{ color: c.accent, fontSize: smallMobile ? 18 : 22, fontWeight: 800, textAlign: "center", textShadow: `0 0 10px ${c.accent}50` }}>G</div>
          )}
        </div>

        <div style={expanded ? { padding: mobile ? "12px 16px" : "16px 20px", borderBottom: `1px solid ${c.accentBorder}`, display: "flex", alignItems: "center", gap: mobile ? 10 : 12 } : { display: "none" }}>
          <div style={avatarStyle(mobile ? 36 : 40, mobile ? 14 : 16)}>
            {avatarSrc ? (
              <img src={avatarSrc} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "50%" }} />
            ) : profileName.charAt(0).toUpperCase()}
          </div>
          <div style={{ overflow: "hidden" }}>
            <div style={{ color: "white", fontWeight: 600, fontSize: mobile ? 13 : 14, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{profileName}</div>
            <div style={{ color: "#94a3b8", fontSize: 11, textTransform: "capitalize" }}>{role}</div>
          </div>
        </div>

        <nav style={{ flex: 1, padding: mobile ? "10px 8px" : "14px 10px", overflowY: "auto" }}>
          {navItems.map((item, i) => {
            const cleanPath = location.pathname.replace(/\/$/, "");
            const cleanTo = item.to.replace(/\/$/, "");
            const isActive = cleanPath === cleanTo || cleanPath.endsWith("/" + cleanTo);

            return (
              <Link key={item.to} to={item.to} style={{
                display: "flex",
                alignItems: "center",
                gap: expanded ? (mobile ? 10 : 12) : 0,
                padding: expanded ? (mobile ? "11px 12px" : "12px 14px") : "12px 0",
                borderRadius: 10,
                marginBottom: 4,
                textDecoration: "none",
                background: isActive ? c.accentBg : "transparent",
                color: isActive ? "white" : "#94a3b8",
                fontWeight: isActive ? 700 : 500,
                fontSize: mobile ? 13 : 14,
                transition: "all 0.2s",
                borderLeft: isActive ? `3px solid ${c.accent}` : "3px solid transparent",
                justifyContent: expanded ? "flex-start" : "center",
                animation: `fadeInUp 0.3s ease ${i * 0.05}s both`,
                whiteSpace: "nowrap",
                overflow: "hidden",
                boxShadow: isActive ? `0 4px 15px ${c.accent}40` : "none",
              }}>
                <span style={{ fontSize: mobile ? 15 : 16, flexShrink: 0, width: 24, textAlign: "center" }}>{item.icon}</span>
                {expanded && <span>{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        {!expanded && (
          <div style={{ padding: "10px 0", display: "flex", justifyContent: "center" }}>
            <div style={avatarStyle(smallMobile ? 30 : 36, smallMobile ? 12 : 14)}>
              {avatarSrc ? (
                <img src={avatarSrc} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "50%" }} />
              ) : profileName.charAt(0).toUpperCase()}
            </div>
          </div>
        )}

        <div style={{ padding: expanded ? (mobile ? "8px 8px 16px" : "10px 10px 20px") : "10px 8px 20px" }}>
          <button onClick={onLogout} style={{
            width: "100%", padding: expanded ? (mobile ? 10 : 11) : "11px 0",
            background: "linear-gradient(135deg, #ef4444, #dc2626)", color: "white", border: "none",
            borderRadius: 10, cursor: "pointer", fontWeight: 700, fontSize: mobile ? 12 : 13,
            display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
            transition: "all 0.3s", boxShadow: "0 4px 12px rgba(239,68,68,0.4)",
            whiteSpace: "nowrap", overflow: "hidden",
          }}>
            {!expanded ? "🚪" : <>🚪 Logout</>}
          </button>
        </div>
      </div>

      {/* ===== MAIN CONTENT ===== */}
      <div style={{ flex: 1, minHeight: "100vh", minWidth: 0 }}>
        <div style={{
          background: "rgba(255,255,255,0.8)", backdropFilter: "blur(12px)",
          padding: mobile ? (smallMobile ? "12px 14px" : "14px 20px") : "16px 30px",
          display: "flex", justifyContent: "space-between", alignItems: "center",
          borderBottom: "1px solid #e2e8f0", position: "sticky", top: 0, zIndex: 5,
          flexWrap: "nowrap", gap: mobile ? 10 : 14, overflow: "hidden",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: mobile ? 8 : 14, minWidth: 0, flex: 1, overflow: "hidden" }}>
            <button onClick={() => mobile ? setMobileOpen(!mobileOpen) : setOpen(!open)} style={iconBtn} title="Toggle Sidebar">
              {mobile ? "☰" : open ? "◁" : "▷"}
            </button>
            {!isMain && <button onClick={() => navigate(-1)} style={iconBtn} title="Go Back">←</button>}
            <div style={{ minWidth: 0, overflow: "hidden" }}>
              <h2 style={{ fontSize: smallMobile ? 16 : mobile ? 18 : 20, fontWeight: 700, color: "#0f172a", margin: 0, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{pageTitle}</h2>
              {!smallMobile && <p style={{ fontSize: 12, color: "#94a3b8", margin: "2px 0 0", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                {new Date().toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
              </p>}
            </div>
          </div>

          <div
            style={pill}
            onClick={() => setProfileOpen(true)}
            onMouseEnter={(e) => { e.currentTarget.style.transform = "scale(1.05)"; e.currentTarget.style.boxShadow = `0 4px 15px ${c.accent}30`; }}
            onMouseLeave={(e) => { e.currentTarget.style.transform = "scale(1)"; e.currentTarget.style.boxShadow = `0 2px 10px ${c.accent}15`; }}
          >
            <div style={avatarStyle(28, 11)}>
              {avatarSrc ? (
                <img src={avatarSrc} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "50%" }} />
              ) : profileName.charAt(0).toUpperCase()}
            </div>
            <span style={{ color: c.accentDark, fontWeight: 600, fontSize: 13, whiteSpace: "nowrap" }}>{profileName}</span>
            <span style={{ fontSize: 10, color: "#94a3b8" }}>▼</span>
          </div>
        </div>

        <div style={{ padding: mobile ? (smallMobile ? "14px 10px" : "16px 14px") : undefined }}>
          {children}
        </div>
      </div>

      <style>{`
        @keyframes fadeInUp { from { opacity: 0; transform: translateY(18px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        input[type="range"]::-webkit-slider-thumb {
          -webkit-appearance: none; width: 20px; height: 20px;
          border-radius: 50%; background: white; cursor: pointer;
          box-shadow: 0 2px 8px rgba(0,0,0,0.3);
        }
        input[type="range"]::-moz-range-thumb {
          width: 20px; height: 20px; border-radius: 50%;
          background: white; cursor: pointer; border: none;
          box-shadow: 0 2px 8px rgba(0,0,0,0.3);
        }
      `}</style>
    </div>
  );
}

// ===== STAT CARD =====
export function StatCard({ card, index }) {
  const [mobile, setMobile] = useState(window.innerWidth < 768);
  const [smallMobile, setSmallMobile] = useState(window.innerWidth < 480);
  useEffect(() => {
    const fn = () => { setMobile(window.innerWidth < 768); setSmallMobile(window.innerWidth < 480); };
    window.addEventListener("resize", fn);
    return () => window.removeEventListener("resize", fn);
  }, []);

  return (
    <Link to={card.link} style={{ textDecoration: "none" }}>
      <div style={{
        background: "white", borderRadius: smallMobile ? 14 : 18,
        padding: smallMobile ? "16px 14px" : mobile ? "18px 16px" : 24,
        boxShadow: "0 4px 20px rgba(0,0,0,0.05)", border: "1px solid #f1f5f9",
        transition: "all 0.4s cubic-bezier(0.4,0,0.2,1)", cursor: "pointer",
        position: "relative", overflow: "hidden",
        animation: `fadeInUp 0.5s ease ${index * 0.1}s both`,
      }}
        onMouseEnter={(e) => { e.currentTarget.style.transform = "translateY(-8px) scale(1.02)"; e.currentTarget.style.boxShadow = `0 15px 35px ${card.color}25`; e.currentTarget.style.border = `1px solid ${card.color}`; }}
        onMouseLeave={(e) => { e.currentTarget.style.transform = "translateY(0) scale(1)"; e.currentTarget.style.boxShadow = "0 4px 20px rgba(0,0,0,0.05)"; e.currentTarget.style.border = "1px solid #f1f5f9"; }}
      >
        <div style={{ position: "absolute", top: -20, right: -20, width: smallMobile ? 60 : 90, height: smallMobile ? 60 : 90, borderRadius: "50%", background: card.bg, opacity: 0.1, filter: "blur(10px)" }} />
        <div style={{ width: smallMobile ? 38 : mobile ? 42 : 48, height: smallMobile ? 38 : mobile ? 42 : 48, borderRadius: smallMobile ? 10 : 14, background: card.bg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: smallMobile ? 18 : mobile ? 20 : 22, marginBottom: smallMobile ? 10 : 16, boxShadow: `0 8px 20px ${card.color}40` }}>{card.icon}</div>
        <div style={{ fontSize: smallMobile ? 24 : mobile ? 28 : 32, fontWeight: 800, color: "#0f172a", marginBottom: 2 }}>{card.count}</div>
        <div style={{ fontSize: smallMobile ? 12 : 14, fontWeight: 700, color: "#475569", marginBottom: 1 }}>{card.title}</div>
        <div style={{ fontSize: smallMobile ? 11 : 12, color: "#94a3b8" }}>{card.label}</div>
        <div style={{ marginTop: smallMobile ? 10 : 16, fontSize: smallMobile ? 11 : 13, color: card.color, fontWeight: 700, display: "flex", alignItems: "center", gap: 4 }}>View →</div>
      </div>
    </Link>
  );
}

// ===== WELCOME BANNER (loads from IndexedDB) =====
export function WelcomeBanner({ name, role }) {
  const c = ROLES[role];
  const [mobile, setMobile] = useState(window.innerWidth < 768);
  const [smallMobile, setSmallMobile] = useState(window.innerWidth < 480);
  const [profilePic, setProfilePic] = useState("");
  const picStorageKey = `profilePic_${role}`;

  useEffect(() => {
    const fn = () => { setMobile(window.innerWidth < 768); setSmallMobile(window.innerWidth < 480); };
    window.addEventListener("resize", fn);
    return () => window.removeEventListener("resize", fn);
  }, []);

  // ✅ Load profile pic from IndexedDB (survives logout)
  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        // Try IndexedDB first
        let pic = await loadPicFromIndexedDB(picStorageKey);
        // Fallback to legacy localStorage
        if (!pic) pic = localStorage.getItem("profilePic") || "";
        if (!cancelled) setProfilePic(pic);
      } catch {
        if (!cancelled) setProfilePic(localStorage.getItem("profilePic") || "");
      }
    };
    load();
    return () => { cancelled = true; };
  }, [picStorageKey]);

  const userName = JSON.parse(localStorage.getItem("user") || "{}")?.name || name;

  return (
    <div style={{
      background: c.bannerBg, borderRadius: mobile ? 14 : 20,
      padding: mobile ? (smallMobile ? "22px 18px" : "26px 22px") : "35px 40px",
      marginBottom: mobile ? 20 : 30,
      display: "flex", justifyContent: mobile ? "flex-start" : "space-between",
      alignItems: mobile ? "flex-start" : "center",
      flexDirection: mobile ? "column" : "row", gap: mobile ? 14 : 0,
      boxShadow: "0 10px 30px rgba(0,0,0,0.3)", animation: "fadeInUp 0.6s ease both",
      position: "relative", overflow: "hidden", border: `1px solid ${c.accentBorder}`,
    }}>
      <div style={{ position: "absolute", top: "-50%", left: "-20%", width: mobile ? "250px" : "400px", height: mobile ? "250px" : "400px", borderRadius: "50%", background: c.accent, opacity: 0.05, filter: "blur(80px)" }} />
      <div style={{ position: "relative", display: "flex", alignItems: mobile ? "flex-start" : "center", gap: mobile ? 12 : 16 }}>
        <div style={{
          width: mobile ? 48 : 60, height: mobile ? 48 : 60, borderRadius: "50%",
          overflow: "hidden", border: `2px solid ${c.accentBorder}`,
          boxShadow: `0 0 20px ${c.accent}40`, flexShrink: 0,
          background: profilePic ? "transparent" : c.accentBg,
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          {profilePic ? (
            <img src={profilePic} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          ) : (
            <span style={{ fontSize: mobile ? 18 : 22, fontWeight: 800, color: "white" }}>{userName.charAt(0).toUpperCase()}</span>
          )}
        </div>
        <div>
          <p style={{ color: "#94a3b8", fontSize: smallMobile ? 12 : 14, marginBottom: smallMobile ? 4 : 6 }}>Welcome back 👋</p>
          <h2 style={{ color: "white", fontSize: smallMobile ? 22 : mobile ? 24 : 28, fontWeight: 800, marginBottom: smallMobile ? 4 : 8 }}>{userName}!</h2>
          <p style={{ color: "#64748b", fontSize: smallMobile ? 12 : 14, lineHeight: 1.6, maxWidth: mobile ? "100%" : 450 }}>{c.bannerMsg}</p>
        </div>
      </div>
      <div style={{ fontSize: smallMobile ? 50 : mobile ? 60 : 80, opacity: 0.15, position: "relative", filter: "drop-shadow(0 0 10px rgba(255,255,255,0.2))", lineHeight: 1, alignSelf: mobile ? "flex-end" : "center" }}>{c.bannerEmoji}</div>
    </div>
  );
}

// ===== QUICK ACTIONS =====
export function QuickActions({ cards }) {
  const [mobile, setMobile] = useState(window.innerWidth < 768);
  const [smallMobile, setSmallMobile] = useState(window.innerWidth < 480);
  useEffect(() => {
    const fn = () => { setMobile(window.innerWidth < 768); setSmallMobile(window.innerWidth < 480); };
    window.addEventListener("resize", fn);
    return () => window.removeEventListener("resize", fn);
  }, []);

  return (
    <div style={{ background: "white", borderRadius: mobile ? 14 : 18, padding: mobile ? (smallMobile ? "18px 14px" : "22px 18px") : 28, boxShadow: "0 4px 20px rgba(0,0,0,0.05)", border: "1px solid #f1f5f9", animation: "fadeInUp 0.5s ease 0.5s both" }}>
      <h3 style={{ color: "#0f172a", fontWeight: 700, marginBottom: mobile ? 14 : 20, fontSize: smallMobile ? 14 : 16 }}>Quick Actions</h3>
      <div style={{ display: "flex", gap: smallMobile ? 8 : 12, flexWrap: "wrap" }}>
        {cards.map((card, i) => (
          <Link key={i} to={card.link} style={{ textDecoration: "none" }}>
            <div style={{
              display: "flex", alignItems: "center", gap: smallMobile ? 6 : 8,
              padding: smallMobile ? "8px 14px" : (mobile ? "9px 16px" : "10px 20px"),
              background: "#f8fafc", borderRadius: mobile ? 10 : 12, border: "1px solid #e2e8f0",
              cursor: "pointer", transition: "all 0.3s cubic-bezier(0.4,0,0.2,1)",
              fontSize: smallMobile ? 12 : 13, color: "#475569", fontWeight: 600, whiteSpace: "nowrap",
            }}
              onMouseEnter={(e) => { e.currentTarget.style.background = card.bg; e.currentTarget.style.color = "white"; e.currentTarget.style.border = "1px solid transparent"; e.currentTarget.style.transform = "translateY(-3px) scale(1.05)"; e.currentTarget.style.boxShadow = `0 8px 20px ${card.color}40`; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = "#f8fafc"; e.currentTarget.style.color = "#475569"; e.currentTarget.style.border = "1px solid #e2e8f0"; e.currentTarget.style.transform = "translateY(0) scale(1)"; e.currentTarget.style.boxShadow = "none"; }}
            >
              {card.icon} {card.title}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}