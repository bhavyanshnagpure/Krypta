from fastapi import APIRouter, HTTPException
from models.schemas import CipherRequest, CipherResponse
from services import crypt_engine

router = APIRouter(tags=["Ciphers"])

@router.post("/encrypt", response_model=CipherResponse)
async def encrypt(req: CipherRequest):
    try:
        cipher = req.cipher.lower()
        if cipher == "caesar":
            key = int(req.key)
            res = crypt_engine.caesar_encrypt(req.text, key)
            return CipherResponse(result=res["ciphertext"], steps=res["steps"], key_info=res.get("key_info", {}))
        elif cipher == "vigenere":
            res = crypt_engine.vigenere_encrypt(req.text, str(req.key))
            return CipherResponse(result=res["ciphertext"], steps=res["steps"], key_info=res.get("key_info", {}))
        else:
            raise HTTPException(status_code=400, detail="Unknown cipher type")
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/decrypt", response_model=CipherResponse)
async def decrypt(req: CipherRequest):
    try:
        cipher = req.cipher.lower()
        if cipher == "caesar":
            key = int(req.key)
            res = crypt_engine.caesar_decrypt(req.text, key)
            return CipherResponse(result=res["plaintext"], steps=res["steps"], key_info=res.get("key_info", {}))
        elif cipher == "vigenere":
            res = crypt_engine.vigenere_decrypt(req.text, str(req.key))
            return CipherResponse(result=res["plaintext"], steps=res["steps"], key_info=res.get("key_info", {}))
        else:
            raise HTTPException(status_code=400, detail="Unknown cipher type")
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
