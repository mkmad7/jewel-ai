#!/usr/bin/env python3
"""
Jewel AI Backend - FastAPI proxy server for Ollama integration
"""
import asyncio
import json
import os
from contextlib import asynccontextmanager
from typing import Optional

import httpx
from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

# Configuration
OLLAMA_HOST = os.getenv("OLLAMA_HOST", "http://localhost:11434")
OLLAMA_MODEL = os.getenv("OLLAMA_MODEL", "llama2")
API_PORT = int(os.getenv("API_PORT", "8000"))

# Design templates for response parsing
JEWELRY_TYPES = ["ring", "necklace", "bracelet", "earring", "pendant"]
MATERIALS = ["gold", "silver", "platinum", "rose-gold", "titanium"]
GEMSTONES = {
    "ruby": "#ff6b6b",
    "sapphire": "#4f46e5", 
    "emerald": "#22c55e",
    "diamond": "#e5e5e5",
    "amethyst": "#8b5cf6",
    "opal": "#f59e0b",
    "pearl": "#fef3c7",
    "garnet": "#991b1b",
    "topaz": "#3b82f6",
}


class DesignParameter(BaseModel):
    id: str
    name: str
    type: str
    value: str | float | bool


class GenerationRequest(BaseModel):
    prompt: str
    parameters: list[DesignParameter]


class GenerationResponse(BaseModel):
    success: bool = True
    design: dict
    message: str = "Design generated successfully"


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Lifespan handler for startup/shutdown"""
    print(f"🏠 Jewel AI Backend starting up")
    print(f"   Ollama host: {OLLAMA_HOST}")
    print(f"   Model: {OLLAMA_MODEL}")
    yield
    print("🛑 Shutting down")


app = FastAPI(
    title="Jewel AI API",
    description="AI-powered jewelry design generation backend",
    version="0.1.0",
    lifespan=lifespan,
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
async def root():
    return {
        "name": "Jewel AI API",
        "version": "0.1.0",
        "status": "running",
        "ollama_host": OLLAMA_HOST,
        "model": OLLAMA_MODEL,
    }


@app.get("/health")
async def health():
    """Health check endpoint"""
    ollama_ok = False
    try:
        async with httpx.AsyncClient() as client:
            resp = await client.get(f"{OLLAMA_HOST}/api/tags", timeout=5)
            ollama_ok = resp.status_code == 200
    except Exception:
        pass

    return {
        "status": "healthy",
        "ollama_connected": ollama_ok,
    }


async def call_ollama(prompt: str) -> str:
    """Call Ollama API to generate design description"""
    
    enrichment = f"""Analyze this jewelry design request and describe:
1. The jewelry type (ring, necklace, bracelet, earring, or pendant)
2. Primary material (gold, silver, platinum, rose-gold, titanium)
3. Main gemstone type if mentioned
4. Overall style (vintage, modern, elegant, minimal, etc.)

Request: {prompt}

Respond in JSON format with keys: type, material, gemstone, style"""

    async with httpx.AsyncClient() as client:
        try:
            resp = await client.post(
                f"{OLLAMA_HOST}/api/generate",
                json={
                    "model": OLLAMA_MODEL,
                    "prompt": enrichment,
                    "stream": False,
                },
                timeout=60,
            )
            resp.raise_for_status()
            data = resp.json()
            return data.get("response", "")
        except httpx.TimeoutException:
            raise HTTPException(status_code=504, detail="Ollama request timed out")
        except httpx.ConnectError:
            raise HTTPException(status_code=503, detail="Cannot connect to Ollama")
        except Exception as e:
            raise HTTPException(status_code=500, detail=f"Ollama error: {str(e)}")


def parse_design_response(response: str, user_params: list[DesignParameter]) -> dict:
    """Parse AI response and merge with user parameters"""
    
    # Try to extract JSON from response
    design = {
        "geometry": "ring",
        "material": "gold", 
        "color": "#8b5cf6",
        "description": "",
    }
    
    # Extract from user parameters first
    for param in user_params:
        if param.id == "type" and param.value:
            design["geometry"] = str(param.value).lower()
        elif param.id == "material" and param.value:
            design["material"] = str(param.value).lower()
        elif param.id == "color" and param.value:
            design["color"] = str(param.value)
    
    # Try to parse AI response for additional context
    try:
        # Look for JSON block
        json_start = response.find("{")
        json_end = response.rfind("}") + 1
        if json_start >= 0 and json_end > json_start:
            ai_data = json.loads(response[json_start:json_end])
            
            # Merge AI insights if user didn't specify
            if "type" in ai_data:
                ai_type = ai_data["type"].lower().strip()
                if ai_type in JEWELRY_TYPES:
                    # Only override if user used default
                    if design["geometry"] == "ring":
                        design["geometry"] = ai_type
            
            if "material" in ai_data:
                ai_mat = ai_data["material"].lower().strip().replace(" ", "-")
                if ai_mat in MATERIALS:
                    if design["material"] == "gold":
                        design["material"] = ai_mat
                        
    except json.JSONDecodeError:
        # Non-JSON response - try keyword extraction
        resp_lower = response.lower()
        
        for jtype in JEWELRY_TYPES:
            if jtype in resp_lower and design["geometry"] == "ring":
                design["geometry"] = jtype
                break
                
        for mat in MATERIALS:
            if mat in resp_lower and design["material"] == "gold":
                design["material"] = mat
                break
    
    design["description"] = response[:200]
    return design


@app.post("/api/generate", response_model=GenerationResponse)
async def generate_design(request: GenerationRequest):
    """Generate a jewelry design using AI"""
    
    if not request.prompt.strip():
        raise HTTPException(status_code=400, detail="Prompt cannot be empty")
    
    try:
        # Call Ollama
        ai_response = await call_ollama(request.prompt)
        
        # Parse and structure the design
        design = parse_design_response(ai_response, request.parameters)
        
        return GenerationResponse(
            success=True,
            design=design,
            message="Design generated successfully"
        )
        
    except HTTPException:
        raise
    except Exception as e:
        # Fallback to manual parameter-based design
        for param in request.parameters:
            if param.id == "type":
                geometry = param.value
            elif param.id == "material":
                material = param.value
            elif param.id == "color":
                color = param.value
        
        return GenerationResponse(
            success=True,
            design={
                "geometry": geometry or "ring",
                "material": material or "gold",
                "color": color or "#8b5cf6",
                "description": "Custom design",
                "fallback": True
            },
            message="Design created from parameters (AI service unavailable)"
        )


@app.post("/api/chat")
async def chat_with_designer(request: Request):
    """Chat endpoint for design assistance"""
    body = await request.json()
    message = body.get("message", "")
    
    if not message:
        raise HTTPException(status_code=400, detail="Message cannot be empty")
    
    context = """You are Jewel AI, an expert jewelry designer assistant. 
Help users design beautiful jewelry pieces. Be creative and professional.
Keep responses concise (under 3 sentences)."""

    prompt = f"{context}\n\nUser: {message}\nJewel AI:"
    
    try:
        async with httpx.AsyncClient() as client:
            resp = await client.post(
                f"{OLLAMA_HOST}/api/generate",
                json={
                    "model": OLLAMA_MODEL,
                    "prompt": prompt,
                    "stream": False,
                },
                timeout=30,
            )
            resp.raise_for_status()
            data = resp.json()
            
        return {
            "response": data.get("response", "I'd be happy to help you design something beautiful!"),
            "suggestions": ["Add gemstones", "Change material", "Adjust size"]
        }
    except Exception:
        return {
            "response": "I'm here to help you create beautiful jewelry! Try describing what you'd like to design.",
            "suggestions": ["Describe a ring", "Design a necklace", "Create earrings"]
        }


@app.get("/api/models")
async def list_models():
    """List available Ollama models"""
    try:
        async with httpx.AsyncClient() as client:
            resp = await client.get(f"{OLLAMA_HOST}/api/tags", timeout=5)
            resp.raise_for_status()
            data = resp.json()
            return {
                "models": [m.get("name") for m in data.get("models", [])],
                "current": OLLAMA_MODEL
            }
    except Exception as e:
        return {
            "models": [],
            "current": OLLAMA_MODEL,
            "error": str(e)
        }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=API_PORT)