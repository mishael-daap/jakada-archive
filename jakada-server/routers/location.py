from fastapi import APIRouter, Depends
from pydantic import BaseModel
from datetime import datetime, timezone
from database import execute_with_retry, get_supabase_client
from dependencies import get_current_user

router = APIRouter(prefix="/location", tags=["location"])

class LocationPing(BaseModel):
    lat: float
    lng: float

@router.post("/ping")
async def ping_location(data: LocationPing, user: dict = Depends(get_current_user)):
    execute_with_retry(get_supabase_client().table("users").update({
        "last_lat": data.lat,
        "last_lng": data.lng,
        "last_seen": datetime.now(timezone.utc).isoformat(),
    }).eq("id", user["id"]))
    return {"status": "ok"}