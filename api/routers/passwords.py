from fastapi import APIRouter, HTTPException
from models.schemas import PasswordRequest, PasswordResponse, PasswordEntropyResponse, PasswordEstimationResponse
from services import password_engine

router = APIRouter(tags=["Passwords"])

@router.post("/password-strength", response_model=PasswordResponse)
async def check_password_strength(req: PasswordRequest):
    try:
        return password_engine.analyze_password(req.password)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/password-entropy", response_model=PasswordEntropyResponse)
async def check_password_entropy(req: PasswordRequest):
    try:
        return password_engine.calculate_entropy(req.password)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/password-estimation", response_model=PasswordEstimationResponse)
async def check_password_estimation(req: PasswordRequest):
    try:
        return password_engine.estimate_crack_time(req.password)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
