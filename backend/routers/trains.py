from fastapi import APIRouter, Depends ,HTTPException
from database import supabase
from dependencies import get_current_user
from schemas import TrainCreate,TrainUpdate

router = APIRouter()

@router.get("/")
def get_all_trains():
    """List all trains."""

    try:
        res = supabase.table("trains").select("*").order("created_at",desc = True).execute()
        return res.data
    except Exception as e:
        raise HTTPException(status_code=404,detail=str(e))

@router.get("/{train_id}")
def get_train_by_id(train_id:str):
    """Get details for a single train by its UUID."""
    try :
        res= supabase.table("trains").select("*").eq("id",train_id).single().execute()
        return res.data
    except Exception:
        raise HTTPException(status_code=404,detail="Train not found")

@router.post("/")
def create_train(data:TrainCreate,current_user=Depends(get_current_user)):
    """Create a new train."""
    payload = {

        "train_name":data.train_name,
        "train_number": data.train_number,
        "train_type": data.train_type,
        "total_seats":str(data.total_seats)if data.total_seats is not None else None
        }   
    try : 
        res = supabase.table("trains").insert(payload).execute()
        return res.data
    except Exception as e:
        raise HTTPException(status_code=404,detail=str(e))

@router.put("/{train_id}")
def update_train(train_id:str, data: TrainUpdate, current_user=Depends(get_current_user)):
    """Update an existing train."""
    update_data = {k:v for k,v in data.model_dump().items()if v is not None}
    if "total_seats" in update_data:
        update_data["total_seats"]= str(update_data["total_seats"])

    if not update_data:
        raise HTTPException(status_code=404, detail="No fields provided to update")

    try:
        res = supabase.table("trains").update(update_data).eq("id",train_id).execute()
        if not res.data:
            raise HTTPException(status_code=404,detail="Train not found")
        return res.data
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=404,detail=str(e))

@router.delete("/{train_id}")
def delete_train(train_id :str , current_user=Depends (get_current_user)):
    """Delete a train."""
    try:
        res = supabase.table("trains").delete().eq("id",train_id).execute()
        if not res.data:
            raise HTTPException(status_code=404, detail="Train not found")
        return {"message":"Train deleted succesfully"}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=404,detail=str(e))
    