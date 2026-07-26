"""
Interactive Geospatial Analysis Dashboard - Backend
FastAPI application for geospatial data processing and urban planning
"""

from fastapi import FastAPI, HTTPException, Depends, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, Response
import uvicorn
import os
from dotenv import load_dotenv

# Note: Current architecture uses in-memory processing
# No database imports needed
from services.geospatial_service import GeospatialService
from services.ml_service import MLService
from services.disaster_service import DisasterService
from api.routes import geospatial, ml, disaster, upload, states, spatial_analysis

# Load environment variables
load_dotenv()

# Note: No database tables needed for in-memory architecture

# Initialize FastAPI app
app = FastAPI(
    title="Interactive Geospatial Analysis Dashboard API",
    description="Multi-State Spatial Analysis & Urban Planning API with Disaster Resilience Focus - In-Memory Processing Architecture",
    version="1.0.0"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(geospatial.router, prefix="/api/geospatial", tags=["geospatial"])
app.include_router(ml.router, prefix="/api/ml", tags=["machine-learning"])
app.include_router(disaster.router, prefix="/api/disaster", tags=["disaster-analysis"])
app.include_router(upload.router, prefix="/api/upload", tags=["data-upload"])
app.include_router(states.router, prefix="/api/states", tags=["states"])
app.include_router(spatial_analysis.router, prefix="/api/spatial", tags=["spatial-analysis"])

# Initialize services
geospatial_service = GeospatialService()
ml_service = MLService()
disaster_service = DisasterService()

@app.get("/")
async def root():
    """Root endpoint with API information"""
    return {
        "message": "Interactive Geospatial Analysis Dashboard API",
        "version": "1.0.0",
        "features": [
            "Geospatial data visualization",
            "Disaster risk assessment",
            "Urban planning optimization",
            "Machine learning predictions",
            "Uttarakhand disaster analysis"
        ]
    }

@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {"status": "healthy", "service": "geospatial-dashboard"}

@app.get("/favicon.ico", include_in_schema=False)
async def favicon():
    return Response(content=b"", media_type="image/x-icon")

if __name__ == "__main__":
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        log_level="info"
    )
