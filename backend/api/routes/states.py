from fastapi import APIRouter, HTTPException, Query
from typing import List, Optional
import json
import os
from datetime import datetime, timedelta
import statistics

router = APIRouter()

# Load states data
def load_states_data():
    try:
        with open('data/indian_states_disasters.json', 'r', encoding='utf-8') as f:
            return json.load(f)
    except FileNotFoundError:
        return {"states": {}}

@router.get("/list")
async def get_states_list():
    """Get list of all available states"""
    data = load_states_data()
    states = []
    
    for code, state_info in data["states"].items():
        states.append({
            "code": code,
            "name": state_info["name"],
            "capital": state_info["capital"],
            "coordinates": state_info["coordinates"],
            "zoom": state_info["zoom"],
            "disaster_count": len(state_info.get("disasters", []))
        })
    
    return {"states": states}

@router.get("/{state_code}")
async def get_state_data(state_code: str):
    """Get detailed data for a specific state"""
    data = load_states_data()
    
    if state_code not in data["states"]:
        raise HTTPException(status_code=404, detail=f"State {state_code} not found")
    
    state_info = data["states"][state_code]
    return {
        "code": state_code,
        "name": state_info["name"],
        "capital": state_info["capital"],
        "coordinates": state_info["coordinates"],
        "zoom": state_info["zoom"],
        "disasters": state_info["disasters"]
    }

@router.get("/{state_code}/disasters")
async def get_state_disasters(
    state_code: str,
    event_type: Optional[str] = None,
    severity: Optional[str] = None,
    year_from: Optional[int] = None,
    year_to: Optional[int] = None,
    limit: int = Query(100, le=1000)
):
    """Get filtered disaster events for a state"""
    data = load_states_data()
    
    if state_code not in data["states"]:
        raise HTTPException(status_code=404, detail=f"State {state_code} not found")
    
    disasters = data["states"][state_code]["disasters"]
    
    # Apply filters
    filtered_disasters = disasters
    
    if event_type:
        filtered_disasters = [d for d in filtered_disasters if d["event_type"] == event_type]
    
    if severity:
        filtered_disasters = [d for d in filtered_disasters if d["severity"] == severity]
    
    if year_from:
        filtered_disasters = [d for d in filtered_disasters if int(d["event_date"][:4]) >= year_from]
    
    if year_to:
        filtered_disasters = [d for d in filtered_disasters if int(d["event_date"][:4]) <= year_to]
    
    # Sort by date (most recent first)
    filtered_disasters.sort(key=lambda x: x["event_date"], reverse=True)
    
    return {
        "state_code": state_code,
        "state_name": data["states"][state_code]["name"],
        "total_count": len(filtered_disasters),
        "disasters": filtered_disasters[:limit]
    }

@router.get("/{state_code}/analytics")
async def get_state_analytics(state_code: str):
    """Get comprehensive analytics for a state"""
    data = load_states_data()
    
    if state_code not in data["states"]:
        raise HTTPException(status_code=404, detail=f"State {state_code} not found")
    
    disasters = data["states"][state_code]["disasters"]
    
    if not disasters:
        return {
            "state_code": state_code,
            "state_name": data["states"][state_code]["name"],
            "analytics": {
                "total_disasters": 0,
                "message": "No disaster data available for this state"
            }
        }
    
    # Calculate analytics
    total_casualties = sum(d.get("casualties", 0) for d in disasters)
    total_economic_loss = sum(d.get("economic_loss", 0) for d in disasters)
    
    # Disaster types distribution
    disaster_types = {}
    for disaster in disasters:
        event_type = disaster["event_type"]
        disaster_types[event_type] = disaster_types.get(event_type, 0) + 1
    
    # Severity distribution
    severity_dist = {}
    for disaster in disasters:
        severity = disaster["severity"]
        severity_dist[severity] = severity_dist.get(severity, 0) + 1
    
    # Year-wise distribution
    year_dist = {}
    for disaster in disasters:
        year = int(disaster["event_date"][:4])
        year_dist[year] = year_dist.get(year, 0) + 1
    
    # Most affected districts
    district_impact = {}
    for disaster in disasters:
        district = disaster["district"]
        
        # Handle "Multiple" districts by using affected_areas
        if district == "Multiple" and "affected_areas" in disaster:
            # Split the disaster impact across all affected areas
            affected_areas = disaster["affected_areas"]
            if affected_areas and len(affected_areas) > 0:
                casualties_per_area = disaster.get("casualties", 0) / len(affected_areas)
                economic_loss_per_area = disaster.get("economic_loss", 0) / len(affected_areas)
                
                for area in affected_areas:
                    if area not in district_impact:
                        district_impact[area] = {
                            "disaster_count": 0,
                            "total_casualties": 0,
                            "total_economic_loss": 0
                        }
                    district_impact[area]["disaster_count"] += 1
                    district_impact[area]["total_casualties"] += casualties_per_area
                    district_impact[area]["total_economic_loss"] += economic_loss_per_area
        else:
            # Handle single district
            if district not in district_impact:
                district_impact[district] = {
                    "disaster_count": 0,
                    "total_casualties": 0,
                    "total_economic_loss": 0
                }
            district_impact[district]["disaster_count"] += 1
            district_impact[district]["total_casualties"] += disaster.get("casualties", 0)
            district_impact[district]["total_economic_loss"] += disaster.get("economic_loss", 0)
    
    # Sort districts by impact (show ALL districts, not just top 10)
    all_affected_districts = sorted(
        district_impact.items(),
        key=lambda x: x[1]["disaster_count"],
        reverse=True
    )
    
    # Recent trends (last 5 years)
    current_year = datetime.now().year
    recent_disasters = [
        d for d in disasters 
        if int(d["event_date"][:4]) >= current_year - 5
    ]
    
    # Risk assessment
    risk_factors = {
        "high_frequency": len([d for d in disasters if int(d["event_date"][:4]) >= current_year - 3]) >= 3,
        "high_casualties": total_casualties > 1000,
        "high_economic_impact": total_economic_loss > 10000000000,
        "recent_severe": len([d for d in recent_disasters if d["severity"] == "extreme"]) > 0
    }
    
    risk_score = sum(risk_factors.values()) / len(risk_factors) * 100
    
    return {
        "state_code": state_code,
        "state_name": data["states"][state_code]["name"],
        "analytics": {
            "overview": {
                "total_disasters": len(disasters),
                "total_casualties": total_casualties,
                "total_economic_loss": total_economic_loss,
                "average_casualties_per_disaster": total_casualties / len(disasters) if disasters else 0,
                "average_economic_loss_per_disaster": total_economic_loss / len(disasters) if disasters else 0
            },
            "distribution": {
                "disaster_types": disaster_types,
                "severity": severity_dist,
                "by_year": year_dist
            },
            "geography": {
                "most_affected_districts": [
                    {
                        "district": district,
                        "disaster_count": data["disaster_count"],
                        "total_casualties": data["total_casualties"],
                        "total_economic_loss": data["total_economic_loss"]
                    }
                    for district, data in all_affected_districts
                ]
            },
            "trends": {
                "recent_disasters_5_years": len(recent_disasters),
                "most_common_type_recent": max(disaster_types.items(), key=lambda x: x[1])[0] if disaster_types else None,
                "trending_severity": max(severity_dist.items(), key=lambda x: x[1])[0] if severity_dist else None
            },
            "risk_assessment": {
                "risk_score": round(risk_score, 1),
                "risk_level": "High" if risk_score > 70 else "Medium" if risk_score > 40 else "Low",
                "risk_factors": risk_factors,
                "recommendations": generate_recommendations(risk_factors, disaster_types)
            }
        }
    }

def generate_recommendations(risk_factors, disaster_types):
    """Generate recommendations based on risk factors and disaster types"""
    recommendations = []
    
    if risk_factors["high_frequency"]:
        recommendations.append("Implement early warning systems due to high disaster frequency")
    
    if risk_factors["high_casualties"]:
        recommendations.append("Strengthen emergency response and evacuation procedures")
    
    if risk_factors["high_economic_impact"]:
        recommendations.append("Develop comprehensive disaster insurance and recovery programs")
    
    if "flood" in disaster_types:
        recommendations.append("Invest in flood management infrastructure and drainage systems")
    
    if "cyclone" in disaster_types:
        recommendations.append("Strengthen cyclone shelters and coastal protection measures")
    
    if "earthquake" in disaster_types:
        recommendations.append("Enforce earthquake-resistant building codes and retrofitting")
    
    if "landslide" in disaster_types:
        recommendations.append("Implement slope stabilization and monitoring systems")
    
    return recommendations

@router.get("/{state_code}/predictions")
async def get_disaster_predictions(state_code: str):
    """Get disaster risk predictions for a state"""
    data = load_states_data()
    
    if state_code not in data["states"]:
        raise HTTPException(status_code=404, detail=f"State {state_code} not found")
    
    disasters = data["states"][state_code]["disasters"]
    
    # Simple prediction model based on historical patterns
    current_year = datetime.now().year
    
    # Analyze historical patterns
    disaster_frequency = {}
    seasonal_patterns = {}
    
    for disaster in disasters:
        year = int(disaster["event_date"][:4])
        month = int(disaster["event_date"][5:7])
        event_type = disaster["event_type"]
        
        # Frequency analysis
        if event_type not in disaster_frequency:
            disaster_frequency[event_type] = []
        disaster_frequency[event_type].append(year)
        
        # Seasonal analysis
        season = get_season(month)
        if event_type not in seasonal_patterns:
            seasonal_patterns[event_type] = {}
        seasonal_patterns[event_type][season] = seasonal_patterns[event_type].get(season, 0) + 1
    
    # Generate predictions
    predictions = []
    
    for event_type, years in disaster_frequency.items():
        if len(years) >= 2:
            # Calculate average interval between disasters
            years_sorted = sorted(years)
            intervals = [years_sorted[i+1] - years_sorted[i] for i in range(len(years_sorted)-1)]
            avg_interval = statistics.mean(intervals) if intervals else 5
            
            last_disaster_year = max(years)
            next_predicted_year = last_disaster_year + int(avg_interval)
            
            # Find most likely season
            most_likely_season = max(seasonal_patterns[event_type].items(), key=lambda x: x[1])[0] if event_type in seasonal_patterns else "Unknown"
            
            predictions.append({
                "event_type": event_type,
                "probability": min(100, max(20, 100 - (current_year - last_disaster_year) * 10)),
                "next_predicted_year": next_predicted_year,
                "most_likely_season": most_likely_season,
                "confidence": "High" if len(years) >= 5 else "Medium" if len(years) >= 3 else "Low"
            })
    
    return {
        "state_code": state_code,
        "state_name": data["states"][state_code]["name"],
        "predictions": predictions,
        "methodology": "Based on historical frequency and seasonal patterns",
        "last_updated": datetime.now().isoformat()
    }

def get_season(month):
    """Get season based on month"""
    if month in [12, 1, 2]:
        return "Winter"
    elif month in [3, 4, 5]:
        return "Spring"
    elif month in [6, 7, 8, 9]:
        return "Monsoon"
    else:
        return "Autumn"
