"""
Setup script for Geospatial Dashboard
Installs dependencies and sets up the project
"""

import subprocess
import sys
import os

def run_command(command, cwd=None):
    """Run a command and return success status"""
    try:
        result = subprocess.run(command, shell=True, cwd=cwd, check=True, capture_output=True, text=True)
        print(f"✓ {command}")
        return True
    except subprocess.CalledProcessError as e:
        print(f"✗ {command}")
        print(f"Error: {e.stderr}")
        return False

def main():
    """Main setup function"""
    print("🚀 Setting up Interactive Geospatial Analysis Dashboard")
    print("=" * 60)
    
    # Check Python version
    if sys.version_info < (3, 8):
        print("❌ Python 3.8 or higher is required")
        return False
    
    print(f"✓ Python {sys.version.split()[0]} detected")
    
    # Install Python dependencies
    print("\n📦 Installing Python dependencies...")
    if not run_command("pip install -r requirements.txt"):
        print("❌ Failed to install Python dependencies")
        return False
    
    # Install Node.js dependencies
    print("\n📦 Installing Node.js dependencies...")
    if not run_command("npm install", cwd="frontend"):
        print("❌ Failed to install Node.js dependencies")
        return False
    
    # Create necessary directories
    print("\n📁 Creating directories...")
    directories = [
        "backend/uploads",
        "backend/models",
        "data",
        "logs"
    ]
    
    for directory in directories:
        os.makedirs(directory, exist_ok=True)
        print(f"✓ Created {directory}")
    
    # Set up application data
    print("\n🗄️ Setting up application data...")
    # Current architecture uses in-memory processing
    # No database setup required
    print("✅ Application data setup completed (in-memory architecture)")
    
    print("\n✅ Setup completed successfully!")
    print("\n🎯 Next steps:")
    print("1. Start backend: cd backend && python main.py")
    print("2. Start frontend: cd frontend && npm start")
    print("3. Open http://localhost:3000 in your browser")
    print("\n📚 Features:")
    print("• Multi-State Spatial Analysis (10 Indian states)")
    print("• Urban Planning Suitability Assessment")
    print("• Buffer Zone, Hotspot, and Density Analysis")
    print("• Polygon-based Region Analysis")
    print("• Real-time Disaster Data Integration")
    print("• Interactive Geospatial Visualization")
    print("• No Database Required (In-Memory Processing)")
    
    return True

if __name__ == "__main__":
    main()
