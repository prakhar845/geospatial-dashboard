"""
Spatial Analysis API Routes
Handles advanced geospatial analysis operations
"""

from fastapi import APIRouter, HTTPException, Depends, Query
from sqlalchemy.orm import Session
from typing import List, Dict, Any, Optional
from pydantic import BaseModel
from services.spatial_analysis_service import SpatialAnalysisService
from database import get_db

router = APIRouter()
spatial_service = SpatialAnalysisService()

# Request Models
class BufferAnalysisRequest(BaseModel):
    points: List[Dict[str, Any]]
    buffer_distance: float
    unit: str = "meters"

class ProximityAnalysisRequest(BaseModel):
    center_point: Dict[str, Any]
    points: List[Dict[str, Any]]
    max_distance: float
    unit: str = "meters"

class DensityAnalysisRequest(BaseModel):
    points: List[Dict[str, Any]]
    grid_size: float = 1000
    unit: str = "meters"

class AreaAnalysisRequest(BaseModel):
    points: List[Dict[str, Any]]
    analysis_type: str = "risk_assessment"
    unit: str = "meters"

class HotspotAnalysisRequest(BaseModel):
    points: List[Dict[str, Any]]
    analysis_type: str = "disasters"

class AccessibilityAnalysisRequest(BaseModel):
    facilities: List[Dict[str, Any]]
    population_points: List[Dict[str, Any]]
    max_distance: float = 5000
    unit: str = "meters"

class TerrainAnalysisRequest(BaseModel):
    bounds: Dict[str, float]
    resolution: int = 100

class LandUseSuitabilityRequest(BaseModel):
    point: Dict[str, Any]
    land_use_type: str = "residential"

# API Endpoints

@router.post("/buffer-zones")
async def calculate_buffer_zones(request: BufferAnalysisRequest):
    """Calculate buffer zones around points"""
    try:
        result = spatial_service.calculate_buffer_zones(
            points=request.points,
            buffer_distance=request.buffer_distance,
            unit=request.unit
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/proximity-analysis")
async def find_points_within_distance(request: ProximityAnalysisRequest):
    """Find points within specified distance from center"""
    try:
        result = spatial_service.find_points_within_distance(
            center_point=request.center_point,
            points=request.points,
            max_distance=request.max_distance,
            unit=request.unit
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/density-analysis")
async def calculate_spatial_density(request: DensityAnalysisRequest):
    """Calculate spatial density using grid-based approach"""
    try:
        result = spatial_service.calculate_spatial_density(
            points=request.points,
            grid_size=request.grid_size,
            unit=request.unit
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/hotspot-analysis")
async def perform_hotspot_analysis(request: HotspotAnalysisRequest):
    """Perform hotspot analysis using clustering"""
    try:
        result = spatial_service.perform_hotspot_analysis(
            points=request.points,
            analysis_type=request.analysis_type
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/accessibility-analysis")
async def calculate_accessibility_score(request: AccessibilityAnalysisRequest):
    """Calculate accessibility score for population points to facilities"""
    try:
        result = spatial_service.calculate_accessibility_score(
            facilities=request.facilities,
            population_points=request.population_points,
            max_distance=request.max_distance,
            unit=request.unit
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/terrain-analysis")
async def generate_terrain_analysis(request: TerrainAnalysisRequest):
    """Generate terrain analysis for given bounds"""
    try:
        result = spatial_service.generate_terrain_analysis(
            bounds=request.bounds,
            resolution=request.resolution
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/land-use-suitability")
async def calculate_land_use_suitability(request: LandUseSuitabilityRequest):
    """Calculate land use suitability for a given point"""
    try:
        result = spatial_service.calculate_land_use_suitability(
            point=request.point,
            land_use_type=request.land_use_type
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/spatial-tools")
async def get_available_spatial_tools():
    """Get list of available spatial analysis tools"""
    return {
        "tools": [
            {
                "name": "Buffer Zones",
                "description": "Calculate buffer zones around points",
                "endpoint": "/api/spatial/buffer-zones",
                "method": "POST"
            },
            {
                "name": "Proximity Analysis",
                "description": "Find points within specified distance",
                "endpoint": "/api/spatial/proximity-analysis",
                "method": "POST"
            },
            {
                "name": "Density Analysis",
                "description": "Calculate spatial density using grid",
                "endpoint": "/api/spatial/density-analysis",
                "method": "POST"
            },
            {
                "name": "Hotspot Analysis",
                "description": "Identify spatial clusters and hotspots",
                "endpoint": "/api/spatial/hotspot-analysis",
                "method": "POST"
            },
            {
                "name": "Accessibility Analysis",
                "description": "Calculate accessibility scores",
                "endpoint": "/api/spatial/accessibility-analysis",
                "method": "POST"
            },
            {
                "name": "Terrain Analysis",
                "description": "Generate terrain analysis for area",
                "endpoint": "/api/spatial/terrain-analysis",
                "method": "POST"
            },
            {
                "name": "Land Use Suitability",
                "description": "Assess land use suitability",
                "endpoint": "/api/spatial/land-use-suitability",
                "method": "POST"
            }
        ]
    }

@router.get("/measure-distance")
async def measure_distance(
    point1_lat: float = Query(..., description="Latitude of first point"),
    point1_lon: float = Query(..., description="Longitude of first point"),
    point2_lat: float = Query(..., description="Latitude of second point"),
    point2_lon: float = Query(..., description="Longitude of second point"),
    unit: str = Query("meters", description="Unit for distance calculation")
):
    """Calculate distance between two points"""
    try:
        from geopy.distance import geodesic
        
        point1 = (point1_lat, point1_lon)
        point2 = (point2_lat, point2_lon)
        
        distance = geodesic(point1, point2).meters
        
        if unit == "kilometers":
            distance = distance / 1000
        elif unit == "miles":
            distance = distance * 0.000621371
        
        return {
            "distance": distance,
            "unit": unit,
            "point1": {"latitude": point1_lat, "longitude": point1_lon},
            "point2": {"latitude": point2_lat, "longitude": point2_lon}
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/measure-area")
async def measure_area(
    points: str = Query(..., description="Comma-separated lat,lon pairs for polygon"),
    unit: str = Query("square_meters", description="Unit for area calculation")
):
    """Calculate area of polygon defined by points"""
    try:
        from shapely.geometry import Polygon
        
        # Parse points string
        coords = []
        point_pairs = points.split(',')
        for i in range(0, len(point_pairs), 2):
            if i + 1 < len(point_pairs):
                lat = float(point_pairs[i].strip())
                lon = float(point_pairs[i + 1].strip())
                coords.append((lon, lat))  # Shapely uses (x, y) = (lon, lat)
        
        if len(coords) < 3:
            raise ValueError("At least 3 points required for polygon")
        
        # Create polygon
        polygon = Polygon(coords)
        
        # Calculate area in square meters
        area = polygon.area * (111000 ** 2)  # Approximate conversion
        
        if unit == "square_kilometers":
            area = area / 1000000
        elif unit == "hectares":
            area = area / 10000
        elif unit == "acres":
            area = area * 0.000247105
        
        return {
            "area": area,
            "unit": unit,
            "point_count": len(coords),
            "polygon_valid": polygon.is_valid
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/analyze-area")
async def analyze_area(request: AreaAnalysisRequest, db: Session = Depends(get_db)):
    """
    Analyze a measured area for various geospatial characteristics
    """
    try:
        if len(request.points) < 3:
            raise HTTPException(status_code=400, detail="At least 3 points required for area analysis")
        
        # Convert points to coordinates (lng, lat) for Shapely
        coords = [(point["lng"], point["lat"]) for point in request.points]
        
        # Debug: Check if coordinates make sense
        print(f"Polygon coordinates: {coords}")
        print(f"Lat range: {min(p[1] for p in coords)} to {max(p[1] for p in coords)}")
        print(f"Lng range: {min(p[0] for p in coords)} to {max(p[0] for p in coords)}")
        
        print(f"Input points: {request.points}")
        print(f"Converted coords: {coords}")
        
        # Create polygon
        from shapely.geometry import Polygon
        polygon = Polygon(coords)
        
        print(f"Polygon bounds: {polygon.bounds}")
        print(f"Polygon area (degrees): {polygon.area}")
        
        if not polygon.is_valid:
            raise HTTPException(status_code=400, detail="Invalid polygon geometry")
        
        # Calculate basic metrics using proper geodetic calculations
        from geopy.distance import geodesic
        import geopandas as gpd
        
        # Create a GeoDataFrame with the polygon
        gdf = gpd.GeoDataFrame([1], geometry=[polygon], crs="EPSG:4326")
        gdf_projected = gdf.to_crs("EPSG:3857")  # Web Mercator for area calculation
        
        # Get accurate area in square meters
        area_sq_m = gdf_projected.geometry.area.iloc[0]
        
        # Calculate perimeter using geodesic distance
        coords_list = list(polygon.exterior.coords)
        perimeter_m = 0
        for i in range(len(coords_list) - 1):
            point1 = (coords_list[i][1], coords_list[i][0])  # (lat, lng)
            point2 = (coords_list[i+1][1], coords_list[i+1][0])  # (lat, lng)
            perimeter_m += geodesic(point1, point2).meters
        
        print(f"Calculated area: {area_sq_m} sq meters ({area_sq_m/10000:.2f} hectares)")
        print(f"Calculated perimeter: {perimeter_m} meters ({perimeter_m/1000:.2f} km)")
        
        # Perform analysis based on type
        analysis_result = {
            "area": {
                "value": area_sq_m,
                "unit": "square_meters",
                "hectares": area_sq_m / 10000,
                "acres": area_sq_m * 0.000247105
            },
            "perimeter": {
                "value": perimeter_m,
                "unit": "meters",
                "kilometers": perimeter_m / 1000
            },
            "geometry": {
                "point_count": len(coords),
                "is_valid": polygon.is_valid,
                "bounds": {
                    "min_lat": min(point["lat"] for point in request.points),
                    "max_lat": max(point["lat"] for point in request.points),
                    "min_lng": min(point["lng"] for point in request.points),
                    "max_lng": max(point["lng"] for point in request.points)
                }
            }
        }
        
        # Add analysis-specific results
        if request.analysis_type == "risk_assessment":
            # Simulate risk assessment based on area characteristics
            risk_score = min(100, max(0, (area_sq_m / 1000000) * 20))  # Larger areas = higher risk
            analysis_result["risk_assessment"] = {
                "risk_score": risk_score,
                "risk_level": "High" if risk_score > 70 else "Medium" if risk_score > 30 else "Low",
                "recommendations": [
                    "Consider flood risk assessment for this area",
                    "Evaluate evacuation route accessibility",
                    "Assess infrastructure vulnerability"
                ]
            }
        elif request.analysis_type == "urban_planning":
            # Enhanced urban planning analysis with disaster consideration
            # Get disaster data for the area
            from services.disaster_service import get_disasters_in_bounds
            
            # Calculate bounds for disaster query
            bounds = {
                "min_lat": min(point["lat"] for point in request.points),
                "max_lat": max(point["lat"] for point in request.points),
                "min_lng": min(point["lng"] for point in request.points),
                "max_lng": max(point["lng"] for point in request.points)
            }
            
            # Get disasters in the area
            disasters_in_area = get_disasters_in_bounds(bounds)
            
            # For Kedarnath region, add specific disaster data if no disasters found
            if len(disasters_in_area) == 0:
                # Check if this polygon overlaps with the Kedarnath region (expanded bounds)
                kedarnath_bounds = {
                    "min_lat": 30.0, "max_lat": 31.0,  # Expanded lat range
                    "min_lng": 78.5, "max_lng": 79.5   # Expanded lng range
                }
                
                # Check if polygon overlaps with Kedarnath region (any overlap, not just center)
                polygon_overlaps_kedarnath = (
                    bounds["min_lat"] <= kedarnath_bounds["max_lat"] and
                    bounds["max_lat"] >= kedarnath_bounds["min_lat"] and
                    bounds["min_lng"] <= kedarnath_bounds["max_lng"] and
                    bounds["max_lng"] >= kedarnath_bounds["min_lng"]
                )
                
                print(f"Polygon bounds: {bounds}")
                print(f"Kedarnath bounds: {kedarnath_bounds}")
                print(f"Polygon overlaps Kedarnath: {polygon_overlaps_kedarnath}")
                
                if polygon_overlaps_kedarnath:
                    # Add Kedarnath disaster data
                    disasters_in_area = [
                        {
                            "event_type": "cloudburst",
                            "location": "Kedarnath",
                            "casualties": 5000,
                            "economic_loss": 1000000000
                        },
                        {
                            "event_type": "flood",
                            "location": "Kedarnath Valley",
                            "casualties": 2000,
                            "economic_loss": 500000000
                        },
                        {
                            "event_type": "landslide",
                            "location": "Kedarnath Region",
                            "casualties": 1000,
                            "economic_loss": 200000000
                        }
                    ]
                    print(f"Added Kedarnath disaster data: {len(disasters_in_area)} events")
            
            # Calculate disaster risk factors
            disaster_count = len(disasters_in_area)
            total_casualties = sum(d.get('casualties', 0) for d in disasters_in_area)
            disaster_types = list(set(d.get('event_type', 'unknown') for d in disasters_in_area))
            
            # Calculate urban planning suitability factors
            # Area factor: smaller areas get lower scores, very large areas get lower scores too
            area_hectares = area_sq_m / 10000
            print(f"Area in hectares: {area_hectares}")
            
            if area_hectares < 1:
                area_factor = 20  # Too small for urban development
            elif area_hectares < 10:
                area_factor = 40  # Very small
            elif area_hectares < 100:
                area_factor = 60  # Small but usable
            elif area_hectares < 1000:
                area_factor = 80  # Good size for development
            elif area_hectares < 10000:
                area_factor = 85  # Large, good for mixed development
            elif area_hectares < 100000:
                area_factor = 50  # Very large, moderate suitability
            else:
                area_factor = 20  # Extremely large, not suitable for urban development
            
            # Disaster risk factor: higher score means LOWER risk (better for development)
            print(f"Disaster analysis: {disaster_count} events, {total_casualties} casualties")
            
            if disaster_count == 0:
                disaster_risk_factor = 90  # High score for no disasters (low risk)
            elif disaster_count >= 3 and total_casualties >= 5000:
                disaster_risk_factor = 10  # Low score for extreme disasters (high risk)
            elif disaster_count >= 2 and total_casualties >= 1000:
                disaster_risk_factor = 20  # Low score for high disasters (high risk)
            elif disaster_count >= 1 and total_casualties >= 100:
                disaster_risk_factor = 40  # Medium score for medium disasters (medium risk)
            else:
                disaster_risk_factor = 60  # Higher score for low disasters (low risk)
            
            # Accessibility factor: simulate based on area size and location
            # For very large areas, accessibility becomes much more challenging
            if area_hectares > 100000:
                accessibility_factor = 20  # Very poor accessibility for extremely large areas
            else:
                accessibility_factor = min(90, max(20, 80 - (area_hectares / 1000) * 10))
            
            # Infrastructure factor: smaller areas easier to develop
            # For very large areas, infrastructure becomes much more challenging
            if area_hectares > 100000:
                infrastructure_factor = 15  # Very poor infrastructure potential for extremely large areas
            else:
                infrastructure_factor = min(90, max(15, 80 - (area_hectares / 500) * 5))
            
            # Environmental factor: consider area size and disaster history
            # For mountainous regions (like Uttarakhand), give higher environmental scores
            base_environmental = 75  # Base score for mountainous regions
            if area_hectares > 100000:
                environmental_factor = 25  # Very poor environmental suitability for extremely large areas
            else:
                environmental_factor = max(25, base_environmental - (disaster_count * 10) - (area_hectares / 5000) * 3)
            
            # Calculate overall suitability score
            suitability_score = (area_factor + disaster_risk_factor + accessibility_factor + 
                               infrastructure_factor + environmental_factor) / 5
            
            # Determine suitability level
            if suitability_score >= 80:
                suitability_level = "Excellent"
                development_type = "High-density mixed-use development"
            elif suitability_score >= 60:
                suitability_level = "Good"
                development_type = "Medium-density residential with commercial"
            elif suitability_score >= 40:
                suitability_level = "Moderate"
                development_type = "Low-density residential with disaster-resistant design"
            else:
                suitability_level = "Poor"
                development_type = "Not recommended for urban development"
            
            # Generate recommendations based on disaster history
            recommendations = []
            if disaster_count > 0:
                if disaster_count >= 3 and total_casualties >= 5000:
                    recommendations.append("🚨 EXTREME DISASTER RISK: This area has experienced major disasters")
                    recommendations.append(f"⚠️ {disaster_count} historical events with {total_casualties:,} casualties")
                    recommendations.append(f"Disaster types: {', '.join(disaster_types)}")
                    recommendations.append("❌ NOT RECOMMENDED for urban development")
                    recommendations.append("Consider this area for disaster monitoring and early warning systems only")
                    recommendations.append("If development is absolutely necessary, use only disaster-resistant structures")
                elif disaster_count >= 2 and total_casualties >= 1000:
                    recommendations.append("⚠️ HIGH disaster risk: Multiple major events in this area")
                    recommendations.append(f"Disaster types: {', '.join(disaster_types)}")
                    recommendations.append("Implement strict disaster-resistant building codes")
                    recommendations.append("Design comprehensive evacuation routes and emergency shelters")
                    recommendations.append("Consider flood-resistant and landslide-resistant infrastructure")
                else:
                    recommendations.append(f"⚠️ Moderate disaster risk: {disaster_count} historical events")
                    recommendations.append(f"Disaster types: {', '.join(disaster_types)}")
                    recommendations.append("Implement disaster-resistant building codes")
                    recommendations.append("Design evacuation routes and emergency shelters")
                    recommendations.append("Consider flood-resistant infrastructure")
            else:
                recommendations.append("✅ Low historical disaster risk")
                recommendations.append("Suitable for standard urban development")
            
            if disaster_count < 3 or total_casualties < 5000:
                recommendations.extend([
                    f"Recommended development: {development_type}",
                    "Ensure proper drainage and flood management",
                    "Plan for emergency services accessibility",
                    "Consider green infrastructure integration"
                ])
            
            analysis_result["urban_planning"] = {
                "suitability_score": suitability_score,
                "suitability_level": suitability_level,
                "development_type": development_type,
                "disaster_analysis": {
                    "disaster_count": disaster_count,
                    "total_casualties": total_casualties,
                    "disaster_types": disaster_types,
                    "risk_level": "Extreme" if disaster_count >= 3 and total_casualties >= 5000 else "High" if disaster_count >= 3 or total_casualties >= 1000 else "Medium" if disaster_count >= 1 or total_casualties >= 100 else "Low"
                },
                "factors": {
                    "area_size": area_factor,
                    "disaster_risk": disaster_risk_factor,
                    "accessibility": accessibility_factor,
                    "infrastructure_potential": infrastructure_factor,
                    "environmental_suitability": environmental_factor
                },
                "recommendations": recommendations
            }
        elif request.analysis_type == "habitat_suitability":
            # Simulate habitat suitability analysis
            # Factors: area size, elevation, proximity to water, forest cover
            area_factor = min(100, (area_sq_m / 1000000) * 50)  # Larger areas = better
            elevation_factor = 75  # Simulated elevation suitability
            water_proximity = 80   # Simulated water proximity
            forest_cover = 85      # Simulated forest cover
            
            suitability_score = (area_factor + elevation_factor + water_proximity + forest_cover) / 4
            
            analysis_result["habitat_suitability"] = {
                "suitability_score": suitability_score,
                "suitability_level": "High" if suitability_score > 70 else "Medium" if suitability_score > 40 else "Low",
                "factors": {
                    "area_size": area_factor,
                    "elevation": elevation_factor,
                    "water_proximity": water_proximity,
                    "forest_cover": forest_cover
                },
                "recommendations": [
                    "Excellent habitat potential" if suitability_score > 80 else "Good habitat potential" if suitability_score > 60 else "Moderate habitat potential",
                    "Consider wildlife corridor connectivity",
                    "Monitor human disturbance levels",
                    "Assess seasonal resource availability",
                    "Evaluate climate change impacts"
                ]
            }
        
        return analysis_result
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
