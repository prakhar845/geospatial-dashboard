"""
Disaster analysis API routes
Handles disaster risk assessment and emergency planning
"""

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Dict, Any, Optional
from pydantic import BaseModel

from database import get_db
from services.disaster_service import DisasterService
from models import DisasterEvent, RiskAssessment

router = APIRouter()
disaster_service = DisasterService()

class RiskAssessmentRequest(BaseModel):
    latitude: float
    longitude: float
    elevation: float
    slope: float
    population_density: float
    soil_type: str = "clay"

class EvacuationCenterRequest(BaseModel):
    affected_area_bounds: Dict[str, float]
    population_density: float

@router.get("/events")
async def get_disaster_events(
    event_type: Optional[str] = None,
    state: Optional[str] = None,
    district: Optional[str] = None,
    db: Session = Depends(get_db)
):
    """Get disaster events with optional filtering"""
    try:
        query = db.query(DisasterEvent)
        
        if event_type:
            query = query.filter(DisasterEvent.event_type == event_type)
        if state:
            query = query.filter(DisasterEvent.state == state)
        if district:
            query = query.filter(DisasterEvent.district == district)
        
        events = query.order_by(DisasterEvent.event_date.desc()).all()
        
        return {
            "events": [
                {
                    "id": event.id,
                    "event_type": event.event_type,
                    "location": event.location,
                    "state": event.state,
                    "district": event.district,
                    "latitude": event.latitude,
                    "longitude": event.longitude,
                    "severity": event.severity,
                    "casualties": event.casualties,
                    "affected_population": event.affected_population,
                    "economic_loss": event.economic_loss,
                    "event_date": event.event_date.isoformat(),
                    "description": event.description
                }
                for event in events
            ]
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/events/uttarakhand")
async def get_uttarakhand_disasters():
    """Get Uttarakhand disaster events from sample data"""
    try:
        disasters = disaster_service.uttarakhand_disasters
        return {
            "events": disasters.to_dict('records')
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/risk-assessment")
async def assess_risk(request: RiskAssessmentRequest):
    """Perform comprehensive risk assessment for a location"""
    try:
        assessment = disaster_service.get_comprehensive_risk_assessment(
            latitude=request.latitude,
            longitude=request.longitude,
            elevation=request.elevation,
            slope=request.slope,
            population_density=request.population_density,
            soil_type=request.soil_type
        )
        
        return assessment
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/risk-assessment/{latitude}/{longitude}")
async def assess_risk_by_coordinates(
    latitude: float,
    longitude: float,
    elevation: float = 1000,
    slope: float = 15,
    population_density: float = 500,
    soil_type: str = "clay"
):
    """Perform risk assessment using coordinates"""
    try:
        assessment = disaster_service.get_comprehensive_risk_assessment(
            latitude=latitude,
            longitude=longitude,
            elevation=elevation,
            slope=slope,
            population_density=population_density,
            soil_type=soil_type
        )
        
        return assessment
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/evacuation-centers")
async def get_evacuation_centers(request: EvacuationCenterRequest):
    """Get recommended evacuation centers for affected area"""
    try:
        centers = disaster_service.get_evacuation_centers(
            affected_area_bounds=request.affected_area_bounds,
            population_density=request.population_density
        )
        
        return {
            "evacuation_centers": centers,
            "total_capacity": sum(center['capacity'] for center in centers),
            "affected_area_bounds": request.affected_area_bounds
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/flood-risk/{latitude}/{longitude}")
async def assess_flood_risk(
    latitude: float,
    longitude: float,
    elevation: float = 1000,
    population_density: float = 500
):
    """Assess flood risk for specific coordinates"""
    try:
        risk_assessment = disaster_service.assess_flood_risk(
            latitude=latitude,
            longitude=longitude,
            elevation=elevation,
            population_density=population_density
        )
        
        return risk_assessment
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/cloudburst-risk/{latitude}/{longitude}")
async def assess_cloudburst_risk(
    latitude: float,
    longitude: float,
    elevation: float = 1000,
    slope: float = 15
):
    """Assess cloudburst risk for specific coordinates"""
    try:
        risk_assessment = disaster_service.assess_cloudburst_risk(
            latitude=latitude,
            longitude=longitude,
            elevation=elevation,
            slope=slope
        )
        
        return risk_assessment
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/landslide-risk/{latitude}/{longitude}")
async def assess_landslide_risk(
    latitude: float,
    longitude: float,
    elevation: float = 1000,
    slope: float = 15,
    soil_type: str = "clay"
):
    """Assess landslide risk for specific coordinates"""
    try:
        risk_assessment = disaster_service.assess_landslide_risk(
            latitude=latitude,
            longitude=longitude,
            elevation=elevation,
            slope=slope,
            soil_type=soil_type
        )
        
        return risk_assessment
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/risk-assessments")
async def get_risk_assessments(
    limit: int = 100,
    offset: int = 0,
    db: Session = Depends(get_db)
):
    """Get stored risk assessments"""
    try:
        assessments = db.query(RiskAssessment).offset(offset).limit(limit).all()
        
        return {
            "assessments": [
                {
                    "id": assessment.id,
                    "location_name": assessment.location_name,
                    "latitude": assessment.latitude,
                    "longitude": assessment.longitude,
                    "flood_risk": assessment.flood_risk,
                    "cloudburst_risk": assessment.cloudburst_risk,
                    "landslide_risk": assessment.landslide_risk,
                    "overall_risk": assessment.overall_risk,
                    "population_density": assessment.population_density,
                    "infrastructure_density": assessment.infrastructure_density,
                    "elevation": assessment.elevation,
                    "created_at": assessment.created_at.isoformat()
                }
                for assessment in assessments
            ],
            "total": db.query(RiskAssessment).count()
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/disaster-statistics")
async def get_disaster_statistics():
    """Get disaster statistics and insights"""
    try:
        disasters = disaster_service.uttarakhand_disasters
        
        # Calculate statistics
        total_casualties = disasters['casualties'].sum()
        total_affected = disasters['affected_population'].sum()
        total_economic_loss = disasters['economic_loss'].sum()
        
        # Event type distribution
        event_type_counts = disasters['event_type'].value_counts().to_dict()
        
        # Severity distribution
        severity_counts = disasters['severity'].value_counts().to_dict()
        
        # District-wise impact
        district_impact = disasters.groupby('district').agg({
            'casualties': 'sum',
            'affected_population': 'sum',
            'economic_loss': 'sum'
        }).to_dict('index')
        
        return {
            "total_casualties": int(total_casualties),
            "total_affected_population": int(total_affected),
            "total_economic_loss": float(total_economic_loss),
            "event_type_distribution": event_type_counts,
            "severity_distribution": severity_counts,
            "district_impact": district_impact,
            "total_events": len(disasters)
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
