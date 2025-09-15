#!/usr/bin/env python3
"""
Interactive Geospatial Analysis Dashboard - Demo Script
Demonstrates key features and capabilities of the application
"""

import requests
import json
import time
import sys
from datetime import datetime

class DashboardDemo:
    def __init__(self, base_url="http://localhost:8000"):
        self.base_url = base_url
        self.session = requests.Session()
    
    def check_api_health(self):
        """Check if the API is running"""
        try:
            response = self.session.get(f"{self.base_url}/health")
            if response.status_code == 200:
                print("✅ API is running")
                return True
            else:
                print("❌ API is not responding correctly")
                return False
        except requests.exceptions.ConnectionError:
            print("❌ Cannot connect to API. Make sure the backend is running.")
            return False
    
    def demo_states_list(self):
        """Demonstrate states list API"""
        print("\n🌍 Multi-State Support Demo")
        print("=" * 30)
        
        try:
            response = self.session.get(f"{self.base_url}/api/states/list")
            if response.status_code == 200:
                data = response.json()
                states = data.get('states', [])
                
                print(f"📊 Supported States: {len(states)}")
                print("\n🗺️ Available States:")
                for state in states:
                    print(f"  • {state['name']} ({state['code']}) - {state['disaster_count']} disasters")
                
                return True
            else:
                print(f"❌ Failed to fetch states: {response.status_code}")
                return False
        except Exception as e:
            print(f"❌ Error fetching states: {e}")
            return False
    
    def demo_disaster_events(self):
        """Demonstrate disaster events API for multiple states"""
        print("\n🏔️  Multi-State Disaster Events Demo")
        print("=" * 40)
        
        # Test multiple states
        test_states = ['UK', 'KL', 'AS']  # Uttarakhand, Kerala, Assam
        
        for state_code in test_states:
            try:
                response = self.session.get(f"{self.base_url}/api/states/{state_code}/disasters")
                if response.status_code == 200:
                    data = response.json()
                    disasters = data.get('disasters', [])
                    state_name = data.get('state_name', state_code)
                    
                    print(f"\n📍 {state_name} ({state_code}):")
                    print(f"  📊 Total Disasters: {len(disasters)}")
                    print(f"  💀 Total Casualties: {data.get('total_casualties', 0):,}")
                    print(f"  💰 Economic Loss: ₹{data.get('total_economic_loss', 0) / 1000000000:.1f}B")
                    
                    # Show recent events
                    recent_events = sorted(disasters, key=lambda x: x['event_date'], reverse=True)[:3]
                    print("  📅 Recent Events:")
                    for event in recent_events:
                        print(f"    • {event['event_type'].upper()} in {event['location']} ({event['event_date']})")
                        print(f"      Severity: {event['severity']}, Casualties: {event['casualties']}")
                else:
                    print(f"  ❌ Failed to fetch {state_code} disasters: {response.status_code}")
            except Exception as e:
                print(f"  ❌ Error fetching {state_code} disasters: {e}")
        
        return True
    
    def demo_disaster_statistics(self):
        """Demonstrate disaster statistics API"""
        print("\n📈 Disaster Statistics Demo")
        print("=" * 30)
        
        try:
            response = self.session.get(f"{self.base_url}/api/disaster/disaster-statistics")
            if response.status_code == 200:
                data = response.json()
                
                print(f"📊 Total Events: {data.get('total_events', 0)}")
                print(f"💀 Total Casualties: {data.get('total_casualties', 0):,}")
                print(f"👥 Affected Population: {data.get('total_affected_population', 0):,}")
                print(f"💰 Economic Loss: ₹{data.get('total_economic_loss', 0) / 1000000000:.1f}B")
                
                print("\n📊 Event Type Distribution:")
                for event_type, count in data.get('event_type_distribution', {}).items():
                    print(f"  • {event_type.title()}: {count}")
                
                print("\n⚠️  Severity Distribution:")
                for severity, count in data.get('severity_distribution', {}).items():
                    print(f"  • {severity.title()}: {count}")
                
                return True
            else:
                print(f"❌ Failed to fetch statistics: {response.status_code}")
                return False
        except Exception as e:
            print(f"❌ Error fetching statistics: {e}")
            return False
    
    def demo_risk_assessment(self):
        """Demonstrate risk assessment API"""
        print("\n🔍 Risk Assessment Demo")
        print("=" * 25)
        
        # Test locations in Uttarakhand
        test_locations = [
            {
                "name": "Dehradun",
                "latitude": 30.3165,
                "longitude": 78.0322,
                "elevation": 600,
                "slope": 10,
                "population_density": 1200,
                "soil_type": "clay"
            },
            {
                "name": "Kedarnath",
                "latitude": 30.7353,
                "longitude": 79.0669,
                "elevation": 3500,
                "slope": 25,
                "population_density": 50,
                "soil_type": "rock"
            },
            {
                "name": "Rishikesh",
                "latitude": 30.0869,
                "longitude": 78.2676,
                "elevation": 400,
                "slope": 5,
                "population_density": 800,
                "soil_type": "silt"
            }
        ]
        
        for location in test_locations:
            print(f"\n📍 Assessing {location['name']}:")
            try:
                response = self.session.post(
                    f"{self.base_url}/api/disaster/risk-assessment",
                    json=location
                )
                
                if response.status_code == 200:
                    data = response.json()
                    overall_risk = data.get('overall_risk', 0)
                    risk_level = data.get('overall_risk_level', 'unknown')
                    
                    print(f"  Overall Risk: {overall_risk:.2f} ({risk_level.upper()})")
                    print(f"  Flood Risk: {data.get('flood_risk', {}).get('flood_risk', 0):.2f}")
                    print(f"  Cloudburst Risk: {data.get('cloudburst_risk', {}).get('cloudburst_risk', 0):.2f}")
                    print(f"  Landslide Risk: {data.get('landslide_risk', {}).get('landslide_risk', 0):.2f}")
                    
                    recommendations = data.get('recommendations', [])
                    if recommendations:
                        print(f"  Recommendations: {len(recommendations)} suggestions")
                else:
                    print(f"  ❌ Assessment failed: {response.status_code}")
            except Exception as e:
                print(f"  ❌ Error: {e}")
    
    def demo_ml_models(self):
        """Demonstrate ML models API"""
        print("\n🤖 Machine Learning Models Demo")
        print("=" * 35)
        
        try:
            # Get available models
            response = self.session.get(f"{self.base_url}/api/ml/models")
            if response.status_code == 200:
                data = response.json()
                models = data.get('models', [])
                
                print(f"📊 Available Models: {len(models)}")
                for model in models:
                    print(f"  • {model['name']} ({model['model_type']})")
                    print(f"    Accuracy: {model['accuracy']:.2%}")
                    print(f"    Trained: {model['training_date']}")
                
                # Demo flood prediction
                print("\n🌊 Flood Risk Prediction Demo:")
                flood_features = {
                    "elevation": 1000,
                    "slope": 15,
                    "population_density": 500,
                    "distance_to_river": 2000,
                    "rainfall_intensity": 100,
                    "soil_moisture": 0.7
                }
                
                response = self.session.post(
                    f"{self.base_url}/api/ml/predict/flood-risk",
                    json={"features": flood_features}
                )
                
                if response.status_code == 200:
                    data = response.json()
                    prediction = data.get('prediction', {})
                    print(f"  Predicted Flood Risk: {prediction.get('flood_risk', 0):.2f}")
                    print(f"  Risk Level: {prediction.get('risk_level', 'unknown').upper()}")
                else:
                    print(f"  ❌ Prediction failed: {response.status_code}")
                
                return True
            else:
                print(f"❌ Failed to fetch models: {response.status_code}")
                return False
        except Exception as e:
            print(f"❌ Error with ML models: {e}")
            return False
    
    def demo_spatial_analysis(self):
        """Demonstrate spatial analysis APIs"""
        print("\n🗺️  Spatial Analysis Demo")
        print("=" * 30)
        
        # Test polygon for spatial analysis
        test_polygon = [
            {"lat": 30.3165, "lng": 78.0322},
            {"lat": 30.3200, "lng": 78.0400},
            {"lat": 30.3100, "lng": 78.0500},
            {"lat": 30.3000, "lng": 78.0300}
        ]
        
        # Buffer Analysis Demo
        print("\n🔵 Buffer Analysis Demo:")
        try:
            response = self.session.post(
                f"{self.base_url}/api/spatial/buffer-zones",
                json={"points": test_polygon, "distance": 5000}
            )
            if response.status_code == 200:
                data = response.json()
                buffer_zones = data.get('buffer_zones', [])
                print(f"  ✅ Created {len(buffer_zones)} buffer zones")
                print(f"  📏 Total Area: {data.get('total_area', 0):,.2f} sq meters")
            else:
                print(f"  ❌ Buffer analysis failed: {response.status_code}")
        except Exception as e:
            print(f"  ❌ Buffer analysis error: {e}")
        
        # Hotspot Analysis Demo
        print("\n🔥 Hotspot Analysis Demo:")
        try:
            response = self.session.post(
                f"{self.base_url}/api/spatial/hotspot-analysis",
                json={"points": test_polygon, "state_code": "UK"}
            )
            if response.status_code == 200:
                data = response.json()
                hotspots = data.get('hotspots', [])
                all_points = data.get('all_points', [])
                print(f"  ✅ Found {len(hotspots)} hotspot clusters")
                print(f"  📍 Total Points Analyzed: {len(all_points)}")
                print(f"  🎯 Total Clusters: {data.get('total_clusters', 0)}")
            else:
                print(f"  ❌ Hotspot analysis failed: {response.status_code}")
        except Exception as e:
            print(f"  ❌ Hotspot analysis error: {e}")
        
        # Density Analysis Demo
        print("\n📊 Density Analysis Demo:")
        try:
            response = self.session.post(
                f"{self.base_url}/api/spatial/density-analysis",
                json={"points": test_polygon, "grid_size": 1000, "unit": "meters"}
            )
            if response.status_code == 200:
                data = response.json()
                density_grid = data.get('density_grid', [])
                print(f"  ✅ Created {len(density_grid)} density grid cells")
                print(f"  📈 Max Density: {data.get('max_density', 0):.2f}")
                print(f"  📉 Min Density: {data.get('min_density', 0):.2f}")
            else:
                print(f"  ❌ Density analysis failed: {response.status_code}")
        except Exception as e:
            print(f"  ❌ Density analysis error: {e}")
        
        return True
    
    def demo_urban_planning(self):
        """Demonstrate urban planning assessment API"""
        print("\n🏗️  Urban Planning Assessment Demo")
        print("=" * 40)
        
        # Test polygon for urban planning
        test_polygon = [
            {"lat": 30.3165, "lng": 78.0322},
            {"lat": 30.3200, "lng": 78.0400},
            {"lat": 30.3100, "lng": 78.0500},
            {"lat": 30.3000, "lng": 78.0300}
        ]
        
        try:
            response = self.session.post(
                f"{self.base_url}/api/spatial/analyze-area",
                json={"points": test_polygon, "state_code": "UK"}
            )
            if response.status_code == 200:
                data = response.json()
                area_analysis = data.get('area_analysis', {})
                urban_planning = data.get('urban_planning', {})
                disaster_analysis = data.get('disaster_analysis', {})
                
                print(f"  📏 Area: {area_analysis.get('area_hectares', 0):.2f} hectares")
                print(f"  📐 Perimeter: {area_analysis.get('perimeter_kilometers', 0):.2f} km")
                print(f"  🎯 Overall Suitability: {urban_planning.get('overall_suitability', 0)}/100")
                print(f"  ⚠️  Risk Level: {urban_planning.get('risk_level', 'Unknown')}")
                print(f"  🏔️  Total Disasters: {disaster_analysis.get('total_disasters', 0)}")
                print(f"  💀 Total Casualties: {disaster_analysis.get('total_casualties', 0)}")
                
                recommendations = urban_planning.get('recommendations', [])
                if recommendations:
                    print(f"  💡 Recommendations: {len(recommendations)} suggestions")
                    for i, rec in enumerate(recommendations[:3], 1):
                        print(f"    {i}. {rec}")
                
                return True
            else:
                print(f"  ❌ Urban planning assessment failed: {response.status_code}")
                return False
        except Exception as e:
            print(f"  ❌ Urban planning assessment error: {e}")
            return False
    
    def demo_geospatial_data(self):
        """Demonstrate geospatial data API"""
        print("\n🗺️  Geospatial Data Demo")
        print("=" * 25)
        
        try:
            # Get datasets
            response = self.session.get(f"{self.base_url}/api/geospatial/datasets")
            if response.status_code == 200:
                data = response.json()
                datasets = data.get('datasets', [])
                
                print(f"📊 Available Datasets: {len(datasets)}")
                for dataset in datasets:
                    print(f"  • {dataset['name']} ({dataset['file_type']})")
                    print(f"    Layers: {dataset['layers_count']}")
                    print(f"    Created: {dataset['created_at']}")
                
                return True
            else:
                print(f"❌ Failed to fetch datasets: {response.status_code}")
                return False
        except Exception as e:
            print(f"❌ Error with geospatial data: {e}")
            return False
    
    def run_demo(self):
        """Run the complete demo"""
        print("🌟 Interactive Geospatial Analysis Dashboard - Demo")
        print("=" * 60)
        print("🗺️ Multi-State Spatial Analysis & Urban Planning")
        print("=" * 60)
        print(f"🕐 Demo started at: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
        
        # Check API health
        if not self.check_api_health():
            print("\n❌ Demo cannot continue. Please start the backend server first.")
            print("Run: cd backend && python main.py")
            return False
        
        # Run demos
        demos = [
            self.demo_states_list,
            self.demo_disaster_events,
            self.demo_disaster_statistics,
            self.demo_risk_assessment,
            self.demo_spatial_analysis,
            self.demo_urban_planning,
            self.demo_ml_models,
            self.demo_geospatial_data
        ]
        
        success_count = 0
        for demo in demos:
            try:
                if demo():
                    success_count += 1
                time.sleep(1)  # Brief pause between demos
            except Exception as e:
                print(f"❌ Demo error: {e}")
        
        print(f"\n🎯 Demo completed: {success_count}/{len(demos)} demos successful")
        
        if success_count == len(demos):
            print("✅ All demos completed successfully!")
            print("\n🌐 Access the application:")
            print("  Frontend: http://localhost:3000")
            print("  Backend API: http://localhost:8000")
            print("  API Documentation: http://localhost:8000/docs")
        else:
            print("⚠️  Some demos failed. Check the errors above.")
        
        return success_count == len(demos)

def main():
    """Main demo function"""
    demo = DashboardDemo()
    success = demo.run_demo()
    sys.exit(0 if success else 1)

if __name__ == "__main__":
    main()
