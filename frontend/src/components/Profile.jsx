import { useState, useEffect } from "react";
import { apiRequest } from "../api";

export default function Profile({ profile, onProfileSaved, setMsg, setErr }) {
  const [fullName, setFullName] = useState("");
  const [icPassport, setIcPassport] = useState("");
  const [email, setEmail] = useState(localStorage.getItem("userEmail") || "");
  const [phone, setPhone] = useState("");
  const [dob, setDob] = useState("");

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name || "");
      setIcPassport(profile.ic_passport || "");
      setEmail(profile.email || localStorage.getItem("userEmail") || "");
      setPhone(profile.phone_number || "");
      setDob(profile.date_of_birth || "");
    } else {
      setFullName("");
      setIcPassport("");
      setPhone("");
      setDob("");
    }
  }, [profile]);

  const handleSave = async (e) => {
    e.preventDefault();
    setMsg("");
    setErr("");
    try {
      const method = profile ? "PUT" : "POST";
      const endpoint = profile ? "/passengers/me" : "/passengers/";
      await apiRequest(endpoint, method, {
        full_name: fullName,
        ic_passport: icPassport,
        email: email,
        phone: phone,
        date_of_birth: dob,
      });
      await onProfileSaved();
      setMsg("Profile saved! Concession category updated automatically.");
    } catch (error) {
      setErr(error.message);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete your passenger profile?")) return;
    setMsg("");
    setErr("");
    try {
      await apiRequest("/passengers/me", "DELETE");
      await onProfileSaved();
      setMsg("Passenger profile deleted.");
    } catch (error) {
      setErr(error.message);
    }
  };

  const isDiscounted = profile && (profile.category === "TEEN" || profile.category === "SENIOR CITIZEN");

  return (
    <div style={cardStyle}>
      <h2>Passenger Profile &amp; Concession Status</h2>
      {profile && (
        <div style={{ padding: 12, background: "#f1f5f9", borderRadius: 6, marginBottom: 16 }}>
          Current Tier: <strong>{profile.category}</strong>{" "}
          {isDiscounted ? "(50% Half-Price Discount Active!)" : "(Standard Adult Fare)"}
        </div>
      )}
      <form onSubmit={handleSave} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <input
          style={inputStyle}
          placeholder="Full Name (as per MyKad/Passport)"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          required
        />
        <input
          style={inputStyle}
          placeholder="IC / Passport Number"
          value={icPassport}
          onChange={(e) => setIcPassport(e.target.value)}
          required
        />
        <input
          style={inputStyle}
          type="email"
          placeholder="Email Address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          style={inputStyle}
          placeholder="Phone Number"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />
        <label style={{ fontSize: 13, color: "#475569" }}>
          Date of Birth (Auto-detects Teen &lt;18 or Senior 60+):
        </label>
        <input
          style={inputStyle}
          type="date"
          value={dob}
          onChange={(e) => setDob(e.target.value)}
          required
        />
        <div style={{ display: "flex", gap: 10 }}>
          <button style={primaryBtn} type="submit">
            {profile ? "Update Profile" : "Save Profile"}
          </button>
          {profile && (
            <button style={deleteBtn} type="button" onClick={handleDelete}>
              Delete Profile
            </button>
          )}
        </div>
      </form>
    </div>
  );
}

const cardStyle = {
  background: "#fff",
  border: "1px solid #e2e8f0",
  borderRadius: 10,
  padding: 20,
  boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
};
const inputStyle = { padding: "10px 12px", borderRadius: 6, border: "1px solid #cbd5e1", fontSize: 14 };
const primaryBtn = { background: "#2563eb", color: "#fff", border: "none", padding: "10px 16px", borderRadius: 6, cursor: "pointer", fontWeight: "bold", flex: 1 };
const deleteBtn = { background: "#dc2626", color: "#fff", border: "none", padding: "10px 16px", borderRadius: 6, cursor: "pointer", fontWeight: "bold" };
