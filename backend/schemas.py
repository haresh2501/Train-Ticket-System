from datetime import datetime
from typing import Optional
from pydantic import BaseModel

class UserAuth(BaseModel) :
    email:str
    password:str
    full_name:Optional[str]

class PassengerCreate(BaseModel):
    full_name : str
    ic_passport : str
    email: str
    phone : str
    date_of_birth : datetime

class PassengerUpdate(BaseModel):
    full_name : Optional [str]
    ic_passport: Optional [str]
    email: Optional [str]
    phone : Optional [str]
    date_of_birth : Optional [datetime]

class TrainSchema(BaseModel):
    train_number : str
    train_name : str
    train_type :str
    total_seats: str

class ScheduleSchema(BaseModel):
    train_id : str
    origin_station : str
    destination_station:str
    departure_time : datetime
    arrival_time : datetime
    price : float

class BookingCreate(BaseModel):
    passenger_id : str
    schedule_id : str
    seat_number :int

class BookingUpdate(BaseModel):
    seat_number : int
    status : str = "confirmed"

class TrainCreate(BaseModel):
    train_name: str
    train_number: str
    train_type: str
    total_seats: Optional[str] = None

class TrainUpdate(BaseModel):
    train_name: Optional[str] = None
    train_number: Optional[str] = None
    train_type: Optional[str] = None
    total_seats: Optional[str] = None

class ScheduleCreate(BaseModel):
    train_id: str
    origin_station: str
    destination_station: str
    departure_time: datetime
    arrival_time: datetime
    price: float

class ScheduleUpdate(BaseModel):
    train_id: Optional[str] = None
    origin_station: Optional[str] = None
    destination_station: Optional[str] = None
    departure_time: Optional[datetime] = None
    arrival_time: Optional[datetime] = None
    price: Optional[float] = None