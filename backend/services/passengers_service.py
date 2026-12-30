from datetime import date
from fastapi import HTTPException
from database import supabase
from typing import Optional

def determine_category(dob:date) -> str:
    today = date.today()
    age= today.year-dob.year-((today.month,today.day)<(dob.month,dob.day))

    if age < 18 :
       return "TEEN"
    elif age > 60 :
        return "SENIOR CITIZEN"
    return "ADULT"

def update_passenger_profile(
    passenger_id: str,
    full_name: Optional[str] = None,
    ic_passport: Optional[str] = None,
    phone: Optional[str] = None,
    dob: Optional[date] = None

):

    update_data ={}


    if full_name is not None :
        update_data["full_name"]= full_name
    if ic_passport is not None:
        update_data ["ic_passport"]= ic_passport
    if phone is not None:
        update_data ["phone"]= phone
    if dob is not None :
        update_data["date_of_birth"] = str(dob)
        update_data ["category"] = determine_category(dob)

    if not update_data:
        raise HTTPException(status_code=400 , detail="No fileds provided to update")

    try:
        res = (
        supabase.table("passengers")
        .update(update_data)
        .eq("id", passenger_id)
        .execute()
        )

        if not res.data:
            raise HTTPException(status_code=404, detail="Passenger profile not found")
        return res.data
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


