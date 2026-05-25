from fastapi import APIRouter, Header, HTTPException
from database import execute_with_retry, get_supabase_client

router = APIRouter(prefix="/users", tags=["users"])

@router.get("/me")
def get_me(user_id: str = Header(..., alias="user-id")):
    user = execute_with_retry(get_supabase_client().table("users").select(
        "id, username, phone_number, role, is_available, last_lat, last_lng"
    ).eq("id", user_id))

    if not user.data:
        raise HTTPException(status_code=404, detail="User not found")

    return user.data[0]