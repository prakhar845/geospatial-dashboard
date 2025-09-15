"""
Geospatial API routes
Handles geospatial data operations and visualization
"""

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Dict, Any, Optional
import json

from database import get_db
from services.geospatial_service import GeospatialService
from models import GeospatialDataset, MapLayer

router = APIRouter()
geospatial_service = GeospatialService()

@router.get("/datasets")
async def get_datasets(db: Session = Depends(get_db)):
    """Get all geospatial datasets"""
    try:
        datasets = db.query(GeospatialDataset).filter(GeospatialDataset.is_active == True).all()
        return {
            "datasets": [
                {
                    "id": dataset.id,
                    "name": dataset.name,
                    "description": dataset.description,
                    "file_type": dataset.file_type,
                    "created_at": dataset.created_at.isoformat(),
                    "layers_count": len(dataset.layers)
                }
                for dataset in datasets
            ]
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/datasets/{dataset_id}")
async def get_dataset(dataset_id: int, db: Session = Depends(get_db)):
    """Get specific dataset with its layers"""
    try:
        dataset = db.query(GeospatialDataset).filter(
            GeospatialDataset.id == dataset_id,
            GeospatialDataset.is_active == True
        ).first()
        
        if not dataset:
            raise HTTPException(status_code=404, detail="Dataset not found")
        
        layers = db.query(MapLayer).filter(MapLayer.dataset_id == dataset_id).all()
        
        return {
            "dataset": {
                "id": dataset.id,
                "name": dataset.name,
                "description": dataset.description,
                "file_type": dataset.file_type,
                "file_path": dataset.file_path,
                "created_at": dataset.created_at.isoformat(),
                "layers": [
                    {
                        "id": layer.id,
                        "name": layer.name,
                        "description": layer.description,
                        "layer_type": layer.layer_type,
                        "is_visible": layer.is_visible,
                        "style_config": json.loads(layer.style_config) if layer.style_config else None
                    }
                    for layer in layers
                ]
            }
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/datasets/{dataset_id}/geojson")
async def get_dataset_geojson(dataset_id: int, db: Session = Depends(get_db)):
    """Get dataset as GeoJSON"""
    try:
        dataset = db.query(GeospatialDataset).filter(
            GeospatialDataset.id == dataset_id,
            GeospatialDataset.is_active == True
        ).first()
        
        if not dataset:
            raise HTTPException(status_code=404, detail="Dataset not found")
        
        # Load and convert to GeoJSON
        gdf = geospatial_service.load_geospatial_data(dataset.file_path, dataset.file_type)
        geojson_data = geospatial_service.convert_to_geojson(gdf)
        
        return geojson_data
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/datasets/{dataset_id}/bounds")
async def get_dataset_bounds(dataset_id: int, db: Session = Depends(get_db)):
    """Get bounding box of dataset"""
    try:
        dataset = db.query(GeospatialDataset).filter(
            GeospatialDataset.id == dataset_id,
            GeospatialDataset.is_active == True
        ).first()
        
        if not dataset:
            raise HTTPException(status_code=404, detail="Dataset not found")
        
        # Load dataset and get bounds
        gdf = geospatial_service.load_geospatial_data(dataset.file_path, dataset.file_type)
        bounds = geospatial_service.get_bounds(gdf)
        
        return bounds
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/spatial-join")
async def perform_spatial_join(
    left_dataset_id: int,
    right_dataset_id: int,
    join_type: str = "inner",
    db: Session = Depends(get_db)
):
    """Perform spatial join between two datasets"""
    try:
        # Get datasets
        left_dataset = db.query(GeospatialDataset).filter(
            GeospatialDataset.id == left_dataset_id,
            GeospatialDataset.is_active == True
        ).first()
        
        right_dataset = db.query(GeospatialDataset).filter(
            GeospatialDataset.id == right_dataset_id,
            GeospatialDataset.is_active == True
        ).first()
        
        if not left_dataset or not right_dataset:
            raise HTTPException(status_code=404, detail="One or both datasets not found")
        
        # Load datasets
        left_gdf = geospatial_service.load_geospatial_data(left_dataset.file_path, left_dataset.file_type)
        right_gdf = geospatial_service.load_geospatial_data(right_dataset.file_path, right_dataset.file_type)
        
        # Perform spatial join
        result_gdf = geospatial_service.perform_spatial_join(left_gdf, right_gdf, join_type)
        
        # Convert to GeoJSON
        geojson_data = geospatial_service.convert_to_geojson(result_gdf)
        
        return {
            "result": geojson_data,
            "left_dataset": left_dataset.name,
            "right_dataset": right_dataset.name,
            "join_type": join_type,
            "features_count": len(result_gdf)
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/calculate-density")
async def calculate_density(
    dataset_id: int,
    value_column: str,
    area_column: Optional[str] = None,
    db: Session = Depends(get_db)
):
    """Calculate density for dataset features"""
    try:
        dataset = db.query(GeospatialDataset).filter(
            GeospatialDataset.id == dataset_id,
            GeospatialDataset.is_active == True
        ).first()
        
        if not dataset:
            raise HTTPException(status_code=404, detail="Dataset not found")
        
        # Load dataset
        gdf = geospatial_service.load_geospatial_data(dataset.file_path, dataset.file_type)
        
        # Calculate density
        result_gdf = geospatial_service.calculate_density(gdf, value_column, area_column)
        
        # Convert to GeoJSON
        geojson_data = geospatial_service.convert_to_geojson(result_gdf)
        
        return {
            "result": geojson_data,
            "dataset": dataset.name,
            "value_column": value_column,
            "area_column": area_column,
            "features_count": len(result_gdf)
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/calculate-buffers")
async def calculate_buffers(
    dataset_id: int,
    distance: float,
    unit: str = "meters",
    db: Session = Depends(get_db)
):
    """Calculate buffers around dataset features"""
    try:
        dataset = db.query(GeospatialDataset).filter(
            GeospatialDataset.id == dataset_id,
            GeospatialDataset.is_active == True
        ).first()
        
        if not dataset:
            raise HTTPException(status_code=404, detail="Dataset not found")
        
        # Load dataset
        gdf = geospatial_service.load_geospatial_data(dataset.file_path, dataset.file_type)
        
        # Calculate buffers
        result_gdf = geospatial_service.calculate_buffers(gdf, distance, unit)
        
        # Convert to GeoJSON
        geojson_data = geospatial_service.convert_to_geojson(result_gdf)
        
        return {
            "result": geojson_data,
            "dataset": dataset.name,
            "distance": distance,
            "unit": unit,
            "features_count": len(result_gdf)
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/filter-by-bounds")
async def filter_by_bounds(
    dataset_id: int,
    minx: float = Query(...),
    miny: float = Query(...),
    maxx: float = Query(...),
    maxy: float = Query(...),
    db: Session = Depends(get_db)
):
    """Filter dataset by bounding box"""
    try:
        dataset = db.query(GeospatialDataset).filter(
            GeospatialDataset.id == dataset_id,
            GeospatialDataset.is_active == True
        ).first()
        
        if not dataset:
            raise HTTPException(status_code=404, detail="Dataset not found")
        
        # Load dataset
        gdf = geospatial_service.load_geospatial_data(dataset.file_path, dataset.file_type)
        
        # Filter by bounds
        result_gdf = geospatial_service.filter_by_bounds(gdf, minx, miny, maxx, maxy)
        
        # Convert to GeoJSON
        geojson_data = geospatial_service.convert_to_geojson(result_gdf)
        
        return {
            "result": geojson_data,
            "dataset": dataset.name,
            "bounds": {"minx": minx, "miny": miny, "maxx": maxx, "maxy": maxy},
            "features_count": len(result_gdf)
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
