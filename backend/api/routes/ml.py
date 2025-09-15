"""
Machine Learning API routes
Handles ML model training and predictions
"""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Dict, Any, Optional
from pydantic import BaseModel

from database import get_db
from services.ml_service import MLService
from models import MLModel, UrbanPlanningRecommendation

router = APIRouter()
ml_service = MLService()

class PredictionRequest(BaseModel):
    features: Dict[str, float]

class TrainingRequest(BaseModel):
    model_type: str
    num_samples: int = 1000

@router.post("/train/flood-prediction")
async def train_flood_prediction_model(request: TrainingRequest):
    """Train flood prediction model"""
    try:
        if request.model_type != "flood_prediction":
            raise HTTPException(status_code=400, detail="Invalid model type for flood prediction")
        
        # Generate sample training data
        training_data = ml_service.generate_sample_training_data(request.num_samples)
        
        # Train model
        result = ml_service.train_flood_prediction_model(training_data)
        
        return {
            "message": "Flood prediction model trained successfully",
            "result": result
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/train/hospital-location")
async def train_hospital_location_model(request: TrainingRequest):
    """Train hospital location recommendation model"""
    try:
        if request.model_type != "hospital_location":
            raise HTTPException(status_code=400, detail="Invalid model type for hospital location")
        
        # Generate sample training data
        training_data = ml_service.generate_sample_training_data(request.num_samples)
        
        # Train model
        result = ml_service.train_hospital_location_model(training_data)
        
        return {
            "message": "Hospital location model trained successfully",
            "result": result
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/predict/flood-risk")
async def predict_flood_risk(request: PredictionRequest):
    """Predict flood risk using trained model"""
    try:
        prediction = ml_service.predict_flood_risk(request.features)
        
        return {
            "prediction": prediction,
            "features_used": request.features
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/recommend/hospital-location")
async def recommend_hospital_location(request: PredictionRequest):
    """Recommend hospital location using trained model"""
    try:
        recommendation = ml_service.recommend_hospital_location(request.features)
        
        return {
            "recommendation": recommendation,
            "features_used": request.features
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/models")
async def get_models(db: Session = Depends(get_db)):
    """Get all trained models"""
    try:
        models = db.query(MLModel).filter(MLModel.is_active == True).all()
        
        return {
            "models": [
                {
                    "id": model.id,
                    "name": model.name,
                    "model_type": model.model_type,
                    "accuracy": model.accuracy,
                    "training_date": model.training_date.isoformat(),
                    "parameters": model.parameters
                }
                for model in models
            ]
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/models/{model_type}/performance")
async def get_model_performance(model_type: str):
    """Get performance metrics for a specific model"""
    try:
        performance = ml_service.get_model_performance(model_type)
        return performance
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/recommendations/urban-planning")
async def get_urban_planning_recommendations(
    limit: int = 100,
    offset: int = 0,
    recommendation_type: Optional[str] = None,
    db: Session = Depends(get_db)
):
    """Get urban planning recommendations"""
    try:
        query = db.query(UrbanPlanningRecommendation)
        
        if recommendation_type:
            query = query.filter(UrbanPlanningRecommendation.recommendation_type == recommendation_type)
        
        recommendations = query.offset(offset).limit(limit).all()
        
        return {
            "recommendations": [
                {
                    "id": rec.id,
                    "recommendation_type": rec.recommendation_type,
                    "location_name": rec.location_name,
                    "latitude": rec.latitude,
                    "longitude": rec.longitude,
                    "priority_score": rec.priority_score,
                    "population_served": rec.population_served,
                    "accessibility_score": rec.accessibility_score,
                    "disaster_resilience_score": rec.disaster_resilience_score,
                    "cost_estimate": rec.cost_estimate,
                    "justification": rec.justification,
                    "created_at": rec.created_at.isoformat()
                }
                for rec in recommendations
            ],
            "total": query.count()
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/generate-recommendations")
async def generate_urban_planning_recommendations(
    location_name: str,
    latitude: float,
    longitude: float,
    population_density: float,
    disaster_risk: float,
    db: Session = Depends(get_db)
):
    """Generate urban planning recommendations for a location"""
    try:
        # Calculate priority score based on various factors
        priority_score = min(1.0, (population_density / 1000) * 0.4 + (1 - disaster_risk) * 0.6)
        accessibility_score = min(1.0, 0.7 + (population_density / 2000) * 0.3)
        disaster_resilience_score = 1 - disaster_risk
        
        # Generate recommendations for different facility types
        recommendations = []
        
        # Hospital recommendation
        if priority_score > 0.6:
            hospital_rec = UrbanPlanningRecommendation(
                recommendation_type="hospital",
                location_name=f"{location_name} Hospital",
                latitude=latitude,
                longitude=longitude,
                priority_score=priority_score,
                population_served=int(population_density * 0.1),
                accessibility_score=accessibility_score,
                disaster_resilience_score=disaster_resilience_score,
                cost_estimate=50000000,  # 50M INR
                justification=f"High priority location for hospital based on population density ({population_density:.0f}) and disaster risk ({disaster_risk:.2f})"
            )
            db.add(hospital_rec)
            recommendations.append("hospital")
        
        # School recommendation
        if priority_score > 0.4:
            school_rec = UrbanPlanningRecommendation(
                recommendation_type="school",
                location_name=f"{location_name} School",
                latitude=latitude + 0.001,  # Slightly offset
                longitude=longitude + 0.001,
                priority_score=priority_score * 0.8,
                population_served=int(population_density * 0.05),
                accessibility_score=accessibility_score,
                disaster_resilience_score=disaster_resilience_score,
                cost_estimate=20000000,  # 20M INR
                justification=f"Educational facility needed for growing population ({population_density:.0f})"
            )
            db.add(school_rec)
            recommendations.append("school")
        
        # Evacuation center recommendation
        if disaster_risk > 0.5:
            evacuation_rec = UrbanPlanningRecommendation(
                recommendation_type="evacuation_center",
                location_name=f"{location_name} Evacuation Center",
                latitude=latitude - 0.001,  # Slightly offset
                longitude=longitude - 0.001,
                priority_score=disaster_risk,
                population_served=int(population_density * 0.2),
                accessibility_score=accessibility_score,
                disaster_resilience_score=disaster_resilience_score,
                cost_estimate=30000000,  # 30M INR
                justification=f"Critical evacuation center needed due to high disaster risk ({disaster_risk:.2f})"
            )
            db.add(evacuation_rec)
            recommendations.append("evacuation_center")
        
        db.commit()
        
        return {
            "message": "Urban planning recommendations generated successfully",
            "recommendations_created": recommendations,
            "location": {
                "name": location_name,
                "latitude": latitude,
                "longitude": longitude,
                "priority_score": priority_score
            }
        }
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/sample-data")
async def get_sample_training_data(num_samples: int = 100):
    """Get sample training data for model development"""
    try:
        sample_data = ml_service.generate_sample_training_data(num_samples)
        return {
            "sample_data": sample_data.to_dict('records'),
            "num_samples": num_samples,
            "columns": list(sample_data.columns)
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
