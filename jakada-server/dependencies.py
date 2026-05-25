from fastapi import Header, HTTPException, Depends
from database import execute_with_retry, get_supabase_client

async def get_current_user(user_id: str = Header(..., alias="user-id")):
    result = execute_with_retry(get_supabase_client().table("users").select("*").eq("id", user_id))
    if not result.data:
        raise HTTPException(status_code=401, detail="Invalid or missing user ID")
    return result.data[0]

def require_role(role: str):
    async def role_checker(user: dict = Depends(get_current_user)):
        if user.get("role") != role:
            raise HTTPException(status_code=403, detail=f"Requires role: {role}")
        return user
    return role_checker