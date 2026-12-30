from fastapi import APIRouter, HTTPException
from typing import Optional
from datetime import date
from database import supabase
from schemas import ScheduleCreate, ScheduleUpdate
from services.schedules_service import search_available_schedules, get_schedule_seats

router = APIRouter()

@router.get("/")
def list_schedules(
    origin_station: Optional[str] = None,
    destination_station: Optional[str] = None,
    travel_date: Optional[date] = None
):
    try:
        return search_available_schedules(origin_station, destination_station, travel_date)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/{schedule_id}")
def get_schedule(schedule_id: str):
    try:
        res = supabase.table("schedules").select("*").eq("id", str(schedule_id)).execute()
        if not res.data:
            raise HTTPException(status_code=404, detail="Schedule not found")
        return res.data[0]
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/{schedule_id}/seats")
def schedule_seats(schedule_id: str):
    try:
        return get_schedule_seats(schedule_id)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/")
def create_schedule(schedule: ScheduleCreate):
    try:
        return supabase.table("schedules").insert(schedule.model_dump(mode="json")).execute().data
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.put("/{schedule_id}")
def update_schedule(schedule_id: str, schedule: ScheduleUpdate):
    try:
        return supabase.table("schedules").update(schedule.model_dump(mode="json", exclude_none=True)).eq("id", str(schedule_id)).execute().data
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.delete("/{schedule_id}")
def delete_schedule(schedule_id: str):
    try:
        return supabase.table("schedules").delete().eq("id", str(schedule_id)).execute().data
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
