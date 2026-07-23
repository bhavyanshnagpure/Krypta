from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
import os
import sys

sys.path.append(os.path.dirname(os.path.abspath(__file__)))
load_dotenv()

app = FastAPI(
    title="Krypta API",
    description="Interactive Cryptography Mathematical Modeling Platform",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

from routers import ciphers, analysis, passwords, ai, stego

app.include_router(ciphers.router, prefix="/api")
app.include_router(analysis.router, prefix="/api")
app.include_router(passwords.router, prefix="/api")
app.include_router(ai.router, prefix="/api")
app.include_router(stego.router, prefix="/api/stego")

# Vercel strips the /api folder path from the ASGI request path
app.include_router(ciphers.router)
app.include_router(analysis.router)
app.include_router(passwords.router)
app.include_router(ai.router)
app.include_router(stego.router, prefix="/stego")

@app.get("/health")
async def health_check():
    return {"status": "ok", "service": "krypta-api"}
