from fastapi import APIRouter, HTTPException
from database import supabase
from schemas import BookingCreate
from services.booking_service import process_ticket_booking

router = APIRouter()

@router.get("/")
def list_bookings():
    try:
        res = (
            supabase.table("bookings")
            .select("*, schedules(*, trains(*)), passengers(full_name, category)")
            .order("created_at", desc=True)
            .execute()
        )
        return res.data or []
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/")
def create_booking(booking: BookingCreate):
    try:
        return process_ticket_booking(
            passenger_id=booking.passenger_id,
            schedule_id=booking.schedule_id,
            seat_number=booking.seat_number
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.delete("/{booking_id}")
def delete_booking(booking_id: str):
    try:
        res = supabase.table("bookings").delete().eq("id", str(booking_id)).execute()
        return {"message": "Ticket deleted", "data": res.data}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
