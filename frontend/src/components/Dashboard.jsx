import { useState, useEffect } from "react";
import { apiRequest } from "../api";

export default function Dashboard({ token, userId, profile, setTab }) {
  const [ticketCount, setTicketCount] = useState(0);
  const [schedules, setSchedules] = useState([]);
  const [now, setNow] = useState(new Date());

  // Live clock updating every second
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    loadSummary();
  }, [token, userId]);

  const loadSummary = async () => {
    try {
      const schedData = await apiRequest("/schedules/");
      const sList = Array.isArray(schedData)
        ? schedData
        : schedData?.schedules || schedData?.data || [];
      setSchedules(sList);
    } catch {
      setSchedules([]);
    }

    if (token && userId) {
      try {
        const bookingsData = await apiRequest("/bookings/");
        const bList = Array.isArray(bookingsData)
          ? bookingsData
          : bookingsData?.bookings || bookingsData?.data || [];
        const myActive = bList.filter(
          (b) => b.passenger_id === userId && b.status !== "CANCELLED"
        );
        setTicketCount(myActive.length);
      } catch {
        setTicketCount(0);
      }
    }
  };

  const isDiscounted =
    profile &&
    (profile.category === "TEEN" || profile.category === "SENIOR CITIZEN");

  const formattedTime = now.toLocaleTimeString("en-MY", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });

  const formattedDate = now.toLocaleDateString("en-MY", {
    weekday: "long",
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  return (
    <div style={cardStyle}>
      {/* HERO WELCOME BANNER WITH LIVE MALAYSIA CLOCK */}
      <div style={heroBanner}>
        <div style={heroTopRow}>
          <div style={{ flex: 1 }}>
            <h1 style={{ margin: "0 0 8px 0", color: "#fff", fontSize: 26 }}>
              🚆 Welcome to the MyRail System
            </h1>
            <p style={{ margin: 0, color: "#cbd5e1", fontSize: 14 }}>
              Unified Malaysian Rail Ticketing — KTM Komuter, ETS &amp; ERL with instant 50% Teen &amp; Senior Citizen concession fares.
            </p>
          </div>

          {/* LIVE CLOCK WIDGET */}
          <div style={clockBox}>
            <span style={{ fontSize: 11, color: "#93c5fd", fontWeight: "bold", letterSpacing: 1 }}>
              MALAYSIA TIME (MYT)
            </span>
            <strong style={{ fontSize: 22, color: "#fff", fontFamily: "monospace" }}>
              {formattedTime}
            </strong>
            <span style={{ fontSize: 12, color: "#cbd5e1" }}>{formattedDate}</span>
          </div>
        </div>

        {/* PRIMARY NAVIGATION BUTTONS */}
        <div style={{ display: "flex", gap: 10, marginTop: 18, flexWrap: "wrap" }}>
          <button style={heroPrimaryBtn} onClick={() => setTab("search")}>
            🔍 Search &amp; Book Trains
          </button>

          {token ? (
            <>
              <button style={heroSecondaryBtn} onClick={() => setTab("tickets")}>
                🎫 My Boarding Passes ({ticketCount})
              </button>
              <button style={heroSecondaryBtn} onClick={() => setTab("profile")}>
                🪪 Passenger Profile
              </button>
            </>
          ) : (
            <button style={heroGreenBtn} onClick={() => setTab("auth")}>
              🔐 Log In / Sign Up
            </button>
          )}
        </div>
      </div>

      {/* PROFILE WARNING IF LOGGED IN BUT INCOMPLETE */}
      {token && !profile && (
        <div style={alertBanner}>
          <span>
            ⚠️ Complete your Passenger Profile to unlock automatic 50% Teen (&lt;18) &amp; Senior (60+) discounts.
          </span>
          <button style={primaryBtn} onClick={() => setTab("profile")}>
            Complete Profile Now
          </button>
        </div>
      )}

      {/* 3 LIVE SYSTEM STATS */}
      <div style={statsGrid}>
        <div style={statCard}>
          <span style={statLabel}>Active Train Routes</span>
          <strong style={{ fontSize: 24, color: "#0f172a" }}>{schedules.length}</strong>
          <span style={{ fontSize: 12, color: "#64748b" }}>KTM Komuter, ETS &amp; ERL</span>
        </div>

        <div style={statCard}>
          <span style={statLabel}>Concession Fare Policy</span>
          <strong style={{ fontSize: 20, color: "#16a34a" }}>
            {token && profile ? profile.category : "50% OFF"}
          </strong>
          <span style={{ fontSize: 12, color: "#16a34a" }}>
            {token && profile
              ? isDiscounted
                ? "Half-price concession active"
                : "Standard adult tier"
              : "Auto-applied for Teen (<18) & Senior (60+)"}
          </span>
        </div>

        <div style={statCard}>
          <span style={statLabel}>{token ? "Your Booked Tickets" : "Digital Boarding Pass"}</span>
          <strong style={{ fontSize: 24, color: "#2563eb" }}>
            {token ? ticketCount : "Instant QR"}
          </strong>
          <span style={{ fontSize: 12, color: "#64748b" }}>
            {token ? "Confirmed journeys" : "Real-time seat lock & gate QR"}
          </span>
        </div>
      </div>

      {/* QUICK NAVIGATION CARDS */}
      <h3 style={{ marginTop: 24, marginBottom: 12 }}>Navigate MyRail Services</h3>
      <div style={actionsRow}>
        <button style={actionCardBtn} onClick={() => setTab("search")}>
          <strong style={{ fontSize: 15 }}>🔍 Train Schedules &amp; Seat Map</strong>
          <span style={{ fontSize: 13, color: "#475569" }}>
            Search routes, filter operators, and pick your coach seat
          </span>
        </button>

        <button
          style={actionCardBtn}
          onClick={() => setTab(token ? "tickets" : "auth")}
        >
          <strong style={{ fontSize: 15 }}>🎫 My Digital E-Tickets</strong>
          <span style={{ fontSize: 13, color: "#475569" }}>
            View booking references, QR gate passes &amp; manage tickets
          </span>
        </button>

        <button
          style={actionCardBtn}
          onClick={() => setTab(token ? "profile" : "auth")}
        >
          <strong style={{ fontSize: 15 }}>🪪 Concession ID &amp; Profile</strong>
          <span style={{ fontSize: 13, color: "#475569" }}>
            Manage MyKad/Passport &amp; verify 50% discount eligibility
          </span>
        </button>
      </div>
    </div>
  );
}

const cardStyle = { background: "#fff", border: "1px solid #e2e8f0", borderRadius: 10, padding: 20, boxShadow: "0 2px 8px rgba(0,0,0,0.05)" };
const heroBanner = { background: "linear-gradient(135deg, #0f172a 0%, #2563eb 100%)", padding: 24, borderRadius: 10, marginBottom: 18 };
const heroTopRow = { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, flexWrap: "wrap" };
const clockBox = { display: "flex", flexDirection: "column", alignItems: "flex-end", background: "rgba(15, 23, 42, 0.55)", padding: "12px 16px", borderRadius: 8, border: "1px solid rgba(255,255,255,0.2)" };
const heroPrimaryBtn = { background: "#fff", color: "#1e293b", border: "none", padding: "10px 16px", borderRadius: 6, cursor: "pointer", fontWeight: "bold", fontSize: 14 };
const heroGreenBtn = { background: "#16a34a", color: "#fff", border: "none", padding: "10px 16px", borderRadius: 6, cursor: "pointer", fontWeight: "bold", fontSize: 14 };
const heroSecondaryBtn = { background: "rgba(255,255,255,0.15)", color: "#fff", border: "1px solid rgba(255,255,255,0.4)", padding: "10px 16px", borderRadius: 6, cursor: "pointer", fontWeight: "bold", fontSize: 14 };
const alertBanner = { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, background: "#fef3c7", color: "#92400e", padding: "12px 16px", borderRadius: 8, marginBottom: 18, flexWrap: "wrap" };
const statsGrid = { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 14 };
const statCard = { display: "flex", flexDirection: "column", gap: 4, padding: 16, background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 8 };
const statLabel = { fontSize: 12, fontWeight: "bold", color: "#64748b", textTransform: "uppercase" };
const actionsRow = { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12 };
const actionCardBtn = { display: "flex", flexDirection: "column", gap: 6, textAlign: "left", padding: 16, background: "#f8fafc", border: "1px solid #cbd5e1", borderRadius: 8, cursor: "pointer" };
const primaryBtn = { background: "#2563eb", color: "#fff", border: "none", padding: "8px 14px", borderRadius: 6, cursor: "pointer", fontWeight: "bold" };
