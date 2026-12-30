from fastapi import HTTPException
from database import supabase

def calculate_ticket_price(base_price: float, category: str) -> float:
    if category in ("TEEN", "SENIOR CITIZEN"):
        return round(base_price * 0.5, 2)
    return round(base_price, 2)

def process_ticket_booking(passenger_id: str, schedule_id: str, seat_number: int):
    existing_seat = (
        supabase.table("bookings")
        .select("id")
        .eq("schedule_id", str(schedule_id))
        .eq("seat_number", seat_number)
        .neq("status", "CANCELLED")
        .execute()
    )
    if existing_seat.data:
        raise HTTPException(status_code=400, detail=f"Seat {seat_number} is already booked")

    passenger_res = (
        supabase.table("passengers")
        .select("category")
        .eq("id", str(passenger_id))
        .execute()
    )
    if not passenger_res.data:
        raise HTTPException(status_code=404, detail="Complete your passenger profile before booking")

    schedule_res = (
        supabase.table("schedules")
        .select("price")
        .eq("id", str(schedule_id))
        .execute()
    )
    if not schedule_res.data:
        raise HTTPException(status_code=404, detail="Schedule not found")

    category = passenger_res.data[0].get("category", "ADULT")
    base_price = float(schedule_res.data[0].get("price", 0))
    final_price = calculate_ticket_price(base_price, category)

    payload = {
        "passenger_id": str(passenger_id),
        "schedule_id": str(schedule_id),
        "seat_number": seat_number,
        "final_price": final_price,
        "status": "CONFIRMED"
    }
    res = supabase.table("bookings").insert(payload).execute()
    return res.data[0]
