"""
Advanced Spatial Analysis Service
Handles complex geospatial operations for urban planning and disaster resilience
"""

import geopandas as gpd
import pandas as pd
import numpy as np
from shapely.geometry import Point, Polygon, LineString
from shapely.ops import unary_union
from sqlalchemy.orm import Session
from typing import List, Dict, Any, Optional, Tuple
import json
import os
from datetime import datetime
from scipy.spatial import cKDTree
from sklearn.cluster import DBSCAN
import folium
from folium import plugins

class SpatialAnalysisService:
    """Service for advanced spatial analysis operations"""
    
    def __init__(self):
        self.earth_radius = 6371000  # Earth radius in meters
    
    def calculate_buffer_zones(self, points: List[Dict], buffer_distance: float, 
                             unit: str = "meters") -> Dict[str, Any]:
        """Calculate buffer zones around points"""
        try:
            if not points:
                return {"buffers": [], "total_area": 0}
            
            # Convert to GeoDataFrame
            geometries = [Point(p['lng'], p['lat']) for p in points]
            gdf = gpd.GeoDataFrame(points, geometry=geometries, crs="EPSG:4326")
            
            # Convert to projected CRS for accurate buffer calculation
            gdf_projected = gdf.to_crs("EPSG:3857")  # Web Mercator
            
            # Calculate buffer
            if unit == "kilometers":
                buffer_distance = buffer_distance * 1000
            
            buffers = gdf_projected.geometry.buffer(buffer_distance)
            
            # Calculate total area in projected CRS for accuracy
            total_area = buffers.geometry.area.sum()  # Area in square meters (in projected CRS)
            
            # Convert back to WGS84
            buffers_gdf = gpd.GeoDataFrame(geometry=buffers, crs="EPSG:3857")
            buffers_gdf = buffers_gdf.to_crs("EPSG:4326")
            
            # Convert to GeoJSON
            buffers_geojson = json.loads(buffers_gdf.to_json())
            
            return {
                "buffers": buffers_geojson,
                "total_area": total_area,
                "buffer_distance": buffer_distance,
                "unit": unit,
                "point_count": len(points)
            }
        except Exception as e:
            raise Exception(f"Error calculating buffer zones: {str(e)}")
    
    def find_points_within_distance(self, center_point: Dict, points: List[Dict], 
                                  max_distance: float, unit: str = "meters") -> Dict[str, Any]:
        """Find all points within specified distance from center"""
        try:
            center_lat, center_lon = center_point['latitude'], center_point['longitude']
            
            # Convert to projected CRS for accurate distance calculation
            center_gdf = gpd.GeoDataFrame(
                [{'latitude': center_lat, 'longitude': center_lon}], 
                geometry=[Point(center_lon, center_lat)], 
                crs="EPSG:4326"
            ).to_crs("EPSG:3857")
            
            points_gdf = gpd.GeoDataFrame(
                points, 
                geometry=[Point(p['lng'], p['lat']) for p in points], 
                crs="EPSG:4326"
            ).to_crs("EPSG:3857")
            
            # Calculate distances
            center_geom = center_gdf.geometry.iloc[0]
            distances = points_gdf.geometry.distance(center_geom)
            
            # Filter points within distance
            if unit == "kilometers":
                max_distance = max_distance * 1000
            
            within_distance = points_gdf[distances <= max_distance].copy()
            within_distance['distance'] = distances[distances <= max_distance]
            
            # Convert back to WGS84
            within_distance = within_distance.to_crs("EPSG:4326")
            
            # Convert to GeoJSON
            result_geojson = json.loads(within_distance.to_json())
            
            return {
                "points_within_distance": result_geojson,
                "count": len(within_distance),
                "max_distance": max_distance,
                "unit": unit,
                "center_point": center_point
            }
        except Exception as e:
            raise Exception(f"Error finding points within distance: {str(e)}")
    
    def calculate_spatial_density(self, points: List[Dict], grid_size: float = 1000, 
                                unit: str = "meters") -> Dict[str, Any]:
        """Calculate spatial density using grid-based approach"""
        try:
            if not points:
                return {"density_grid": [], "max_density": 0, "min_density": 0}
            
            # Convert to GeoDataFrame
            geometries = [Point(p['lng'], p['lat']) for p in points]
            gdf = gpd.GeoDataFrame(points, geometry=geometries, crs="EPSG:4326")
            
            # Convert to projected CRS
            gdf_projected = gdf.to_crs("EPSG:3857")
            
            # Get bounds
            bounds = gdf_projected.total_bounds
            minx, miny, maxx, maxy = bounds
            
            # Create grid
            if unit == "kilometers":
                grid_size = grid_size * 1000
            
            x_coords = np.arange(minx, maxx + grid_size, grid_size)
            y_coords = np.arange(miny, maxy + grid_size, grid_size)
            
            grid_cells = []
            for i in range(len(x_coords) - 1):
                for j in range(len(y_coords) - 1):
                    cell = Polygon([
                        (x_coords[i], y_coords[j]),
                        (x_coords[i + 1], y_coords[j]),
                        (x_coords[i + 1], y_coords[j + 1]),
                        (x_coords[i], y_coords[j + 1])
                    ])
                    grid_cells.append(cell)
            
            # Create grid GeoDataFrame
            grid_gdf = gpd.GeoDataFrame(geometry=grid_cells, crs="EPSG:3857")
            
            # Count points in each cell
            spatial_join = gpd.sjoin(grid_gdf, gdf_projected, how='left', predicate='contains')
            density_counts = spatial_join.groupby(spatial_join.index).size()
            
            # Add density to grid
            grid_gdf['point_count'] = density_counts.reindex(grid_gdf.index, fill_value=0)
            grid_gdf['density'] = grid_gdf['point_count'] / (grid_size ** 2)  # Points per m²
            
            # Normalize density for better visualization (scale to 0-1)
            max_density = grid_gdf['density'].max()
            if max_density > 0:
                grid_gdf['normalized_density'] = grid_gdf['density'] / max_density
            else:
                grid_gdf['normalized_density'] = 0
            
            # Convert back to WGS84
            grid_gdf = grid_gdf.to_crs("EPSG:4326")
            
            # Convert to GeoJSON
            density_geojson = json.loads(grid_gdf.to_json())
            
            return {
                "density_grid": density_geojson,
                "max_density": grid_gdf['density'].max(),
                "min_density": grid_gdf['density'].min(),
                "grid_size": grid_size,
                "unit": unit,
                "total_points": len(points)
            }
        except Exception as e:
            raise Exception(f"Error calculating spatial density: {str(e)}")
    
    def perform_hotspot_analysis(self, points: List[Dict], analysis_type: str = "disasters") -> Dict[str, Any]:
        """Perform hotspot analysis using DBSCAN clustering"""
        try:
            if len(points) < 2:
                return {"hotspots": [], "clusters": 0, "noise_points": 0}
            
            # Extract coordinates
            coords = np.array([[p['lng'], p['lat']] for p in points])
            
            # Convert to projected CRS for accurate distance calculation
            gdf = gpd.GeoDataFrame(
                points, 
                geometry=[Point(p['lng'], p['lat']) for p in points], 
                crs="EPSG:4326"
            ).to_crs("EPSG:3857")
            
            coords_projected = np.array([[geom.x, geom.y] for geom in gdf.geometry])
            
            # Perform DBSCAN clustering
            # eps in meters, min_samples for minimum cluster size
            eps = 10000 if analysis_type == "disasters" else 5000  # 10km for disasters, 5km for others
            min_samples = 2 if analysis_type == "disasters" else 2  # Lower threshold for disasters
            
            print(f"DBSCAN parameters: eps={eps}m, min_samples={min_samples}")
            print(f"Number of points to cluster: {len(coords_projected)}")
            print(f"Point coordinates: {coords_projected[:3]}...")  # Show first 3 points
            
            clustering = DBSCAN(eps=eps, min_samples=min_samples).fit(coords_projected)
            
            # Add cluster labels
            gdf['cluster'] = clustering.labels_
            gdf['is_hotspot'] = gdf['cluster'] != -1
            
            print(f"Clustering results:")
            print(f"  Unique cluster labels: {np.unique(clustering.labels_)}")
            print(f"  Number of clusters: {len(set(clustering.labels_)) - (1 if -1 in clustering.labels_ else 0)}")
            print(f"  Number of noise points: {list(clustering.labels_).count(-1)}")
            print(f"  Points per cluster: {np.bincount(clustering.labels_ + 1)}")  # +1 to handle -1 labels
            
            # If no clusters found, try a more aggressive approach
            if len(set(clustering.labels_)) - (1 if -1 in clustering.labels_ else 0) == 0:
                print("No clusters found with DBSCAN, trying distance-based clustering...")
                from sklearn.cluster import AgglomerativeClustering
                
                # Use AgglomerativeClustering with distance threshold
                agg_clustering = AgglomerativeClustering(
                    n_clusters=None, 
                    distance_threshold=eps, 
                    linkage='single'
                ).fit(coords_projected)
                
                clustering.labels_ = agg_clustering.labels_
                print(f"  Agglomerative clustering results: {np.unique(clustering.labels_)}")
                
                # Recalculate cluster info
                gdf['cluster'] = clustering.labels_
                gdf['is_hotspot'] = gdf['cluster'] != -1
            
            # Convert back to WGS84
            gdf = gdf.to_crs("EPSG:4326")
            
            # Calculate hotspot statistics
            hotspots = gdf[gdf['is_hotspot']].groupby('cluster').agg({
                'lat': 'mean',
                'lng': 'mean',
                'cluster': 'count'
            }).rename(columns={'cluster': 'point_count'}).reset_index()
            
            # Create a simplified GeoJSON for hotspots only
            hotspot_features = []
            for _, hotspot in hotspots.iterrows():
                feature = {
                    "type": "Feature",
                    "geometry": {
                        "type": "Point",
                        "coordinates": [hotspot['lng'], hotspot['lat']]
                    },
                    "properties": {
                        "cluster": int(hotspot['cluster']),
                        "point_count": int(hotspot['point_count']),
                        "is_hotspot": True,
                        "center_lat": hotspot['lat'],
                        "center_lng": hotspot['lng']
                    }
                }
                hotspot_features.append(feature)
            
            hotspots_geojson = {
                "type": "FeatureCollection",
                "features": hotspot_features
            }
            
            # Also return all points with cluster information for debugging
            all_points_geojson = json.loads(gdf.to_json())
            
            return {
                "hotspots": hotspots_geojson,
                "all_points": all_points_geojson,
                "hotspot_summary": hotspots.to_dict('records'),
                "clusters": len(hotspots),
                "noise_points": len(gdf[gdf['cluster'] == -1]),
                "analysis_type": analysis_type,
                "eps": eps,
                "min_samples": min_samples,
                "total_points": len(gdf)
            }
        except Exception as e:
            raise Exception(f"Error performing hotspot analysis: {str(e)}")
    
    def calculate_accessibility_score(self, facilities: List[Dict], population_points: List[Dict], 
                                    max_distance: float = 5000, unit: str = "meters") -> Dict[str, Any]:
        """Calculate accessibility score for population points to facilities"""
        try:
            if not facilities or not population_points:
                return {"accessibility_scores": [], "average_score": 0}
            
            # Convert to GeoDataFrame
            facilities_gdf = gpd.GeoDataFrame(
                facilities,
                geometry=[Point(f['lng'], f['lat']) for f in facilities],
                crs="EPSG:4326"
            ).to_crs("EPSG:3857")
            
            population_gdf = gpd.GeoDataFrame(
                population_points,
                geometry=[Point(p['lng'], p['lat']) for p in population_points],
                crs="EPSG:4326"
            ).to_crs("EPSG:3857")
            
            if unit == "kilometers":
                max_distance = max_distance * 1000
            
            accessibility_scores = []
            
            for idx, pop_point in population_gdf.iterrows():
                # Calculate distances to all facilities
                distances = facilities_gdf.geometry.distance(pop_point.geometry)
                
                # Find facilities within max distance
                accessible_facilities = distances[distances <= max_distance]
                
                if len(accessible_facilities) > 0:
                    # Calculate accessibility score (inverse of average distance)
                    avg_distance = accessible_facilities.mean()
                    score = max(0, 1 - (avg_distance / max_distance))
                else:
                    score = 0
                
                accessibility_scores.append({
                    'latitude': pop_point['latitude'],
                    'longitude': pop_point['longitude'],
                    'accessibility_score': score,
                    'nearest_facility_distance': distances.min(),
                    'accessible_facilities_count': len(accessible_facilities)
                })
            
            # Convert back to WGS84 for final result
            result_gdf = gpd.GeoDataFrame(
                accessibility_scores,
                geometry=[Point(s['lng'], s['lat']) for s in accessibility_scores],
                crs="EPSG:4326"
            )
            
            result_geojson = json.loads(result_gdf.to_json())
            
            return {
                "accessibility_scores": result_geojson,
                "average_score": np.mean([s['accessibility_score'] for s in accessibility_scores]),
                "max_distance": max_distance,
                "unit": unit,
                "facilities_count": len(facilities),
                "population_points_count": len(population_points)
            }
        except Exception as e:
            raise Exception(f"Error calculating accessibility score: {str(e)}")
    
    def generate_terrain_analysis(self, bounds: Dict[str, float], resolution: int = 100) -> Dict[str, Any]:
        """Generate terrain analysis for given bounds"""
        try:
            min_lat, max_lat = bounds['min_lat'], bounds['max_lat']
            min_lon, max_lon = bounds['min_lon'], bounds['max_lon']
            
            # Create elevation grid (simplified - in real implementation, use elevation data)
            lat_range = np.linspace(min_lat, max_lat, resolution)
            lon_range = np.linspace(min_lon, max_lon, resolution)
            
            # Generate synthetic elevation data (replace with real elevation API)
            elevation_grid = np.zeros((resolution, resolution))
            for i, lat in enumerate(lat_range):
                for j, lon in enumerate(lon_range):
                    # Simple elevation model (replace with real data)
                    elevation_grid[i, j] = 1000 + 500 * np.sin(lat * np.pi / 180) * np.cos(lon * np.pi / 180)
            
            # Calculate slope and aspect
            slope_grid = np.gradient(elevation_grid)[0]  # Simplified slope calculation
            aspect_grid = np.gradient(elevation_grid)[1]  # Simplified aspect calculation
            
            # Create terrain features
            terrain_features = {
                "elevation_range": {
                    "min": float(elevation_grid.min()),
                    "max": float(elevation_grid.max()),
                    "mean": float(elevation_grid.mean())
                },
                "slope_range": {
                    "min": float(slope_grid.min()),
                    "max": float(slope_grid.max()),
                    "mean": float(slope_grid.mean())
                },
                "aspect_range": {
                    "min": float(aspect_grid.min()),
                    "max": float(aspect_grid.max()),
                    "mean": float(aspect_grid.mean())
                },
                "bounds": bounds,
                "resolution": resolution
            }
            
            return terrain_features
        except Exception as e:
            raise Exception(f"Error generating terrain analysis: {str(e)}")
    
    def calculate_land_use_suitability(self, point: Dict, land_use_type: str = "residential") -> Dict[str, Any]:
        """Calculate land use suitability for a given point"""
        try:
            lat, lon = point['latitude'], point['longitude']
            
            # Simplified suitability scoring (replace with real criteria)
            suitability_factors = {
                "elevation": 0.8,  # Higher elevation generally better
                "slope": 0.7,      # Lower slope generally better
                "proximity_to_water": 0.6,  # Moderate proximity to water
                "accessibility": 0.9,  # High accessibility important
                "disaster_risk": 0.3  # Low disaster risk important
            }
            
            # Calculate individual scores (simplified)
            elevation_score = min(1.0, max(0.0, (1000 - abs(1000 - 500)) / 1000))
            slope_score = min(1.0, max(0.0, (15 - abs(15 - 5)) / 15))
            water_proximity_score = 0.6  # Simplified
            accessibility_score = 0.8  # Simplified
            disaster_risk_score = 0.7  # Simplified
            
            # Weighted suitability score
            weights = {
                "residential": [0.2, 0.2, 0.1, 0.3, 0.2],
                "commercial": [0.1, 0.1, 0.2, 0.4, 0.2],
                "industrial": [0.1, 0.1, 0.3, 0.3, 0.2],
                "agricultural": [0.1, 0.3, 0.4, 0.1, 0.1]
            }
            
            land_use_weights = weights.get(land_use_type, weights["residential"])
            scores = [elevation_score, slope_score, water_proximity_score, accessibility_score, disaster_risk_score]
            
            suitability_score = sum(w * s for w, s in zip(land_use_weights, scores))
            
            return {
                "point": point,
                "land_use_type": land_use_type,
                "suitability_score": suitability_score,
                "individual_scores": {
                    "elevation": elevation_score,
                    "slope": slope_score,
                    "water_proximity": water_proximity_score,
                    "accessibility": accessibility_score,
                    "disaster_risk": disaster_risk_score
                },
                "weights": land_use_weights,
                "recommendation": "Suitable" if suitability_score > 0.6 else "Not Suitable"
            }
        except Exception as e:
            raise Exception(f"Error calculating land use suitability: {str(e)}")
