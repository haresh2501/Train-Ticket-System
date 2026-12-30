export default function Navbar({ token, tab, setTab, profile, onLogout }) {
  return (
    <header style={navbarStyle}>
      <strong
        style={{ fontSize: 20, cursor: "pointer" }}
        onClick={() => setTab("dashboard")}
      >
        🚆 MyRail Malaysia
      </strong>

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <button
          style={tab === "dashboard" ? activeTab : tabBtn}
          onClick={() => setTab("dashboard")}
        >
          Dashboard
        </button>
        <button
          style={tab === "search" ? activeTab : tabBtn}
          onClick={() => setTab("search")}
        >
          Search Trains
        </button>

        {token ? (
          <>
            <button
              style={tab === "tickets" ? activeTab : tabBtn}
              onClick={() => setTab("tickets")}
            >
              My Tickets
            </button>
            <button
              style={tab === "profile" ? activeTab : tabBtn}
              onClick={() => setTab("profile")}
            >
              Profile {profile ? `(${profile.category})` : "(Incomplete!)"}
            </button>
            <button style={logoutBtn} onClick={onLogout}>
              Logout
            </button>
          </>
        ) : (
          <button
            style={tab === "auth" ? activeTab : loginBtn}
            onClick={() => setTab("auth")}
          >
            Log In / Sign Up
          </button>
        )}
      </div>
    </header>
  );
}

const navbarStyle = { display: "flex", justifyContent: "space-between", alignItems: "center", background: "#1e293b", color: "#fff", padding: "14px 20px", borderRadius: 10, marginBottom: 20 };
const tabBtn = { background: "transparent", color: "#cbd5e1", border: "none", padding: "8px 12px", cursor: "pointer", borderRadius: 6 };
const activeTab = { background: "#2563eb", color: "#fff", border: "none", padding: "8px 12px", cursor: "pointer", borderRadius: 6, fontWeight: "bold" };
const loginBtn = { background: "#16a34a", color: "#fff", border: "none", padding: "8px 14px", cursor: "pointer", borderRadius: 6, fontWeight: "bold" };
const logoutBtn = { background: "#dc2626", color: "#fff", border: "none", padding: "8px 12px", cursor: "pointer", borderRadius: 6 };
