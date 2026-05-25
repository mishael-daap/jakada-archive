import uuid
import base64
import json
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from webauthn import (
    generate_registration_options,
    verify_registration_response,
    generate_authentication_options,
    verify_authentication_response,
)
from webauthn.helpers.structs import (
    AuthenticatorSelectionCriteria,
    UserVerificationRequirement,
    ResidentKeyRequirement,
)
from webauthn.helpers.cose import COSEAlgorithmIdentifier
from webauthn.helpers import base64url_to_bytes, options_to_json
from database import supabase
from config import RP_ID, RP_NAME, ORIGIN, ANDROID_ORIGIN, ALLOWED_ORIGINS

router = APIRouter(prefix="/auth", tags=["auth"])

# ----------- Schemas -----------

class RegisterBeginRequest(BaseModel):
    username: str
    phone_number: str

class RegisterCompleteRequest(BaseModel):
    username: str
    credential: dict

class LoginBeginRequest(BaseModel):
    username: str

class LoginCompleteRequest(BaseModel):
    username: str
    credential: dict

# ----------- Helpers -----------

def b64url_encode(data: bytes) -> str:
    return base64.urlsafe_b64encode(data).rstrip(b"=").decode()

# ----------- Register -----------

@router.post("/register/begin")
async def register_begin(data: RegisterBeginRequest):
    # Check if username already exists
    existing = supabase.table("users").select("*").eq("username", data.username).execute()
    if existing.data:
        raise HTTPException(status_code=400, detail="Username already taken")

    # Check if phone already exists
    existing_phone = supabase.table("users").select("*").eq("phone_number", data.phone_number).execute()
    if existing_phone.data:
        raise HTTPException(status_code=400, detail="Phone number already registered")

    # Create user
    user_id = str(uuid.uuid4())
    supabase.table("users").insert({
        "id": user_id,
        "username": data.username,
        "phone_number": data.phone_number,
    }).execute()

    # Generate registration options
    options = generate_registration_options(
        rp_id=RP_ID,
        rp_name=RP_NAME,
        user_id=user_id.encode(),
        user_name=data.username,
        user_display_name=data.username,
        authenticator_selection=AuthenticatorSelectionCriteria(
            user_verification=UserVerificationRequirement.REQUIRED,
            resident_key=ResidentKeyRequirement.PREFERRED,
        ),
        supported_pub_key_algs=[
            COSEAlgorithmIdentifier.ECDSA_SHA_256,
            COSEAlgorithmIdentifier.RSASSA_PKCS1_v1_5_SHA_256,
        ],
    )

    # Store challenge as base64url string
    challenge_b64 = b64url_encode(options.challenge)

    # Delete any existing challenge for this user first
    supabase.table("challenges").delete().eq("user_id", user_id).execute()

    # Save new challenge
    supabase.table("challenges").insert({
        "user_id": user_id,
        "challenge": challenge_b64,
    }).execute()

    return json.loads(options_to_json(options))


@router.post("/register/complete")
async def register_complete(data: RegisterCompleteRequest):
    # Get user by username
    user_result = supabase.table("users").select("*").eq("username", data.username).execute()
    if not user_result.data:
        raise HTTPException(status_code=404, detail="User not found")
    user = user_result.data[0]

    # Get challenge
    challenge_row = supabase.table("challenges").select("*").eq("user_id", user["id"]).execute()
    if not challenge_row.data:
        raise HTTPException(status_code=400, detail="Challenge not found or expired")

    expected_challenge = base64url_to_bytes(challenge_row.data[0]["challenge"])

    # Verify registration - accept multiple origins for testing
    try:
        expected_origins = [ORIGIN, ANDROID_ORIGIN] + ALLOWED_ORIGINS
        verification = verify_registration_response(
            credential=data.credential,
            expected_challenge=expected_challenge,
            expected_rp_id=RP_ID,
            expected_origin=expected_origins,
        )
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

    # Save credential
    supabase.table("credentials").insert({
        "user_id": user["id"],
        "credential_id": b64url_encode(verification.credential_id),
        "public_key": b64url_encode(verification.credential_public_key),
        "sign_count": verification.sign_count,
    }).execute()

    # Delete used challenge
    supabase.table("challenges").delete().eq("user_id", user["id"]).execute()

    return {"status": "registration complete", "user_id": user["id"]}


# ----------- Login -----------

@router.post("/login/begin")
async def login_begin(data: LoginBeginRequest):
    # Get user by username
    user_result = supabase.table("users").select("*").eq("username", data.username).execute()
    if not user_result.data:
        raise HTTPException(status_code=404, detail="User not found")
    user = user_result.data[0]

    # Get user's credentials
    creds = supabase.table("credentials").select("*").eq("user_id", user["id"]).execute()
    if not creds.data:
        raise HTTPException(status_code=400, detail="No credentials registered")

    options = generate_authentication_options(
        rp_id=RP_ID,
        user_verification=UserVerificationRequirement.REQUIRED,
    )

    challenge_b64 = b64url_encode(options.challenge)

    # Delete any existing challenge for this user first
    supabase.table("challenges").delete().eq("user_id", user["id"]).execute()

    # Save new challenge
    supabase.table("challenges").insert({
        "user_id": user["id"],
        "challenge": challenge_b64,
    }).execute()

    options_dict = json.loads(options_to_json(options))
    options_dict["allowCredentials"] = [
        {"type": "public-key", "id": c["credential_id"]}
        for c in creds.data
    ]
    return options_dict


@router.post("/login/complete")
async def login_complete(data: LoginCompleteRequest):
    # Get user by username
    user_result = supabase.table("users").select("*").eq("username", data.username).execute()
    if not user_result.data:
        raise HTTPException(status_code=404, detail="User not found")
    user = user_result.data[0]

    # Get challenge
    challenge_row = supabase.table("challenges").select("*").eq("user_id", user["id"]).execute()
    if not challenge_row.data:
        raise HTTPException(status_code=400, detail="Challenge not found or expired")

    expected_challenge = base64url_to_bytes(challenge_row.data[0]["challenge"])

    # Get credential
    credential_id = data.credential.get("id")
    cred_row = supabase.table("credentials").select("*").eq("credential_id", credential_id).execute()
    if not cred_row.data:
        raise HTTPException(status_code=400, detail="Credential not found")
    cred = cred_row.data[0]

    # Verify authentication - accept multiple origins for testing
    try:
        expected_origins = [ORIGIN, ANDROID_ORIGIN] + ALLOWED_ORIGINS
        verification = verify_authentication_response(
            credential=data.credential,
            expected_challenge=expected_challenge,
            expected_rp_id=RP_ID,
            expected_origin=expected_origins,
            credential_public_key=base64url_to_bytes(cred["public_key"]),
            credential_current_sign_count=cred["sign_count"],
        )
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

    # Update sign count
    supabase.table("credentials").update({
        "sign_count": verification.new_sign_count
    }).eq("credential_id", credential_id).execute()

    # Delete used challenge
    supabase.table("challenges").delete().eq("user_id", user["id"]).execute()

    return {"status": "login complete", "user_id": user["id"]}