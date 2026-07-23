from fastapi import APIRouter, HTTPException
from models.schemas import AIRequest, AIResponse, FactRequest, FactResponse, MissionRequest, MissionResponse
from services.ai_analysis import analyze_with_ai, generate_fact, generate_mission
import logging

router = APIRouter(tags=["Cryptographer AI"])
logger = logging.getLogger(__name__)

@router.post("/cryptographer", response_model=AIResponse)
async def analyze_input(request: AIRequest):
    try:
        result = await analyze_with_ai(request.type, request.data, request.beginner_mode)
        return AIResponse(**result)
    except Exception as e:
        logger.error(f"AI analysis failed: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to communicate with Cryptographer AI")

@router.post("/fact", response_model=FactResponse)
async def get_fact(request: FactRequest):
    try:
        result = await generate_fact(request.action, request.cipher, request.beginner_mode)
        return FactResponse(**result)
    except Exception as e:
        logger.error(f"Fact generation failed: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to generate fact")

@router.post("/mission", response_model=MissionResponse)
async def get_mission(request: MissionRequest):
    try:
        result = await generate_mission(request.topic, request.difficulty, request.beginner_mode)
        return MissionResponse(**result)
    except Exception as e:
        logger.error(f"Mission generation failed: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to generate mission")
