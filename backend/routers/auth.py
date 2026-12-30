from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel, EmailStr
from typing import Optional
from database import supabase
from supabase import create_client
from config import SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY

router = APIRouter()

class SignupRequest(BaseModel):
    full_name: Optional[str] = None
    email: EmailStr
    password: str

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

@router.post("/signup", status_code=status.HTTP_201_CREATED)
def signup(data: SignupRequest):
    try:
        res = supabase.auth.sign_up({
            "email": data.email,
            "password": data.password,
            "options": {
                "data": {"full_name": data.full_name} if data.full_name else {}
            }
        })
        if not res.user:
            raise HTTPException(status_code=400, detail="Signup failed")

        return {
            "message": "Signup successful. Please check your email to verify.",
            "user_id": res.user.id,
            "email": res.user.email,
            "access_token": res.session.access_token if res.session else None
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/login")
def login(data: LoginRequest):
    try:
        res = supabase.auth.sign_in_with_password({
            "email": data.email,
            "password": data.password
        })
        if not res.session or not res.user:
            raise HTTPException(status_code=401, detail="Invalid email or password")

        return {
            "access_token": res.session.access_token,
            "token_type": "bearer",
            "user": {
                "id": res.user.id,
                "email": res.user.email
            }
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=401, detail=str(e))
