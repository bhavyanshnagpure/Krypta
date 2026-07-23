from fastapi import APIRouter, HTTPException
from models.schemas import FrequencyRequest, FrequencyResponse, ChiSquareRequest, ChiSquareResponse, HillClimbRequest, HillClimbResponse
from services import analysis_engine

router = APIRouter(tags=["Cryptanalysis"])

@router.post("/frequency-analysis", response_model=FrequencyResponse)
async def analyze_frequency(req: FrequencyRequest):
    try:
        return analysis_engine.frequency_analysis(req.text)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/chisquare", response_model=ChiSquareResponse)
async def analyze_chisquare(req: ChiSquareRequest):
    try:
        return analysis_engine.chi_square_test(req.text)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/hill-climb", response_model=HillClimbResponse)
async def analyze_hill_climb(req: HillClimbRequest):
    try:
        return analysis_engine.hill_climb_attack(req.ciphertext, req.max_iterations)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/dictionary-attack")
async def analyze_dictionary(req: FrequencyRequest):
    try:
        return analysis_engine.dictionary_attack_caesar(req.text)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/pattern-analysis")
async def analyze_patterns(req: FrequencyRequest):
    try:
        return analysis_engine.pattern_analysis(req.text)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
