from fastapi import APIRouter, HTTPException, UploadFile, File, Form, Response
from fastapi.responses import Response
from typing import Optional
from services import stego_engine

router = APIRouter(tags=["Steganography"])

@router.post("/embed")
async def embed(file: UploadFile = File(...), message: str = Form(...)):
    try:
        image_bytes = await file.read()
        res = stego_engine.lsb_embed(image_bytes, message)
        
        return Response(
            content=res["image_bytes"], 
            media_type="image/png",
            headers={
                "x-bits-used": str(res["bits_used"]),
                "x-capacity": str(res["capacity"]),
                "x-pixels-modified": str(res["pixels_modified"])
            }
        )
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/extract")
async def extract(file: UploadFile = File(...)):
    try:
        image_bytes = await file.read()
        res = stego_engine.lsb_extract(image_bytes)
        return res
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/histogram")
async def histogram(file: UploadFile = File(...)):
    try:
        image_bytes = await file.read()
        res = stego_engine.image_histogram(image_bytes)
        return res
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
