from fastapi import APIRouter, Header, HTTPException
from pydantic import BaseModel, Field
from typing import List
from database import execute_with_retry, get_supabase_client
from datetime import datetime, timezone

router = APIRouter(prefix="/operations", tags=["operations"])


class CreateOperationRequest(BaseModel):
    alert_id: str
    responder_ids: List[str] = Field(..., min_length=1)


class UpdateAssignmentStatusRequest(BaseModel):
    status: str


@router.post("")
def create_operation(
    data: CreateOperationRequest,
    user_id: str = Header(..., alias="user-id")
):
    """Operator creates an operation and assigns responders to an alert."""
    # Verify operator
    user = execute_with_retry(get_supabase_client().table("users").select("role").eq("id", user_id))
    if not user.data:
        raise HTTPException(status_code=401, detail="User not found")
    if user.data[0]["role"] != "operator":
        raise HTTPException(status_code=403, detail="Operators only")

    # Verify alert exists and is active
    alert = execute_with_retry(get_supabase_client().table("alerts").select("id, status, operation_id").eq("id", data.alert_id))
    if not alert.data:
        raise HTTPException(status_code=404, detail="Alert not found")

    alert_data = alert.data[0]
    if alert_data["status"] not in ["pending", "active"]:
        raise HTTPException(status_code=400, detail="Alert is not active")
    if alert_data.get("operation_id"):
        raise HTTPException(status_code=400, detail="Alert already has an operation")

    # Check for responders already assigned to active operations
    for responder_id in data.responder_ids:
        existing = execute_with_retry(get_supabase_client().table("operation_assignments").select(
            "id, operation_id, status"
        ).eq("responder_id", responder_id).in_(
            "status", ["pending", "accepted", "en_route", "on_scene"]
        ))

        if existing.data:
            raise HTTPException(
                status_code=400,
                detail=f"Responder {responder_id} is already assigned to an active operation"
            )

    # Create operation
    operation = execute_with_retry(get_supabase_client().table("operations").insert({
        "alert_id": data.alert_id,
        "operator_id": user_id,
        "status": "pending_dispatch",
        "created_at": datetime.now(timezone.utc).isoformat()
    }))

    if not operation.data:
        raise HTTPException(status_code=500, detail="Failed to create operation")

    operation_id = operation.data[0]["id"]

    # Update alert with operation_id
    execute_with_retry(get_supabase_client().table("alerts").update({
        "operation_id": operation_id,
        "status": "dispatched"
    }).eq("id", data.alert_id))

    # Create assignments for each responder
    for responder_id in data.responder_ids:
        execute_with_retry(get_supabase_client().table("operation_assignments").insert({
            "operation_id": operation_id,
            "responder_id": responder_id,
            "status": "pending",
            "created_at": datetime.now(timezone.utc).isoformat()
        }))

    return {
        "status": "operation created",
        "operation_id": operation_id
    }


@router.get("/active")
def get_active_operations(
    user_id: str = Header(..., alias="user-id")
):
    """Get all active operations for operator dashboard."""
    # Verify operator
    user = execute_with_retry(get_supabase_client().table("users").select("role").eq("id", user_id))
    if not user.data:
        raise HTTPException(status_code=401, detail="User not found")
    if user.data[0]["role"] != "operator":
        raise HTTPException(status_code=403, detail="Operators only")

    # Get active operations with assignments
    # Use explicit relationship hint to avoid ambiguity between operations.alert_id and alerts.operation_id
    operations = execute_with_retry(get_supabase_client().table("operations").select(
        "*, alert:alerts!operations_alert_id_fkey(*), assignments:operation_assignments(*, responder:users(id, username, last_lat, last_lng, last_seen))"
    ).in_("status", ["pending_dispatch", "active"]))

    return {"operations": operations.data}


@router.get("/pending")
def get_pending_assignments(
    user_id: str = Header(..., alias="user-id")
):
    """Responder gets their pending assignments."""
    # Verify responder
    user = execute_with_retry(get_supabase_client().table("users").select("role").eq("id", user_id))
    if not user.data:
        raise HTTPException(status_code=401, detail="User not found")

    role = user.data[0]["role"]
    if role not in ["responder", "operator", "civilian"]:
        # Allow any authenticated user, but we'll check if they're assigned
        pass

    # Get pending assignments for this responder
    # Use explicit relationship hint for alerts to avoid ambiguity
    assignments = execute_with_retry(get_supabase_client().table("operation_assignments").select(
        "*, operation:operations(*, alert:alerts!operations_alert_id_fkey(*, user:users(username, phone_number)))"
    ).eq("responder_id", user_id).eq("status", "pending"))

    return {"assignments": assignments.data}


@router.get("/my-active")
def get_my_active_assignment(
    user_id: str = Header(..., alias="user-id")
):
    """Responder gets their currently active assignment (accepted, en_route, on_scene)."""
    # Verify user exists
    user = execute_with_retry(get_supabase_client().table("users").select("id").eq("id", user_id))
    if not user.data:
        raise HTTPException(status_code=401, detail="User not found")

    # Get active assignment for this responder
    # Active statuses: accepted, en_route, on_scene
    assignment = execute_with_retry(get_supabase_client().table("operation_assignments").select(
        "*, operation:operations(*, alert:alerts!operations_alert_id_fkey(*, user:users(username, phone_number)))"
    ).eq("responder_id", user_id).in_("status", ["accepted", "en_route", "on_scene"]).order("created_at", desc=True).limit(1))

    return {"assignment": assignment.data[0] if assignment.data else None}


@router.get("/{operation_id}")
def get_operation(
    operation_id: str,
    user_id: str = Header(..., alias="user-id")
):
    """Get operation details with assignments."""
    # Verify user exists
    user = execute_with_retry(get_supabase_client().table("users").select("id").eq("id", user_id))
    if not user.data:
        raise HTTPException(status_code=401, detail="User not found")

    # Get operation
    # Use explicit relationship hint to avoid ambiguity
    operation = execute_with_retry(get_supabase_client().table("operations").select(
        "*, alert:alerts!operations_alert_id_fkey(*, user:users(username, phone_number)), assignments:operation_assignments(*, responder:users(id, username, last_lat, last_lng, last_seen))"
    ).eq("id", operation_id))

    if not operation.data:
        raise HTTPException(status_code=404, detail="Operation not found")

    return {"operation": operation.data[0]}


@router.post("/{operation_id}/cancel")
def cancel_operation(
    operation_id: str,
    user_id: str = Header(..., alias="user-id")
):
    """Operator cancels an operation."""
    # Verify operator
    user = execute_with_retry(get_supabase_client().table("users").select("role").eq("id", user_id))
    if not user.data:
        raise HTTPException(status_code=401, detail="User not found")
    if user.data[0]["role"] != "operator":
        raise HTTPException(status_code=403, detail="Operators only")

    # Get operation
    operation = execute_with_retry(get_supabase_client().table("operations").select("id, status, alert_id").eq("id", operation_id))
    if not operation.data:
        raise HTTPException(status_code=404, detail="Operation not found")

    op_data = operation.data[0]
    if op_data["status"] in ["completed", "cancelled"]:
        raise HTTPException(status_code=400, detail="Operation already finished")

    # Update operation status
    execute_with_retry(get_supabase_client().table("operations").update({
        "status": "cancelled",
        "completed_at": datetime.now(timezone.utc).isoformat()
    }).eq("id", operation_id))

    # Update assignments to cancelled/completed
    execute_with_retry(get_supabase_client().table("operation_assignments").update({
        "status": "completed"
    }).eq("operation_id", operation_id))

    # Update alert status back to active (so it can be reassigned)
    execute_with_retry(get_supabase_client().table("alerts").update({
        "status": "active",
        "operation_id": None
    }).eq("id", op_data["alert_id"]))

    return {"status": "operation cancelled"}


@router.post("/assignments/{assignment_id}/accept")
def accept_assignment(
    assignment_id: str,
    user_id: str = Header(..., alias="user-id")
):
    """Responder accepts an assignment."""
    # Verify user
    user = execute_with_retry(get_supabase_client().table("users").select("id").eq("id", user_id))
    if not user.data:
        raise HTTPException(status_code=401, detail="User not found")

    # Get assignment
    assignment = execute_with_retry(get_supabase_client().table("operation_assignments").select(
        "id, responder_id, status, operation_id"
    ).eq("id", assignment_id))

    if not assignment.data:
        raise HTTPException(status_code=404, detail="Assignment not found")

    assign_data = assignment.data[0]
    if assign_data["responder_id"] != user_id:
        raise HTTPException(status_code=403, detail="Not your assignment")

    if assign_data["status"] != "pending":
        raise HTTPException(status_code=400, detail=f"Assignment is {assign_data['status']}")

    # Update assignment
    execute_with_retry(get_supabase_client().table("operation_assignments").update({
        "status": "accepted",
        "responded_at": datetime.now(timezone.utc).isoformat()
    }).eq("id", assignment_id))

    # Get operation and update status to active
    operation = execute_with_retry(get_supabase_client().table("operations").select("id, status, alert_id").eq(
        "id", assign_data["operation_id"]
    ))

    if operation.data and operation.data[0]["status"] == "pending_dispatch":
        execute_with_retry(get_supabase_client().table("operations").update({
            "status": "active"
        }).eq("id", assign_data["operation_id"]))

        # Update alert status to show help is on the way
        alert_id = operation.data[0]["alert_id"]
        execute_with_retry(get_supabase_client().table("alerts").update({
            "status": "dispatched"
        }).eq("id", alert_id))

    return {"status": "assignment accepted"}


@router.post("/assignments/{assignment_id}/decline")
def decline_assignment(
    assignment_id: str,
    user_id: str = Header(..., alias="user-id")
):
    """Responder declines an assignment."""
    # Verify user
    user = execute_with_retry(get_supabase_client().table("users").select("id").eq("id", user_id))
    if not user.data:
        raise HTTPException(status_code=401, detail="User not found")

    # Get assignment
    assignment = execute_with_retry(get_supabase_client().table("operation_assignments").select(
        "id, responder_id, status, operation_id"
    ).eq("id", assignment_id))

    if not assignment.data:
        raise HTTPException(status_code=404, detail="Assignment not found")

    assign_data = assignment.data[0]
    if assign_data["responder_id"] != user_id:
        raise HTTPException(status_code=403, detail="Not your assignment")

    if assign_data["status"] != "pending":
        raise HTTPException(status_code=400, detail=f"Assignment is {assign_data['status']}")

    # Update assignment
    execute_with_retry(get_supabase_client().table("operation_assignments").update({
        "status": "declined",
        "responded_at": datetime.now(timezone.utc).isoformat()
    }).eq("id", assignment_id))

    # Check if all assignments are declined - if so, mark operation as failed
    operation_id = assign_data["operation_id"]
    remaining = execute_with_retry(get_supabase_client().table("operation_assignments").select("status").eq(
        "operation_id", operation_id
    ))

    all_declined = all(a["status"] == "declined" for a in remaining.data)
    if all_declined and remaining.data:
        execute_with_retry(get_supabase_client().table("operations").update({
            "status": "failed",
            "completed_at": datetime.now(timezone.utc).isoformat()
        }).eq("id", operation_id))

        # Reset alert status
        operation = execute_with_retry(get_supabase_client().table("operations").select("alert_id").eq("id", operation_id))
        if operation.data:
            execute_with_retry(get_supabase_client().table("alerts").update({
                "status": "active",
                "operation_id": None
            }).eq("id", operation.data[0]["alert_id"]))

    return {"status": "assignment declined"}


@router.patch("/assignments/{assignment_id}/status")
def update_assignment_status(
    assignment_id: str,
    data: UpdateAssignmentStatusRequest,
    user_id: str = Header(..., alias="user-id")
):
    """Responder updates their assignment status (en_route, on_scene, completed)."""
    valid_statuses = ["en_route", "on_scene", "completed"]
    if data.status not in valid_statuses:
        raise HTTPException(status_code=400, detail=f"Invalid status. Must be one of: {valid_statuses}")

    # Verify user
    user = execute_with_retry(get_supabase_client().table("users").select("id").eq("id", user_id))
    if not user.data:
        raise HTTPException(status_code=401, detail="User not found")

    # Get assignment
    assignment = execute_with_retry(get_supabase_client().table("operation_assignments").select(
        "id, responder_id, status, operation_id"
    ).eq("id", assignment_id))

    if not assignment.data:
        raise HTTPException(status_code=404, detail="Assignment not found")

    assign_data = assignment.data[0]
    if assign_data["responder_id"] != user_id:
        raise HTTPException(status_code=403, detail="Not your assignment")

    if assign_data["status"] == "declined":
        raise HTTPException(status_code=400, detail="Cannot update declined assignment")

    # Update assignment
    execute_with_retry(get_supabase_client().table("operation_assignments").update({
        "status": data.status
    }).eq("id", assignment_id))

    # If completed, check if all assignments are completed
    if data.status == "completed":
        operation_id = assign_data["operation_id"]
        all_assignments = execute_with_retry(get_supabase_client().table("operation_assignments").select("status").eq(
            "operation_id", operation_id
        ))

        all_done = all(a["status"] in ["completed", "declined"] for a in all_assignments.data)
        if all_done and all_assignments.data:
            execute_with_retry(get_supabase_client().table("operations").update({
                "status": "completed",
                "completed_at": datetime.now(timezone.utc).isoformat()
            }).eq("id", operation_id))

            # Update alert to resolved
            operation = execute_with_retry(get_supabase_client().table("operations").select("alert_id").eq("id", operation_id))
            if operation.data:
                execute_with_retry(get_supabase_client().table("alerts").update({
                    "status": "resolved",
                    "resolved_at": datetime.now(timezone.utc).isoformat()
                }).eq("id", operation.data[0]["alert_id"]))

    return {"status": "updated"}
