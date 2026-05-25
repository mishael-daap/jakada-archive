from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from auth import router as auth_router
from routers.location import router as location_router
from routers.alerts import router as alerts_router
from routers.crowd import router as crowd_router
from routers.users import router as users_router
from routers.responders import router as responders_router
from routers.operations import router as operations_router

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
     allow_origins=[
        # Local development
        "http://localhost:3000",
        "http://localhost:3001",
        # Mobile app
        "capacitor://localhost",
        "http://localhost",
        "https://localhost",
        # Production
        "https://jakada-server.onrender.com",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(location_router)
app.include_router(alerts_router)
app.include_router(crowd_router)
app.include_router(users_router)
app.include_router(responders_router)
app.include_router(operations_router)

@app.get("/.well-known/assetlinks.json")
def asset_links():
    return [{
        "relation": [
            "delegate_permission/common.handle_all_urls",
            "delegate_permission/common.get_login_creds"
        ],
        "target": {
            "namespace": "android_app",
            "package_name": "com.jakada.app",
            "sha256_cert_fingerprints": [
                "56:B4:19:7C:EC:01:EA:B6:EA:81:51:19:AF:C6:71:00:F4:90:8A:19:3C:0E:F8:63:BC:F7:01:5E:30:CC:1C:09"
            ]
        }
    }]

@app.get("/")
def read_root():
    return {"message": "Jakada Server Running"}

@app.get("/health")
def health_check():
    return {"status": "ok"}
