from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import subprocess
import json
import os

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ProofPayload(BaseModel):
    proof: dict
    publicSignals: list

@app.post("/api/verify")
def verify_age(payload: ProofPayload):
    with open("temp_proof.json", "w") as f:
        json.dump(payload.proof, f)
    with open("temp_public.json", "w") as f:
        json.dump(payload.publicSignals, f)

    try:
        result = subprocess.run(
            ["npx", "snarkjs", "groth16", "verify", "verification_key.json", "temp_public.json", "temp_proof.json"],
            capture_output=True,
            text=True
        )

        if "OK" in result.stdout:
            return {"status": "success", "message": "✅ 検証成功: あなたは20歳以上です。データは安全に証明されました！"}
        else:
            return {"status": "error", "message": "❌ 検証失敗: 不正な証明です。"}

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
        
    finally:
        if os.path.exists("temp_proof.json"): os.remove("temp_proof.json")
        if os.path.exists("temp_public.json"): os.remove("temp_public.json")