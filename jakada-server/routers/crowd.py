from fastapi import APIRouter, Header, HTTPException
from pydantic import BaseModel
from database import execute_with_retry, get_supabase_client
from datetime import datetime, timezone

router = APIRouter(prefix="/alerts", tags=["crowd"])

class CrowdVerifyRequest(BaseModel):
    answer: bool

@router.post("/{alert_id}/verify")
def verify_alert(
    alert_id: str,
    data: CrowdVerifyRequest,
    user_id: str = Header(..., alias="user-id")
):
    # Verify user exists
    user = execute_with_retry(get_supabase_client().table("users").select("id").eq("id", user_id))
    if not user.data:
        raise HTTPException(status_code=401, detail="User not found")

    # Verify alert exists
    alert = execute_with_retry(get_supabase_client().table("alerts").select("id, status, legitimacy_score").eq("id", alert_id))
    if not alert.data:
        raise HTTPException(status_code=404, detail="Alert not found")

    # Check user hasn't already answered
    existing = execute_with_retry(get_supabase_client().table("crowd_verifications").select("id").eq("alert_id", alert_id).eq("user_id", user_id))
    if existing.data:
        raise HTTPException(status_code=400, detail="You have already responded to this alert")

    # Save verification
    execute_with_retry(get_supabase_client().table("crowd_verifications").insert({
        "alert_id": alert_id,
        "user_id": user_id,
        "question": "Did you notice anything unusual nearby?",
        "answer": data.answer,
        "answered_at": datetime.now(timezone.utc).isoformat()
    }))

    # Recalculate legitimacy score
    all_responses = execute_with_retry(get_supabase_client().table("crowd_verifications").select("answer").eq("alert_id", alert_id))
    total = len(all_responses.data)
    yes_count = sum(1 for r in all_responses.data if r["answer"] is True)
    new_score = int((yes_count / total) * 100) if total > 0 else 0

    # Update alert legitimacy score
    execute_with_retry(get_supabase_client().table("alerts").update({
        "legitimacy_score": new_score
    }).eq("id", alert_id))

    return {
        "status": "response recorded",
        "legitimacy_score": new_score,
        "total_responses": total,
        "yes_count": yes_count
    }