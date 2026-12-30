import { useState, useEffect } from "react";
import { apiRequest } from "../api";

export default function SearchSchedules({ userId, profile, onBookingSuccess, setTab, setMsg, setErr }) {
  const [origin, setOrigin] = useState("");
  const [destination, setDestination] = useState("");
  const [operatorFilter, setOperatorFilter] = useState("ALL");
  const [schedules, setSchedules] = useState([]);
  const [selectedSchedule, setSelectedSchedule] = useState(null);
  const [seatInfo, setSeatInfo] = useState(null);
  const [selectedSeat, setSelectedSeat] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState("FPX Online Banking");
  const [isPaying, setIsPaying] = useState(false);

  const isDiscounted = profile && (profile.category === "TEEN" || profile.category === "SENIOR CITIZEN");

  useEffect(() => {
    loadSchedules();
  }, []);

  const loadSchedules = async (e) => {
    if (e) e.preventDefault();
    setMsg("");
    setErr("");
    try {
      const params = new URLSearchParams();
      if (origin) params.append("origin_station", origin);
      if (destination) params.append("destination_station", destination);
      const data = await apiRequest(`/schedules/?${params.toString()}`);
   const list = Array.isArray(data) ? data : (data?.schedules || data?.data || []);


      setSchedules(list);
      setSelectedSchedule(null);
    } catch (error) {
      setSchedules([]);
      setErr(error.message);
    }
  };

  const openSeatPicker = async (schedule) => {
    setMsg("");
    setErr("");
    setSelectedSchedule(schedule);
    setSelectedSeat(null);
    try {
      const info = await apiRequest(`/schedules/${schedule.id}/seats`);
      setSeatInfo(info);
    } catch (error) {
      setErr(error.message);
    }
  };

  const handlePayAndBook = async () => {
    setMsg("");
    setErr("");
    if (!profile) {
      setErr("Please complete your Passenger Profile first before booking!");
      setTab("profile");
      return;
    }
    if (!selectedSeat) {
      setErr("Please select a seat number first.");
      return;
    }

    setIsPaying(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 800));
      const ticket = await apiRequest("/bookings/", "POST", {
        passenger_id: userId,
        schedule_id: selectedSchedule.id,
        seat_number: selectedSeat,
      });

      setMsg(
        `Payment via ${paymentMethod} successful! Ticket Confirmed (Seat #${ticket.seat_number} — Paid RM ${Number(ticket.final_price).toFixed(2)})`
      );
      setSelectedSchedule(null);
      onBookingSuccess();
    } catch (error) {
      setErr(error.message);
    } finally {
      setIsPaying(false);
    }
  };

  const getFinalFare = (base) => {
    const num = Number(base || 0);
    return isDiscounted ? num * 0.5 : num;
  };

  const filteredSchedules = schedules.filter((s) =>
    operatorFilter === "ALL"
      ? true
      : (s.trains?.train_type || "").toLowerCase() === operatorFilter.toLowerCase()
  );

  return (
    <div style={cardStyle}>
      <h2>Search Train Schedules</h2>

      <form onSubmit={loadSchedules} style={{ display: "flex", gap: 10, marginBottom: 14, flexWrap: "wrap" }}>
        <input
          style={inputStyle}
          placeholder="Origin (e.g. Sungai Buloh)"
          value={origin}
          onChange={(e) => setOrigin(e.target.value)}
        />
        <input
          style={inputStyle}
          placeholder="Destination (e.g. KL Sentral)"
          value={destination}
          onChange={(e) => setDestination(e.target.value)}
        />
        <button style={primaryBtn} type="submit">Search</button>
      </form>

      <div style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap" }}>
        {["ALL", "Komuter", "ETS", "ERL"].map((type) => (
          <button
            key={type}
            type="button"
            onClick={() => setOperatorFilter(type)}
            style={{
              padding: "6px 14px",
              borderRadius: 20,
              border: "1px solid #cbd5e1",
              background: operatorFilter === type ? "#1e293b" : "#f1f5f9",
              color: operatorFilter === type ? "#fff" : "#334155",
              cursor: "pointer",
              fontWeight: "bold",
              fontSize: 13,
            }}
          >
            {type === "ALL" ? "All Operators" : type}
          </button>
        ))}
      </div>

      {filteredSchedules.length === 0 ? (
        <p>No schedules found for this filter. Try clicking "All Operators" or clearing search boxes.</p>
      ) : (
        filteredSchedules.map((s) => {
          const basePrice = Number(s.price || 0);
          const finalPrice = getFinalFare(basePrice);
          return (
            <div key={s.id} style={scheduleCard}>
              <div>
                <span style={badgeStyle}>{s.trains?.train_type || "Train"}</span>
                <h3 style={{ margin: "6px 0" }}>{s.origin_station} ➔ {s.destination_station}</h3>
                <p style={{ margin: 0, color: "#555", fontSize: 14 }}>
                  {s.trains?.train_name} ({s.trains?.train_number}) • Departs:{" "}
                  {s.departure_time ? new Date(s.departure_time).toLocaleString() : "Scheduled"}
                </p>
              </div>
              <div style={{ textAlign: "right" }}>
                {isDiscounted ? (
                  <div>
                    <span style={{ textDecoration: "line-through", color: "#888", marginRight: 6 }}>
                      RM {basePrice.toFixed(2)}
                    </span>
                    <strong style={{ color: "#16a34a", fontSize: 18 }}>RM {finalPrice.toFixed(2)}</strong>
                    <div style={{ fontSize: 12, color: "#16a34a" }}>50% {profile.category} OFF</div>
                  </div>
                ) : (
                  <strong style={{ fontSize: 18 }}>RM {basePrice.toFixed(2)}</strong>
                )}
                <button style={{ ...primaryBtn, marginTop: 8 }} onClick={() => openSeatPicker(s)}>
                  Select Seat
                </button>
              </div>
            </div>
          );
        })
      )}

      {selectedSchedule && seatInfo && (
        <div style={seatBox}>
          <h3>1. Select Your Seat — {selectedSchedule.origin_station} to {selectedSchedule.destination_station}</h3>
          <p>Available Seats: {seatInfo.available_count} / {seatInfo.total_seats}</p>
          <div style={seatGrid}>
            {Array.from({ length: Math.min(seatInfo.total_seats || 40, 40) }, (_, i) => i + 1).map((num) => {
              const isBooked = (seatInfo.booked_seats || []).includes(num);
              const isSelected = selectedSeat === num;
              return (
                <button
                  key={num}
                  disabled={isBooked}
                  onClick={() => setSelectedSeat(num)}
                  style={{
                    padding: "10px 0",
                    border: "none",
                    borderRadius: 6,
                    fontWeight: "bold",
                    backgroundColor: isBooked ? "#cbd5e1" : isSelected ? "#2563eb" : "#e2e8f0",
                    color: isBooked ? "#64748b" : isSelected ? "#fff" : "#000",
                    cursor: isBooked ? "not-allowed" : "pointer",
                  }}
                >
                  {num}
                </button>
              );
            })}
          </div>

          {selectedSeat && (
            <div style={paymentBox}>
              <h3 style={{ marginTop: 0 }}>2. Payment Checkout</h3>
              <p style={{ margin: "6px 0" }}>
                <strong>Passenger Tier:</strong> {profile ? profile.category : "ADULT"}{" "}
                {isDiscounted && <span style={{ color: "#16a34a" }}>(50% Concession Applied)</span>}
              </p>
              <p style={{ margin: "6px 0" }}>
                <strong>Selected Seat:</strong> Coach A • Seat #{selectedSeat}
              </p>
              <p style={{ margin: "6px 0", fontSize: 18 }}>
                <strong>Total Amount to Pay:</strong>{" "}
                <span style={{ color: "#16a34a" }}>RM {getFinalFare(selectedSchedule.price).toFixed(2)}</span>
              </p>

              <div style={{ margin: "12px 0" }}>
                <label style={{ display: "block", fontWeight: "bold", marginBottom: 6 }}>
                  Choose Payment Method:
                </label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  style={{ ...inputStyle, width: "100%", maxWidth: 320 }}
                >
                  <option value="FPX Online Banking">FPX Online Banking (Maybank2u / CIMB Clicks)</option>
                  <option value="Touch 'n Go eWallet">Touch 'n Go eWallet</option>
                  <option value="Debit / Credit Card">Visa / Mastercard Debit or Credit</option>
                </select>
              </div>

              <button style={payBtn} onClick={handlePayAndBook} disabled={isPaying}>
                {isPaying
                  ? "Processing Payment..."
                  : `Pay RM ${getFinalFare(selectedSchedule.price).toFixed(2)} & Confirm Ticket`}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

const cardStyle = { background: "#fff", border: "1px solid #e2e8f0", borderRadius: 10, padding: 20, boxShadow: "0 2px 8px rgba(0,0,0,0.05)" };
const inputStyle = { padding: "10px 12px", borderRadius: 6, border: "1px solid #cbd5e1", fontSize: 14, flex: 1 };
const primaryBtn = { background: "#2563eb", color: "#fff", border: "none", padding: "10px 16px", borderRadius: 6, cursor: "pointer", fontWeight: "bold" };
const payBtn = { background: "#16a34a", color: "#fff", border: "none", padding: "12px 20px", borderRadius: 6, cursor: "pointer", fontWeight: "bold", fontSize: 15 };
const scheduleCard = { display: "flex", justifyContent: "space-between", alignItems: "center", border: "1px solid #e2e8f0", borderRadius: 8, padding: 14, marginBottom: 12, flexWrap: "wrap", gap: 10 };
const badgeStyle = { background: "#dbeafe", color: "#1d4ed8", padding: "2px 8px", borderRadius: 12, fontSize: 12, fontWeight: "bold" };
const seatBox = { marginTop: 20, padding: 16, background: "#f8fafc", borderRadius: 8, border: "1px solid #cbd5e1" };
const seatGrid = { display: "grid", gridTemplateColumns: "repeat(8, 1fr)", gap: 8, marginTop: 10 };
const paymentBox = { marginTop: 18, padding: 16, background: "#fff", borderRadius: 8, border: "1px solid #94a3b8" };