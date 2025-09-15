"""
SQLAlchemy models for the geospatial dashboard
"""

from sqlalchemy import Column, Integer, String, Float, Text, DateTime, Boolean, ForeignKey
from sqlalchemy.orm import relationship
from database import Base
from datetime import datetime

class GeospatialDataset(Base):
    """Model for storing geospatial datasets"""
    __tablename__ = "geospatial_datasets"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    description = Column(Text)
    file_path = Column(String(500), nullable=False)
    file_type = Column(String(50), nullable=False)  # shp, geojson, csv, etc.
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    is_active = Column(Boolean, default=True)
    
    # Relationships
    layers = relationship("MapLayer", back_populates="dataset")

class MapLayer(Base):
    """Model for map layers"""
    __tablename__ = "map_layers"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    description = Column(Text)
    dataset_id = Column(Integer, ForeignKey("geospatial_datasets.id"))
    layer_type = Column(String(50), nullable=False)  # population, traffic, amenities, etc.
    style_config = Column(Text)  # JSON string for styling
    is_visible = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    dataset = relationship("GeospatialDataset", back_populates="layers")

class DisasterEvent(Base):
    """Model for disaster events (floods, cloudbursts, etc.)"""
    __tablename__ = "disaster_events"
    
    id = Column(Integer, primary_key=True, index=True)
    event_type = Column(String(100), nullable=False)  # flood, cloudburst, landslide
    location = Column(String(255), nullable=False)
    state = Column(String(100), nullable=False)
    district = Column(String(100), nullable=False)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    severity = Column(String(50), nullable=False)  # low, medium, high, critical
    casualties = Column(Integer, default=0)
    affected_population = Column(Integer, default=0)
    economic_loss = Column(Float, default=0.0)
    event_date = Column(DateTime, nullable=False)
    description = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)

class RiskAssessment(Base):
    """Model for risk assessment results"""
    __tablename__ = "risk_assessments"
    
    id = Column(Integer, primary_key=True, index=True)
    location_name = Column(String(255), nullable=False)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    flood_risk = Column(Float, nullable=False)  # 0-1 scale
    cloudburst_risk = Column(Float, nullable=False)
    landslide_risk = Column(Float, nullable=False)
    overall_risk = Column(Float, nullable=False)
    population_density = Column(Float, nullable=False)
    infrastructure_density = Column(Float, nullable=False)
    elevation = Column(Float, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

class UrbanPlanningRecommendation(Base):
    """Model for urban planning recommendations"""
    __tablename__ = "urban_planning_recommendations"
    
    id = Column(Integer, primary_key=True, index=True)
    recommendation_type = Column(String(100), nullable=False)  # hospital, school, evacuation_center
    location_name = Column(String(255), nullable=False)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    priority_score = Column(Float, nullable=False)  # 0-1 scale
    population_served = Column(Integer, default=0)
    accessibility_score = Column(Float, nullable=False)
    disaster_resilience_score = Column(Float, nullable=False)
    cost_estimate = Column(Float, default=0.0)
    justification = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)

class MLModel(Base):
    """Model for storing ML model information"""
    __tablename__ = "ml_models"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    model_type = Column(String(100), nullable=False)  # flood_prediction, risk_assessment, etc.
    file_path = Column(String(500), nullable=False)
    accuracy = Column(Float, nullable=False)
    training_date = Column(DateTime, nullable=False)
    is_active = Column(Boolean, default=True)
    parameters = Column(Text)  # JSON string for model parameters
    created_at = Column(DateTime, default=datetime.utcnow)
