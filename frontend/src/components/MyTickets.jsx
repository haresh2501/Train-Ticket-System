import { useState, useEffect } from "react";
import { apiRequest } from "../api";

export default function MyTickets({ userId, setMsg, setErr }) {
  const [bookings, setBookings] = useState([]);

  useEffect(() => {
    loadBookings();
  }, [userId]);

  const loadBookings = async () => {
    try {
      const data = await apiRequest("/bookings/");
      const list = Array.isArray(data) ? data : (data?.bookings || data?.data || []);
      setBookings(list.filter((b) => b.passenger_id === userId));
    } catch (error) {
      setBookings([]);
      setErr(error.message);
    }
  };

  const deleteTicket = async (id) => {
    if (!window.confirm("Are you sure you want to delete this ticket?")) return;
    setMsg("");
    setErr("");
    try {
      await apiRequest(`/bookings/${id}`, "DELETE");
      setMsg("Ticket deleted and seat released.");
      loadBookings();
    } catch (error) {
      setErr(error.message);
    }
  };

  return (
    <div style={cardStyle}>
      <h2>My Digital Boarding Passes</h2>
      {bookings.length === 0 ? (
        <p>You have no active bookings yet. Go to Search Trains to book a seat!</p>
      ) : (
        bookings.map((b) => {
          const refCode = `MYR-${String(b.id).slice(0, 6).toUpperCase()}`;
          const qrData = encodeURIComponent(
            `MYRAIL|REF:${refCode}|SEAT:${b.seat_number}|FROM:${b.schedules?.origin_station}|TO:${b.schedules?.destination_station}`
          );
          const qrUrl = `https://qrserver.com{qrData}`;

          return (
            <div key={b.id} style={boardingPass}>
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 6 }}>
                  <span style={badgeStyle}>{b.status}</span>
                  <span style={refBadge}>Ref: {refCode}</span>
                  <span style={typeBadge}>{b.schedules?.trains?.train_type || "RAIL"}</span>
                </div>

                <h3 style={{ margin: "6px 0", fontSize: 19 }}>
                  {b.schedules?.origin_station} ➔ {b.schedules?.destination_station}
                </h3>

                <p style={{ margin: "4px 0", color: "#334155", fontSize: 14 }}>
                  <strong>Train:</strong> {b.schedules?.trains?.train_name} •{" "}
                  <strong>Coach A • Seat #{b.seat_number}</strong>
                </p>

                <p style={{ margin: "4px 0", color: "#475569", fontSize: 13 }}>
                  <strong>Departure:</strong>{" "}
                  {b.schedules?.departure_time
                    ? new Date(b.schedules.departure_time).toLocaleString("en-MY", { timeZone: "Asia/Kuala_Lumpur" })
                    : "-"}
                </p>

                <p style={{ margin: "8px 0 0 0", fontSize: 16, color: "#16a34a" }}>
                  <strong>Paid Fare: RM {Number(b.final_price).toFixed(2)}</strong>
                </p>
              </div>

              <div style={qrSection}>
                <img src={qrUrl} alt="Gate QR Code" style={{ width: 96, height: 96, borderRadius: 6 }} />
                <span style={{ fontSize: 11, color: "#64748b", marginTop: 4 }}>Scan at Gate</span>
                <button style={deleteBtn} onClick={() => deleteTicket(b.id)}>
                  Delete Ticket
                </button>
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}

const cardStyle = { background: "#fff", border: "1px solid #e2e8f0", borderRadius: 10, padding: 20, boxShadow: "0 2px 8px rgba(0,0,0,0.05)" };
const boardingPass = { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, border: "2px dashed #cbd5e1", borderRadius: 10, padding: 16, marginBottom: 14, background: "#f8fafc", flexWrap: "wrap" };
const badgeStyle = { background: "#dcfce7", color: "#15803d", padding: "2px 8px", borderRadius: 12, fontSize: 12, fontWeight: "bold" };
const refBadge = { background: "#e2e8f0", color: "#1e293b", padding: "2px 8px", borderRadius: 12, fontSize: 12, fontWeight: "bold", fontFamily: "monospace" };
const typeBadge = { background: "#dbeafe", color: "#1d4ed8", padding: "2px 8px", borderRadius: 12, fontSize: 12, fontWeight: "bold" };
const qrSection = { display: "flex", flexDirection: "column", alignItems: "center", paddingLeft: 14, borderLeft: "1px solid #cbd5e1" };
const deleteBtn = { background: "#dc2626", color: "#fff", border: "none", padding: "6px 12px", borderRadius: 6, cursor: "pointer", marginTop: 8, fontSize: 12, fontWeight: "bold" };
