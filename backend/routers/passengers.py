from fastapi import APIRouter, Depends, HTTPException
from dependencies import get_current_user
from database import supabase
from schemas import PassengerCreate, PassengerUpdate
from services.passengers_service import determine_category

router = APIRouter()

@router.get("/me")
def get_my_profile(current_user=Depends(get_current_user)):
    try:
        res = supabase.table("passengers").select("*").eq("id", str(current_user.id)).execute()
        if not res.data:
            return None
        return res.data[0]
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/")
def create_profile(data: PassengerCreate, current_user=Depends(get_current_user)):
    try:
        category = determine_category(data.date_of_birth)
        payload = {
            "id": str(current_user.id),
            "email": current_user.email,
            "full_name": data.full_name,
            "ic_passport": data.ic_passport,
            "phone_number": data.phone,
            "date_of_birth": str(data.date_of_birth),
            "category": category
        }
        res = supabase.table("passengers").upsert(payload).execute()
        return res.data[0]
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.put("/me")
def update_profile(data: PassengerUpdate, current_user=Depends(get_current_user)):
    try:
        update_data = {}
        if data.full_name is not None:
            update_data["full_name"] = data.full_name
        if data.ic_passport is not None:
            update_data["ic_passport"] = data.ic_passport
        if data.phone is not None:
            update_data["phone_number"] = data.phone
        if data.date_of_birth is not None:
            update_data["date_of_birth"] = str(data.date_of_birth)
            update_data["category"] = determine_category(data.date_of_birth)

        res = supabase.table("passengers").update(update_data).eq("id", str(current_user.id)).execute()
        return res.data[0]
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.delete("/me")
def delete_profile(current_user=Depends(get_current_user)):
    try:
        res = supabase.table("passengers").delete().eq("id", str(current_user.id)).execute()
        return {"message": "Passenger profile deleted", "data": res.data}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
