"""
Disaster analysis service
Handles flood, cloudburst, and other disaster risk assessment
Focus on Uttarakhand disaster events
"""

import pandas as pd
import numpy as np
import geopandas as gpd
from shapely.geometry import Point
from sqlalchemy.orm import Session
from typing import List, Dict, Any, Optional
from datetime import datetime, timedelta
import json

class DisasterService:
    """Service for disaster risk assessment and analysis"""
    
    def __init__(self):
        # Uttarakhand disaster data (sample data based on recent events)
        self.uttarakhand_disasters = self._load_uttarakhand_disaster_data()
    
    def _load_uttarakhand_disaster_data(self) -> pd.DataFrame:
        """Load sample Uttarakhand disaster data"""
        disaster_data = [
            {
                'event_type': 'cloudburst',
                'location': 'Kedarnath',
                'district': 'Rudraprayag',
                'latitude': 30.7353,
                'longitude': 79.0669,
                'severity': 'critical',
                'casualties': 5000,
                'affected_population': 100000,
                'economic_loss': 5000000000,
                'event_date': '2013-06-16',
                'description': 'Massive cloudburst and flash floods in Kedarnath'
            },
            {
                'event_type': 'flood',
                'location': 'Rishikesh',
                'district': 'Dehradun',
                'latitude': 30.0869,
                'longitude': 78.2676,
                'severity': 'high',
                'casualties': 200,
                'affected_population': 50000,
                'economic_loss': 2000000000,
                'event_date': '2021-10-18',
                'description': 'Heavy rainfall and flooding in Rishikesh'
            },
            {
                'event_type': 'cloudburst',
                'location': 'Chamoli',
                'district': 'Chamoli',
                'latitude': 30.3165,
                'longitude': 79.3163,
                'severity': 'critical',
                'casualties': 200,
                'affected_population': 25000,
                'economic_loss': 1000000000,
                'event_date': '2021-02-07',
                'description': 'Glacial lake outburst flood in Chamoli'
            },
            {
                'event_type': 'landslide',
                'location': 'Mana',
                'district': 'Chamoli',
                'latitude': 30.7500,
                'longitude': 79.5000,
                'severity': 'medium',
                'casualties': 50,
                'affected_population': 5000,
                'economic_loss': 500000000,
                'event_date': '2022-08-15',
                'description': 'Landslide triggered by heavy rainfall'
            },
            # 2025 Disaster Events
            {
                'event_type': 'cloudburst',
                'location': 'Badrinath',
                'district': 'Chamoli',
                'latitude': 30.7448,
                'longitude': 79.4940,
                'severity': 'critical',
                'casualties': 150,
                'affected_population': 15000,
                'economic_loss': 1200000000,
                'event_date': '2025-07-12',
                'description': 'Severe cloudburst in Badrinath causing flash floods and infrastructure damage'
            },
            {
                'event_type': 'flood',
                'location': 'Haridwar',
                'district': 'Haridwar',
                'latitude': 29.9457,
                'longitude': 78.1642,
                'severity': 'high',
                'casualties': 75,
                'affected_population': 80000,
                'economic_loss': 3000000000,
                'event_date': '2025-08-25',
                'description': 'Monsoon flooding in Haridwar affecting religious tourism and local population'
            },
            {
                'event_type': 'landslide',
                'location': 'Uttarkashi',
                'district': 'Uttarkashi',
                'latitude': 30.7298,
                'longitude': 78.4435,
                'severity': 'high',
                'casualties': 120,
                'affected_population': 12000,
                'economic_loss': 800000000,
                'event_date': '2025-09-03',
                'description': 'Major landslide in Uttarkashi blocking national highway and affecting connectivity'
            },
            {
                'event_type': 'cloudburst',
                'location': 'Gangotri',
                'district': 'Uttarkashi',
                'latitude': 30.9950,
                'longitude': 78.9390,
                'severity': 'critical',
                'casualties': 80,
                'affected_population': 10000,
                'economic_loss': 1500000000,
                'event_date': '2025-06-28',
                'description': 'Cloudburst near Gangotri causing glacial lake outburst and downstream flooding'
            },
            {
                'event_type': 'flood',
                'location': 'Nainital',
                'district': 'Nainital',
                'latitude': 29.3910,
                'longitude': 79.4542,
                'severity': 'medium',
                'casualties': 25,
                'affected_population': 35000,
                'economic_loss': 600000000,
                'event_date': '2025-07-30',
                'description': 'Heavy rainfall causing lake overflow and urban flooding in Nainital'
            },
            {
                'event_type': 'landslide',
                'location': 'Mussoorie',
                'district': 'Dehradun',
                'latitude': 30.4598,
                'longitude': 78.0644,
                'severity': 'medium',
                'casualties': 40,
                'affected_population': 8000,
                'economic_loss': 400000000,
                'event_date': '2025-08-12',
                'description': 'Landslide in Mussoorie affecting hill station tourism and local infrastructure'
            },
            {
                'event_type': 'cloudburst',
                'location': 'Yamunotri',
                'district': 'Uttarkashi',
                'latitude': 31.0130,
                'longitude': 78.4590,
                'severity': 'high',
                'casualties': 60,
                'affected_population': 6000,
                'economic_loss': 700000000,
                'event_date': '2025-09-18',
                'description': 'Cloudburst near Yamunotri causing flash floods and affecting pilgrimage routes'
            },
            {
                'event_type': 'flood',
                'location': 'Almora',
                'district': 'Almora',
                'latitude': 29.5905,
                'longitude': 79.6532,
                'severity': 'medium',
                'casualties': 30,
                'affected_population': 25000,
                'economic_loss': 500000000,
                'event_date': '2025-08-05',
                'description': 'River flooding in Almora affecting agricultural areas and rural settlements'
            }
        ]
        return pd.DataFrame(disaster_data)
    
    def assess_flood_risk(self, latitude: float, longitude: float, 
                         elevation: float, population_density: float) -> Dict[str, Any]:
        """Assess flood risk for a given location"""
        try:
            # Risk factors
            elevation_risk = max(0, 1 - (elevation / 2000))  # Higher elevation = lower risk
            population_risk = min(1, population_density / 1000)  # Higher density = higher risk
            
            # Distance to recent disaster events
            point = Point(longitude, latitude)
            min_distance = float('inf')
            
            for _, disaster in self.uttarakhand_disasters.iterrows():
                disaster_point = Point(disaster['longitude'], disaster['latitude'])
                distance = point.distance(disaster_point)
                min_distance = min(min_distance, distance)
            
            proximity_risk = max(0, 1 - (min_distance / 100000))  # Closer to disasters = higher risk
            
            # Calculate overall flood risk
            flood_risk = (elevation_risk * 0.4 + population_risk * 0.3 + proximity_risk * 0.3)
            
            return {
                'flood_risk': min(1.0, flood_risk),
                'elevation_risk': elevation_risk,
                'population_risk': population_risk,
                'proximity_risk': proximity_risk,
                'risk_level': self._get_risk_level(flood_risk)
            }
        except Exception as e:
            raise Exception(f"Error assessing flood risk: {str(e)}")
    
    def assess_cloudburst_risk(self, latitude: float, longitude: float, 
                              elevation: float, slope: float) -> Dict[str, Any]:
        """Assess cloudburst risk for a given location"""
        try:
            # Risk factors
            elevation_risk = min(1, elevation / 3000)  # Higher elevation = higher risk
            slope_risk = min(1, slope / 45)  # Steeper slope = higher risk
            
            # Distance to recent cloudburst events
            point = Point(longitude, latitude)
            min_distance = float('inf')
            
            cloudburst_events = self.uttarakhand_disasters[
                self.uttarakhand_disasters['event_type'] == 'cloudburst'
            ]
            
            for _, disaster in cloudburst_events.iterrows():
                disaster_point = Point(disaster['longitude'], disaster['latitude'])
                distance = point.distance(disaster_point)
                min_distance = min(min_distance, distance)
            
            proximity_risk = max(0, 1 - (min_distance / 50000))
            
            # Calculate overall cloudburst risk
            cloudburst_risk = (elevation_risk * 0.4 + slope_risk * 0.3 + proximity_risk * 0.3)
            
            return {
                'cloudburst_risk': min(1.0, cloudburst_risk),
                'elevation_risk': elevation_risk,
                'slope_risk': slope_risk,
                'proximity_risk': proximity_risk,
                'risk_level': self._get_risk_level(cloudburst_risk)
            }
        except Exception as e:
            raise Exception(f"Error assessing cloudburst risk: {str(e)}")
    
    def assess_landslide_risk(self, latitude: float, longitude: float, 
                            elevation: float, slope: float, 
                            soil_type: str) -> Dict[str, Any]:
        """Assess landslide risk for a given location"""
        try:
            # Risk factors
            elevation_risk = min(1, elevation / 2500)
            slope_risk = min(1, slope / 30)
            
            # Soil type risk (simplified)
            soil_risk_map = {
                'clay': 0.8,
                'silt': 0.6,
                'sand': 0.4,
                'rock': 0.2
            }
            soil_risk = soil_risk_map.get(soil_type.lower(), 0.5)
            
            # Distance to recent landslide events
            point = Point(longitude, latitude)
            min_distance = float('inf')
            
            landslide_events = self.uttarakhand_disasters[
                self.uttarakhand_disasters['event_type'] == 'landslide'
            ]
            
            for _, disaster in landslide_events.iterrows():
                disaster_point = Point(disaster['longitude'], disaster['latitude'])
                distance = point.distance(disaster_point)
                min_distance = min(min_distance, distance)
            
            proximity_risk = max(0, 1 - (min_distance / 75000))
            
            # Calculate overall landslide risk
            landslide_risk = (elevation_risk * 0.3 + slope_risk * 0.4 + 
                            soil_risk * 0.2 + proximity_risk * 0.1)
            
            return {
                'landslide_risk': min(1.0, landslide_risk),
                'elevation_risk': elevation_risk,
                'slope_risk': slope_risk,
                'soil_risk': soil_risk,
                'proximity_risk': proximity_risk,
                'risk_level': self._get_risk_level(landslide_risk)
            }
        except Exception as e:
            raise Exception(f"Error assessing landslide risk: {str(e)}")
    
    def get_comprehensive_risk_assessment(self, latitude: float, longitude: float,
                                        elevation: float, slope: float,
                                        population_density: float,
                                        soil_type: str = 'clay') -> Dict[str, Any]:
        """Get comprehensive risk assessment for all disaster types"""
        try:
            flood_risk = self.assess_flood_risk(latitude, longitude, elevation, population_density)
            cloudburst_risk = self.assess_cloudburst_risk(latitude, longitude, elevation, slope)
            landslide_risk = self.assess_landslide_risk(latitude, longitude, elevation, slope, soil_type)
            
            # Calculate overall risk
            overall_risk = (flood_risk['flood_risk'] * 0.4 + 
                          cloudburst_risk['cloudburst_risk'] * 0.4 + 
                          landslide_risk['landslide_risk'] * 0.2)
            
            return {
                'location': {'latitude': latitude, 'longitude': longitude},
                'overall_risk': min(1.0, overall_risk),
                'overall_risk_level': self._get_risk_level(overall_risk),
                'flood_risk': flood_risk,
                'cloudburst_risk': cloudburst_risk,
                'landslide_risk': landslide_risk,
                'recommendations': self._get_risk_recommendations(overall_risk, flood_risk, cloudburst_risk, landslide_risk)
            }
        except Exception as e:
            raise Exception(f"Error getting comprehensive risk assessment: {str(e)}")
    
    def get_evacuation_centers(self, affected_area_bounds: Dict[str, float],
                              population_density: float) -> List[Dict[str, Any]]:
        """Get recommended evacuation centers for affected area"""
        try:
            # Sample evacuation centers (in real implementation, this would be from database)
            evacuation_centers = [
                {
                    'name': 'Dehradun Relief Center',
                    'latitude': 30.3165,
                    'longitude': 78.0322,
                    'capacity': 5000,
                    'facilities': ['medical', 'food', 'shelter'],
                    'accessibility': 'high'
                },
                {
                    'name': 'Rishikesh Emergency Shelter',
                    'latitude': 30.0869,
                    'longitude': 78.2676,
                    'capacity': 3000,
                    'facilities': ['medical', 'food'],
                    'accessibility': 'medium'
                },
                {
                    'name': 'Haridwar Relief Camp',
                    'latitude': 29.9457,
                    'longitude': 78.1642,
                    'capacity': 4000,
                    'facilities': ['medical', 'food', 'shelter', 'communication'],
                    'accessibility': 'high'
                }
            ]
            
            # Filter centers within reasonable distance
            filtered_centers = []
            for center in evacuation_centers:
                # Simple distance check (in real implementation, use proper spatial queries)
                if (affected_area_bounds['minx'] <= center['longitude'] <= affected_area_bounds['maxx'] and
                    affected_area_bounds['miny'] <= center['latitude'] <= affected_area_bounds['maxy']):
                    filtered_centers.append(center)
            
            return filtered_centers
        except Exception as e:
            raise Exception(f"Error getting evacuation centers: {str(e)}")
    
    def _get_risk_level(self, risk_score: float) -> str:
        """Convert risk score to risk level"""
        if risk_score < 0.3:
            return 'low'
        elif risk_score < 0.6:
            return 'medium'
        elif risk_score < 0.8:
            return 'high'
        else:
            return 'critical'
    
    def _get_risk_recommendations(self, overall_risk: float, flood_risk: Dict, 
                                cloudburst_risk: Dict, landslide_risk: Dict) -> List[str]:
        """Get risk mitigation recommendations"""
        recommendations = []
        
        if overall_risk > 0.7:
            recommendations.append("Immediate evacuation recommended")
            recommendations.append("Establish emergency communication systems")
        
        if flood_risk['flood_risk'] > 0.6:
            recommendations.append("Implement flood barriers and drainage systems")
            recommendations.append("Elevate critical infrastructure")
        
        if cloudburst_risk['cloudburst_risk'] > 0.6:
            recommendations.append("Install early warning systems for cloudbursts")
            recommendations.append("Avoid construction in high-risk areas")
        
        if landslide_risk['landslide_risk'] > 0.6:
            recommendations.append("Implement slope stabilization measures")
            recommendations.append("Monitor soil conditions regularly")
        
        if not recommendations:
            recommendations.append("Continue monitoring and maintain current safety measures")
        
        return recommendations
    
    def get_disasters_in_bounds(self, bounds: Dict[str, float]) -> List[Dict]:
        """Get disasters within specified geographic bounds"""
        try:
            min_lat = bounds.get('min_lat', -90)
            max_lat = bounds.get('max_lat', 90)
            min_lng = bounds.get('min_lng', -180)
            max_lng = bounds.get('max_lng', 180)
            
            # Filter disasters within bounds
            disasters_in_bounds = []
            for disaster in self.uttarakhand_disasters:
                lat = disaster.get('latitude', 0)
                lng = disaster.get('longitude', 0)
                
                if (min_lat <= lat <= max_lat and min_lng <= lng <= max_lng):
                    disasters_in_bounds.append(disaster)
            
            return disasters_in_bounds
        except Exception as e:
            print(f"Error getting disasters in bounds: {str(e)}")
            return []

# Create a global instance for easy import
disaster_service = DisasterService()

def get_disasters_in_bounds(bounds: Dict[str, float]) -> List[Dict]:
    """Helper function to get disasters in bounds"""
    return disaster_service.get_disasters_in_bounds(bounds)
