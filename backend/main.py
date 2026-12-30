from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import auth,passengers,trains,schedules,bookings

app = FastAPI (title="Train Ticket System API")

app.add_middleware (
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials= True,
    allow_methods=["*"],
    allow_headers=["*"],
)
@app.get("/")
def root():
    return {"message : Train Ticket System API is running!"}

app.include_router(auth.router,prefix="/auth",tags=["Auth"])
app.include_router(passengers.router,prefix="/passengers",tags=["Passengers"])
app.include_router(trains.router,prefix="/trains",tags=["Trains"])
app.include_router(schedules.router,prefix="/schedules",tags=["Schedules"])
app.include_router(bookings.router,prefix="/bookings",tags=["Bookings"])
