from datetime import date, datetime, time
from typing import Optional
from fastapi import HTTPException
from database import supabase

def search_available_schedules(
    origin_station: Optional[str] = None,
    destination_station: Optional[str] = None,
    travel_date: Optional[date] = None
):
    query = supabase.table("schedules").select("*")

    if origin_station:
        query = query.ilike("origin_station", f"%{origin_station.strip()}%")
    if destination_station:
        query = query.ilike("destination_station", f"%{destination_station.strip()}%")
    if travel_date:
        start_of_day = datetime.combine(travel_date, time.min).isoformat()
        end_of_day = datetime.combine(travel_date, time.max).isoformat()
        query = query.gte("departure_time", start_of_day).lte("departure_time", end_of_day)

    sched_res = query.order("departure_time").execute()
    schedules = sched_res.data or []

    # Attach matching train details safely in Python
    trains_res = supabase.table("trains").select("*").execute()
    trains_map = {str(t["id"]): t for t in (trains_res.data or [])}

    for s in schedules:
        s["trains"] = trains_map.get(str(s.get("train_id")), {
            "train_name": "MyRail Express",
            "train_number": "MR-01",
            "train_type": "Komuter",
            "total_seats": 40
        })

    return schedules

def get_schedule_seats(schedule_id: str):
    sched_res = supabase.table("schedules").select("*").eq("id", str(schedule_id)).execute()
    if not sched_res.data:
        raise HTTPException(status_code=404, detail="Schedule not found")

    schedule_row = sched_res.data[0]
    total_seats = 40
    if schedule_row.get("train_id"):
        t_res = supabase.table("trains").select("total_seats").eq("id", str(schedule_row["train_id"])).execute()
        if t_res.data and t_res.data[0].get("total_seats"):
            total_seats = int(t_res.data[0]["total_seats"])

    bookings_res = (
        supabase.table("bookings")
        .select("seat_number")
        .eq("schedule_id", str(schedule_id))
        .neq("status", "CANCELLED")
        .execute()
    )
    booked_seats = [b["seat_number"] for b in (bookings_res.data or [])]

    return {
        "schedule_id": schedule_id,
        "base_price": schedule_row.get("price", 0),
        "total_seats": total_seats,
        "booked_seats": booked_seats,
        "available_count": max(0, total_seats - len(booked_seats))
    }
