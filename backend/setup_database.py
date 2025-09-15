"""
Application setup script for Geospatial Dashboard
Sets up the application with in-memory data processing
Note: Current architecture uses in-memory processing, no database required
"""

import os
import sys
import json
from datetime import datetime

# Application configuration - In-memory processing
APPLICATION_DATA_DIR = "data"

def setup_data_directory():
    """Set up data directory for in-memory processing"""
    try:
        # Create data directory if it doesn't exist
        os.makedirs(APPLICATION_DATA_DIR, exist_ok=True)
        print("Data directory created successfully")
        return True
    except Exception as e:
        print(f"Error creating data directory: {e}")
        return False

def verify_data_files():
    """Verify that required data files exist"""
    try:
        # Check if state disaster data exists
        state_data_file = os.path.join(APPLICATION_DATA_DIR, "indian_states_disasters.json")
        if os.path.exists(state_data_file):
            print("✅ State disaster data file found")
            return True
        else:
            print("❌ State disaster data file not found")
            print("Please ensure indian_states_disasters.json exists in the data directory")
            return False
    except Exception as e:
        print(f"Error verifying data files: {e}")
        return False

def display_application_info():
    """Display application information and features"""
    try:
        print("\n🌟 Interactive Geospatial Analysis Dashboard")
        print("=" * 50)
        print("📊 Current Architecture: In-Memory Processing")
        print("🗺️ Multi-State Support: 10 Indian States")
        print("🔧 Spatial Analysis Tools:")
        print("  • Buffer Zone Analysis")
        print("  • Hotspot Clustering (DBSCAN)")
        print("  • Density Mapping")
        print("  • Urban Planning Assessment")
        print("🏗️ Urban Planning Features:")
        print("  • Multi-factor Suitability Analysis")
        print("  • Disaster Risk Integration")
        print("  • Realistic Recommendations")
        print("  • Accurate Geospatial Calculations")
        print("🌍 Supported States:")
        print("  • Uttarakhand, Kerala, Assam, Odisha")
        print("  • Tamil Nadu, Maharashtra, West Bengal")
        print("  • Gujarat, Himachal Pradesh, Jammu & Kashmir")
        print("✅ No Database Required - All data processed in memory")
        return True
    except Exception as e:
        print(f"Error displaying application info: {e}")
        return False

def main():
    """Main setup function"""
    print("Setting up Interactive Geospatial Analysis Dashboard...")
    
    # Step 1: Set up data directory
    if not setup_data_directory():
        print("Failed to create data directory")
        return False
    
    # Step 2: Verify data files
    if not verify_data_files():
        print("Failed to verify data files")
        return False
    
    # Step 3: Display application information
    if not display_application_info():
        print("Failed to display application info")
        return False
    
    print("\n✅ Application setup completed successfully!")
    print("\n🎯 Next steps:")
    print("1. Start the backend server: cd backend && python main.py")
    print("2. Start the frontend: cd frontend && npm start")
    print("3. Open http://localhost:3000 in your browser")
    print("\n🌟 Features available:")
    print("• Multi-State Spatial Analysis")
    print("• Urban Planning Suitability Assessment")
    print("• Buffer Zone, Hotspot, and Density Analysis")
    print("• Polygon-based Region Analysis")
    print("• Real-time Disaster Data Integration")
    
    return True

if __name__ == "__main__":
    main()
