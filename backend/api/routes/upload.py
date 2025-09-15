"""
Data upload API routes
Handles file uploads and data processing
"""

from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.orm import Session
from typing import Optional
import os
import uuid
from datetime import datetime

from database import get_db
from models import GeospatialDataset, MapLayer
from services.geospatial_service import GeospatialService

router = APIRouter()
geospatial_service = GeospatialService()

# Create upload directory
UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

@router.post("/geospatial")
async def upload_geospatial_data(
    file: UploadFile = File(...),
    name: str = Form(...),
    description: str = Form(""),
    layer_type: str = Form("general"),
    db: Session = Depends(get_db)
):
    """Upload geospatial data file"""
    try:
        # Validate file type
        file_extension = os.path.splitext(file.filename)[1].lower()
        if file_extension not in geospatial_service.supported_formats:
            raise HTTPException(
                status_code=400, 
                detail=f"Unsupported file type. Supported formats: {geospatial_service.supported_formats}"
            )
        
        # Generate unique filename
        file_id = str(uuid.uuid4())
        filename = f"{file_id}{file_extension}"
        file_path = os.path.join(UPLOAD_DIR, filename)
        
        # Save file
        with open(file_path, "wb") as buffer:
            content = await file.read()
            buffer.write(content)
        
        # Validate geospatial data
        try:
            gdf = geospatial_service.load_geospatial_data(file_path, file_extension[1:])
            
            # Get basic info about the dataset
            bounds = geospatial_service.get_bounds(gdf)
            feature_count = len(gdf)
            
        except Exception as e:
            # Clean up file if validation fails
            os.remove(file_path)
            raise HTTPException(status_code=400, detail=f"Invalid geospatial data: {str(e)}")
        
        # Save dataset to database
        dataset = GeospatialDataset(
            name=name,
            description=description,
            file_path=file_path,
            file_type=file_extension[1:],
            created_at=datetime.utcnow(),
            updated_at=datetime.utcnow()
        )
        
        db.add(dataset)
        db.flush()  # Get the ID
        
        # Create map layer
        layer = MapLayer(
            name=f"{name} Layer",
            description=f"Layer for {name}",
            dataset_id=dataset.id,
            layer_type=layer_type,
            style_config='{"color": "#3388ff", "opacity": 0.7}',
            is_visible=True,
            created_at=datetime.utcnow()
        )
        
        db.add(layer)
        db.commit()
        
        return {
            "message": "Geospatial data uploaded successfully",
            "dataset": {
                "id": dataset.id,
                "name": dataset.name,
                "description": dataset.description,
                "file_type": dataset.file_type,
                "file_path": dataset.file_path,
                "bounds": bounds,
                "feature_count": feature_count,
                "created_at": dataset.created_at.isoformat()
            },
            "layer": {
                "id": layer.id,
                "name": layer.name,
                "layer_type": layer.layer_type,
                "is_visible": layer.is_visible
            }
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/csv")
async def upload_csv_data(
    file: UploadFile = File(...),
    name: str = Form(...),
    description: str = Form(""),
    latitude_column: str = Form("latitude"),
    longitude_column: str = Form("longitude"),
    layer_type: str = Form("points"),
    db: Session = Depends(get_db)
):
    """Upload CSV data with latitude/longitude columns"""
    try:
        # Validate file type
        if not file.filename.lower().endswith('.csv'):
            raise HTTPException(status_code=400, detail="File must be a CSV")
        
        # Generate unique filename
        file_id = str(uuid.uuid4())
        filename = f"{file_id}.csv"
        file_path = os.path.join(UPLOAD_DIR, filename)
        
        # Save file
        with open(file_path, "wb") as buffer:
            content = await file.read()
            buffer.write(content)
        
        # Validate CSV data
        try:
            import pandas as pd
            df = pd.read_csv(file_path)
            
            # Check for required columns
            if latitude_column not in df.columns or longitude_column not in df.columns:
                raise ValueError(f"CSV must contain '{latitude_column}' and '{longitude_column}' columns")
            
            # Create GeoDataFrame
            geometry = [Point(xy) for xy in zip(df[longitude_column], df[latitude_column])]
            gdf = gpd.GeoDataFrame(df, geometry=geometry)
            
            # Get basic info
            bounds = geospatial_service.get_bounds(gdf)
            feature_count = len(gdf)
            
        except Exception as e:
            # Clean up file if validation fails
            os.remove(file_path)
            raise HTTPException(status_code=400, detail=f"Invalid CSV data: {str(e)}")
        
        # Save dataset to database
        dataset = GeospatialDataset(
            name=name,
            description=description,
            file_path=file_path,
            file_type="csv",
            created_at=datetime.utcnow(),
            updated_at=datetime.utcnow()
        )
        
        db.add(dataset)
        db.flush()  # Get the ID
        
        # Create map layer
        layer = MapLayer(
            name=f"{name} Layer",
            description=f"Layer for {name}",
            dataset_id=dataset.id,
            layer_type=layer_type,
            style_config='{"color": "#ff3388", "opacity": 0.7, "radius": 5}',
            is_visible=True,
            created_at=datetime.utcnow()
        )
        
        db.add(layer)
        db.commit()
        
        return {
            "message": "CSV data uploaded successfully",
            "dataset": {
                "id": dataset.id,
                "name": dataset.name,
                "description": dataset.description,
                "file_type": "csv",
                "file_path": dataset.file_path,
                "bounds": bounds,
                "feature_count": feature_count,
                "columns": list(df.columns),
                "created_at": dataset.created_at.isoformat()
            },
            "layer": {
                "id": layer.id,
                "name": layer.name,
                "layer_type": layer.layer_type,
                "is_visible": layer.is_visible
            }
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.delete("/dataset/{dataset_id}")
async def delete_dataset(dataset_id: int, db: Session = Depends(get_db)):
    """Delete a dataset and its associated files"""
    try:
        # Get dataset
        dataset = db.query(GeospatialDataset).filter(GeospatialDataset.id == dataset_id).first()
        
        if not dataset:
            raise HTTPException(status_code=404, detail="Dataset not found")
        
        # Delete associated layers
        db.query(MapLayer).filter(MapLayer.dataset_id == dataset_id).delete()
        
        # Delete file from filesystem
        if os.path.exists(dataset.file_path):
            os.remove(dataset.file_path)
        
        # Delete dataset from database
        db.delete(dataset)
        db.commit()
        
        return {
            "message": "Dataset deleted successfully",
            "dataset_id": dataset_id
        }
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/supported-formats")
async def get_supported_formats():
    """Get list of supported file formats"""
    return {
        "supported_formats": geospatial_service.supported_formats,
        "descriptions": {
            ".shp": "ESRI Shapefile (requires .shp, .shx, .dbf files)",
            ".geojson": "GeoJSON format",
            ".json": "JSON format with GeoJSON structure",
            ".csv": "CSV with latitude/longitude columns"
        }
    }
