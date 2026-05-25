from fastapi import APIRouter, Header, HTTPException
from database import execute_with_retry, get_supabase_client
import math

router = APIRouter(prefix="/responders", tags=["responders"])

def calculate_distance(lat1: float, lng1: float, lat2: float, lng2: float) -> float:
    """Calculate distance in km between two coordinates using Haversine formula"""
    R = 6371  # Earth's radius in km
    lat1_rad = math.radians(lat1)
    lat2_rad = math.radians(lat2)
    delta_lat = math.radians(lat2 - lat1)
    delta_lng = math.radians(lng2 - lng1)

    a = (
        math.sin(delta_lat / 2) ** 2
        + math.cos(lat1_rad) * math.cos(lat2_rad) * math.sin(delta_lng / 2) ** 2
    )
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
    return R * c


@router.get("/nearby")
def get_nearby_responders(
    lat: float,
    lng: float,
    radius: float = 5,
    user_id: str = Header(..., alias="user-id")
):
    # Verify user is operator
    user = execute_with_retry(get_supabase_client().table("users").select("role").eq("id", user_id))
    if not user.data:
        raise HTTPException(status_code=401, detail="User not found")
    if user.data[0]["role"] != "operator":
        raise HTTPException(status_code=403, detail="Operators only")

    # Get all available responders
    responders = execute_with_retry(get_supabase_client().table("users").select(
        "id, username, phone_number, last_lat, last_lng, is_available, last_seen"
    ).eq("role", "responder").eq("is_available", True))

    if not responders.data:
        return {"responders": []}

    # Filter by distance
    nearby_responders = []
    for responder in responders.data:
        if responder.get("last_lat") is None or responder.get("last_lng") is None:
            continue

        distance = calculate_distance(
            lat, lng,
            responder["last_lat"],
            responder["last_lng"]
        )

        if distance <= radius:
            nearby_responders.append({
                "id": responder["id"],
                "user_id": responder["id"],
                "username": responder["username"],
                "phone": responder.get("phone_number"),
                "lat": responder["last_lat"],
                "lng": responder["last_lng"],
                "last_seen": responder.get("last_seen"),
                "status": "available" if responder.get("is_available") else "busy",
                "distance_km": round(distance, 2)
            })

    # Sort by distance
    nearby_responders.sort(key=lambda x: x["distance_km"])

    return {"responders": nearby_responders}


@router.get("")
def get_all_responders(
    user_id: str = Header(..., alias="user-id")
):
    """Get all available responders (for search functionality)."""
    # Verify user is operator
    user = execute_with_retry(get_supabase_client().table("users").select("role").eq("id", user_id))
    if not user.data:
        raise HTTPException(status_code=401, detail="User not found")
    if user.data[0]["role"] != "operator":
        raise HTTPException(status_code=403, detail="Operators only")

    # Get all responders
    responders = execute_with_retry(get_supabase_client().table("users").select(
        "id, username, phone_number, last_lat, last_lng, is_available, last_seen"
    ).eq("role", "responder"))

    if not responders.data:
        return {"responders": []}

    # Format responders
    formatted_responders = []
    for responder in responders.data:
        formatted_responders.append({
            "id": responder["id"],
            "user_id": responder["id"],
            "username": responder["username"],
            "phone": responder.get("phone_number"),
            "lat": responder.get("last_lat"),
            "lng": responder.get("last_lng"),
            "last_seen": responder.get("last_seen"),
            "status": "available" if responder.get("is_available") else "busy",
        })

    return {"responders": formatted_responders}


@router.get("/search")
def search_responders(
    q: str,
    user_id: str = Header(..., alias="user-id")
):
    """Search responders by username."""
    # Verify user is operator
    user = execute_with_retry(get_supabase_client().table("users").select("role").eq("id", user_id))
    if not user.data:
        raise HTTPException(status_code=401, detail="User not found")
    if user.data[0]["role"] != "operator":
        raise HTTPException(status_code=403, detail="Operators only")

    # Get all responders matching search query
    responders = execute_with_retry(get_supabase_client().table("users").select(
        "id, username, phone_number, last_lat, last_lng, is_available, last_seen"
    ).eq("role", "responder").ilike("username", f"%{q}%"))

    if not responders.data:
        return {"responders": []}

    # Format responders
    formatted_responders = []
    for responder in responders.data:
        formatted_responders.append({
            "id": responder["id"],
            "user_id": responder["id"],
            "username": responder["username"],
            "phone": responder.get("phone_number"),
            "lat": responder.get("last_lat"),
            "lng": responder.get("last_lng"),
            "last_seen": responder.get("last_seen"),
            "status": "available" if responder.get("is_available") else "busy",
        })

    return {"responders": formatted_responders}
