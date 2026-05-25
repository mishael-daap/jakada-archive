from dotenv import load_dotenv
import os

load_dotenv()

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_SERVICE_KEY = os.getenv("SUPABASE_SERVICE_KEY")
RP_ID = os.getenv("RP_ID")
RP_NAME = os.getenv("RP_NAME")
ORIGIN = os.getenv("ORIGIN")
ANDROID_ORIGIN = os.getenv("ANDROID_ORIGIN")

# Additional origins for testing
ALLOWED_ORIGINS = [
    "http://localhost:3000",
    "http://localhost:3001",
]