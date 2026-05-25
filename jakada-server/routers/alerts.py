from fastapi import APIRouter, Header, HTTPException
from pydantic import BaseModel
from database import execute_with_retry, get_supabase_client
from datetime import datetime, timezone

router = APIRouter(prefix="/alerts", tags=["alerts"])

class AlertTriggerRequest(BaseModel):
    lat: float
    lng: float

@router.post("/trigger")
def trigger_alert(
    data: AlertTriggerRequest,
    user_id: str = Header(..., alias="user-id")
):
    # Verify user exists
    user = execute_with_retry(get_supabase_client().table("users").select("id, username, role").eq("id", user_id))
    if not user.data:
        raise HTTPException(status_code=401, detail="User not found")

    # Check user doesn't already have an active alert
    existing = execute_with_retry(get_supabase_client().table("alerts").select("id").eq("user_id", user_id).in_("status", ["pending", "active", "dispatched"]))
    if existing.data:
        raise HTTPException(status_code=400, detail="You already have an active alert")

    # Create alert
    alert = execute_with_retry(get_supabase_client().table("alerts").insert({
        "user_id": user_id,
        "lat": data.lat,
        "lng": data.lng,
        "status": "active",
        "triggered_at": datetime.now(timezone.utc).isoformat()
    }))

    if not alert.data:
        raise HTTPException(status_code=500, detail="Failed to create alert")

    return {
        "status": "alert created",
        "alert_id": alert.data[0]["id"]
    }

@router.get("")
def get_alerts(
    user_id: str = Header(..., alias="user-id")
):
    # Verify user is operator
    user = execute_with_retry(get_supabase_client().table("users").select("role").eq("id", user_id))
    if not user.data:
        raise HTTPException(status_code=401, detail="User not found")
    if user.data[0]["role"] != "operator":
        raise HTTPException(status_code=403, detail="Operators only")

    alerts = execute_with_retry(get_supabase_client().table("alerts").select("*").order("triggered_at", desc=True))
    return {"alerts": alerts.data}

@router.get("/unassigned")
def get_unassigned_alerts(
    user_id: str = Header(..., alias="user-id")
):
    # Verify user is operator
    user = execute_with_retry(get_supabase_client().table("users").select("role").eq("id", user_id))
    if not user.data:
        raise HTTPException(status_code=401, detail="User not found")
    if user.data[0]["role"] != "operator":
        raise HTTPException(status_code=403, detail="Operators only")

    # Get alerts that are pending or active (not yet dispatched)
    # An alert is "unassigned" if status is pending or active (not dispatched/resolved/ignored)
    alerts = execute_with_retry(get_supabase_client().table("alerts").select("*").in_(
        "status", ["pending", "active"]
    ).order("triggered_at", desc=True))

    return {"alerts": alerts.data}

@router.get("/mine")
def get_my_alert(
    user_id: str = Header(..., alias="user-id")
):
    user = execute_with_retry(get_supabase_client().table("users").select("id").eq("id", user_id))
    if not user.data:
        raise HTTPException(status_code=401, detail="User not found")

    alert = execute_with_retry(get_supabase_client().table("alerts").select("*").eq("user_id", user_id).in_(
        "status", ["pending", "active", "dispatched"]
    ).order("triggered_at", desc=True).limit(1))

    return {"alert": alert.data[0] if alert.data else None}

@router.get("/{alert_id}")
def get_alert(
    alert_id: str,
    user_id: str = Header(..., alias="user-id")
):
    # Verify user exists
    user = execute_with_retry(get_supabase_client().table("users").select("id").eq("id", user_id))
    if not user.data:
        raise HTTPException(status_code=401, detail="User not found")

    # Get alert
    alert = execute_with_retry(get_supabase_client().table("alerts").select("*").eq("id", alert_id))
    if not alert.data:
        raise HTTPException(status_code=404, detail="Alert not found")

    # Get crowd verifications for this alert
    verifications = execute_with_retry(get_supabase_client().table("crowd_verifications").select("*").eq("alert_id", alert_id))

    return {
        "alert": alert.data[0],
        "crowd_verifications": verifications.data
    }

@router.patch("/{alert_id}/status")
def update_alert_status(
    alert_id: str,
    status: dict,
    user_id: str = Header(..., alias="user-id")
):
    user = execute_with_retry(get_supabase_client().table("users").select("role").eq("id", user_id))
    if not user.data:
        raise HTTPException(status_code=401, detail="User not found")

    role = user.data[0]["role"]
    new_status = status.get("status")

    # Civilians can only cancel their own alert
    if role == "civilian":
        alert = execute_with_retry(get_supabase_client().table("alerts").select("user_id").eq("id", alert_id))
        if not alert.data:
            raise HTTPException(status_code=404, detail="Alert not found")
        if alert.data[0]["user_id"] != user_id:
            raise HTTPException(status_code=403, detail="Not your alert")
        if new_status != "ignored":
            raise HTTPException(status_code=403, detail="Civilians can only cancel alerts")

    elif role != "operator":
        raise HTTPException(status_code=403, detail="Not authorized")

    valid_statuses = ["pending", "active", "dispatched", "resolved", "ignored"]
    if new_status not in valid_statuses:
        raise HTTPException(status_code=400, detail="Invalid status")

    update_data = {"status": new_status}
    if new_status in ["resolved", "ignored"]:
        update_data["resolved_at"] = datetime.now(timezone.utc).isoformat()

    execute_with_retry(get_supabase_client().table("alerts").update(update_data).eq("id", alert_id))
    return {"status": "updated"}