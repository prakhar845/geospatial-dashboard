"""
Geospatial data processing service
Handles spatial operations, data manipulation, and visualization
"""

import geopandas as gpd
import pandas as pd
import numpy as np
from shapely.geometry import Point, Polygon
from sqlalchemy.orm import Session
from typing import List, Dict, Any, Optional
import json
import os
from datetime import datetime

class GeospatialService:
    """Service for geospatial data processing and analysis"""
    
    def __init__(self):
        self.supported_formats = ['.shp', '.geojson', '.csv', '.json']
    
    def load_geospatial_data(self, file_path: str, file_type: str) -> gpd.GeoDataFrame:
        """Load geospatial data from various formats"""
        try:
            if file_type.lower() == 'shp':
                return gpd.read_file(file_path)
            elif file_type.lower() in ['geojson', 'json']:
                return gpd.read_file(file_path)
            elif file_type.lower() == 'csv':
                df = pd.read_csv(file_path)
                # Assume latitude and longitude columns exist
                if 'latitude' in df.columns and 'longitude' in df.columns:
                    geometry = [Point(xy) for xy in zip(df['longitude'], df['latitude'])]
                    return gpd.GeoDataFrame(df, geometry=geometry)
                else:
                    raise ValueError("CSV must contain 'latitude' and 'longitude' columns")
            else:
                raise ValueError(f"Unsupported file type: {file_type}")
        except Exception as e:
            raise Exception(f"Error loading geospatial data: {str(e)}")
    
    def perform_spatial_join(self, left_gdf: gpd.GeoDataFrame, 
                           right_gdf: gpd.GeoDataFrame, 
                           how: str = 'inner') -> gpd.GeoDataFrame:
        """Perform spatial join between two GeoDataFrames"""
        try:
            # Ensure both GeoDataFrames have the same CRS
            if left_gdf.crs != right_gdf.crs:
                right_gdf = right_gdf.to_crs(left_gdf.crs)
            
            return gpd.sjoin(left_gdf, right_gdf, how=how)
        except Exception as e:
            raise Exception(f"Error performing spatial join: {str(e)}")
    
    def calculate_buffers(self, gdf: gpd.GeoDataFrame, 
                         distance: float, 
                         unit: str = 'meters') -> gpd.GeoDataFrame:
        """Calculate buffers around geometries"""
        try:
            # Convert distance to meters if needed
            if unit == 'kilometers':
                distance = distance * 1000
            
            buffered_gdf = gdf.copy()
            buffered_gdf['geometry'] = gdf.geometry.buffer(distance)
            return buffered_gdf
        except Exception as e:
            raise Exception(f"Error calculating buffers: {str(e)}")
    
    def calculate_density(self, gdf: gpd.GeoDataFrame, 
                         value_column: str, 
                         area_column: str = None) -> gpd.GeoDataFrame:
        """Calculate density values for geometries"""
        try:
            result_gdf = gdf.copy()
            
            if area_column and area_column in gdf.columns:
                result_gdf['density'] = gdf[value_column] / gdf[area_column]
            else:
                # Calculate area if not provided
                result_gdf['area'] = gdf.geometry.area
                result_gdf['density'] = gdf[value_column] / result_gdf['area']
            
            return result_gdf
        except Exception as e:
            raise Exception(f"Error calculating density: {str(e)}")
    
    def find_points_within_polygon(self, points_gdf: gpd.GeoDataFrame, 
                                 polygon_gdf: gpd.GeoDataFrame) -> gpd.GeoDataFrame:
        """Find points that fall within polygons"""
        try:
            # Ensure same CRS
            if points_gdf.crs != polygon_gdf.crs:
                points_gdf = points_gdf.to_crs(polygon_gdf.crs)
            
            # Perform spatial join
            result = gpd.sjoin(points_gdf, polygon_gdf, how='inner', predicate='within')
            return result
        except Exception as e:
            raise Exception(f"Error finding points within polygon: {str(e)}")
    
    def calculate_distance_matrix(self, gdf1: gpd.GeoDataFrame, 
                                gdf2: gpd.GeoDataFrame) -> np.ndarray:
        """Calculate distance matrix between two sets of geometries"""
        try:
            # Ensure same CRS
            if gdf1.crs != gdf2.crs:
                gdf2 = gdf2.to_crs(gdf1.crs)
            
            # Calculate centroids
            centroids1 = gdf1.geometry.centroid
            centroids2 = gdf2.geometry.centroid
            
            # Calculate distance matrix
            distances = np.zeros((len(centroids1), len(centroids2)))
            
            for i, point1 in enumerate(centroids1):
                for j, point2 in enumerate(centroids2):
                    distances[i, j] = point1.distance(point2)
            
            return distances
        except Exception as e:
            raise Exception(f"Error calculating distance matrix: {str(e)}")
    
    def aggregate_by_geometry(self, gdf: gpd.GeoDataFrame, 
                            group_column: str, 
                            agg_columns: Dict[str, str]) -> gpd.GeoDataFrame:
        """Aggregate data by geometry groups"""
        try:
            # Group by geometry and aggregate
            grouped = gdf.groupby(group_column).agg(agg_columns).reset_index()
            
            # Get representative geometry for each group
            geometry_groups = gdf.groupby(group_column)['geometry'].first()
            grouped = grouped.merge(geometry_groups, left_on=group_column, right_index=True)
            
            return gpd.GeoDataFrame(grouped)
        except Exception as e:
            raise Exception(f"Error aggregating by geometry: {str(e)}")
    
    def convert_to_geojson(self, gdf: gpd.GeoDataFrame) -> Dict[str, Any]:
        """Convert GeoDataFrame to GeoJSON format"""
        try:
            return json.loads(gdf.to_json())
        except Exception as e:
            raise Exception(f"Error converting to GeoJSON: {str(e)}")
    
    def get_bounds(self, gdf: gpd.GeoDataFrame) -> Dict[str, float]:
        """Get bounding box of GeoDataFrame"""
        try:
            bounds = gdf.total_bounds
            return {
                'minx': bounds[0],
                'miny': bounds[1],
                'maxx': bounds[2],
                'maxy': bounds[3]
            }
        except Exception as e:
            raise Exception(f"Error getting bounds: {str(e)}")
    
    def filter_by_bounds(self, gdf: gpd.GeoDataFrame, 
                        minx: float, miny: float, 
                        maxx: float, maxy: float) -> gpd.GeoDataFrame:
        """Filter GeoDataFrame by bounding box"""
        try:
            # Create bounding box polygon
            bbox = Polygon([(minx, miny), (maxx, miny), (maxx, maxy), (minx, maxy)])
            bbox_gdf = gpd.GeoDataFrame([1], geometry=[bbox], crs=gdf.crs)
            
            # Filter by intersection
            filtered = gpd.sjoin(gdf, bbox_gdf, how='inner', predicate='intersects')
            return filtered.drop(columns=['index_right'])
        except Exception as e:
            raise Exception(f"Error filtering by bounds: {str(e)}")
