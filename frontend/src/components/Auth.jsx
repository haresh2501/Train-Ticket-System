import { useState } from "react";
import { apiRequest } from "../api";

export default function Auth({ onLoginSuccess, setMsg, setErr }) {
  const [isSignup, setIsSignup] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMsg("");
    setErr("");
    try {
      if (isSignup) {
        const res = await apiRequest("/auth/signup", "POST", {
          full_name: fullName,
          email,
          password,
        });
        if (res.access_token) {
          onLoginSuccess(res.access_token, res.user_id, "profile");
          setMsg("Account created! Complete your profile to unlock Teen/Senior discounts.");
        } else {
          setMsg("Signup successful! Please log in now.");
          setIsSignup(false);
        }
      } else {
        const res = await apiRequest("/auth/login", "POST", { email, password });
        onLoginSuccess(res.access_token, res.user.id, "search");
        setMsg("Welcome back to MyRail!");
      }
    } catch (error) {
      setErr(error.message);
    }
  };

  return (
    <div style={cardStyle}>
      <h1 style={{ margin: 0, textAlign: "center", color: "#1e293b" }}>🚆 MyRail Malaysia</h1>
      <p style={{ textAlign: "center", color: "#64748b", marginBottom: 20 }}>
        Unified KTM Komuter, ETS & ERL Ticketing
      </p>
      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {isSignup && (
          <input
            style={inputStyle}
            type="text"
            placeholder="Full Name (as per MyKad/Passport)"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
          />
        )}
        <input
          style={inputStyle}
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          style={inputStyle}
          type="password"
          placeholder="Password (min 6 chars)"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <button style={primaryBtn} type="submit">
          {isSignup ? "Create Account" : "Log In"}
        </button>
      </form>
      <p style={{ marginTop: 12, textAlign: "center" }}>
        <button style={linkBtn} onClick={() => setIsSignup(!isSignup)}>
          {isSignup ? "Already have an account? Log In" : "New passenger? Sign Up"}
        </button>
      </p>
    </div>
  );
}

const cardStyle = {
  background: "#fff",
  border: "1px solid #e2e8f0",
  borderRadius: 10,
  padding: 24,
  maxWidth: 420,
  margin: "40px auto",
  boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
};
const inputStyle = { padding: "10px 12px", borderRadius: 6, border: "1px solid #cbd5e1", fontSize: 14 };
const primaryBtn = { background: "#2563eb", color: "#fff", border: "none", padding: "10px 16px", borderRadius: 6, cursor: "pointer", fontWeight: "bold" };
const linkBtn = { background: "none", border: "none", color: "#2563eb", cursor: "pointer", textDecoration: "underline" };
