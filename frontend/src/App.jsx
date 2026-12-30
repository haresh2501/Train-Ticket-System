import { useState, useEffect } from "react";
import { apiRequest } from "./api";
import Auth from "./components/Auth";
import Navbar from "./components/Navbar";
import Dashboard from "./components/Dashboard";
import SearchSchedules from "./components/SearchSchedules";
import MyTickets from "./components/MyTickets";
import Profile from "./components/Profile";

export default function App() {
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [userId, setUserId] = useState(localStorage.getItem("userId") || "");
  const [tab, setTab] = useState("dashboard"); // <-- Opens Dashboard FIRST every time!
  const [profile, setProfile] = useState(null);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  useEffect(() => {
    if (token) {
      loadProfile();
    }
  }, [token]);

  const loadProfile = async () => {
    try {
      const data = await apiRequest("/passengers/me");
      setProfile(data);
    } catch {
      setProfile(null);
    }
  };

  const handleLoginSuccess = (newToken, newUserId, nextTab) => {
    localStorage.setItem("token", newToken);
    localStorage.setItem("userId", newUserId);
    setToken(newToken);
    setUserId(newUserId);
    setTab(nextTab === "search" ? "dashboard" : nextTab);
  };

  const handleLogout = () => {
    localStorage.clear();
    setToken("");
    setUserId("");
    setProfile(null);
    setTab("dashboard");
    setMsg("Logged out successfully.");
  };

  return (
    <div style={{ maxWidth: 850, margin: "24px auto", fontFamily: "system-ui, sans-serif", padding: "0 16px" }}>
      <Navbar token={token} tab={tab} setTab={setTab} profile={profile} onLogout={handleLogout} />

      {err && <div style={{ background: "#fee2e2", color: "#b91c1c", padding: 12, borderRadius: 6, marginBottom: 14 }}>{err}</div>}
      {msg && <div style={{ background: "#dcfce7", color: "#15803d", padding: 12, borderRadius: 6, marginBottom: 14 }}>{msg}</div>}

      {tab === "dashboard" && (
        <Dashboard token={token} userId={userId} profile={profile} setTab={setTab} />
      )}

      {tab === "auth" && (
        <Auth onLoginSuccess={handleLoginSuccess} setMsg={setMsg} setErr={setErr} />
      )}

      {tab === "search" && (
        <SearchSchedules
          userId={userId}
          profile={profile}
          onBookingSuccess={() => setTab("tickets")}
          setTab={setTab}
          setMsg={setMsg}
          setErr={setErr}
        />
      )}

      {tab === "tickets" && (
        token ? (
          <MyTickets userId={userId} setMsg={setMsg} setErr={setErr} />
        ) : (
          <Auth onLoginSuccess={handleLoginSuccess} setMsg={setMsg} setErr={setErr} />
        )
      )}

      {tab === "profile" && (
        token ? (
          <Profile profile={profile} onProfileSaved={loadProfile} setMsg={setMsg} setErr={setErr} />
        ) : (
          <Auth onLoginSuccess={handleLoginSuccess} setMsg={setMsg} setErr={setErr} />
        )
      )}
    </div>
  );
}
