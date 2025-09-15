#!/usr/bin/env python3
"""
Interactive Geospatial Analysis Dashboard - Application Runner
Automated setup and launch script for the full-stack application
"""

import subprocess
import sys
import os
import time
import signal
import threading
from pathlib import Path

class ApplicationRunner:
    def __init__(self):
        self.backend_process = None
        self.frontend_process = None
        self.setup_completed = False
        
    def check_dependencies(self):
        """Check if all required dependencies are installed"""
        print("🔍 Checking dependencies...")
        
        # Check Python version
        if sys.version_info < (3, 8):
            print("❌ Python 3.8 or higher is required")
            return False
        print(f"✅ Python {sys.version.split()[0]} detected")
        
        # Check if virtual environment exists
        if not os.path.exists("venv"):
            print("❌ Virtual environment not found. Please run setup.py first")
            return False
        print("✅ Virtual environment found")
        
        # Check if frontend dependencies are installed
        if not os.path.exists("frontend/node_modules"):
            print("❌ Frontend dependencies not installed. Please run setup.py first")
            return False
        print("✅ Frontend dependencies found")
        
        return True
    
    def setup_application(self):
        """Set up the application (no database required for current architecture)"""
        print("🔧 Setting up application...")
        try:
            # Current architecture uses in-memory processing
            # No database setup required
            print("✅ Application setup completed (in-memory architecture)")
            return True
        except Exception as e:
            print(f"❌ Application setup error: {e}")
            return False
    
    def start_backend(self):
        """Start the FastAPI backend server"""
        print("🚀 Starting backend server...")
        try:
            if os.name == 'nt':  # Windows
                python_cmd = "venv\\Scripts\\python"
            else:  # Linux/Mac
                python_cmd = "venv/bin/python"
            
            self.backend_process = subprocess.Popen(
                [python_cmd, "backend/main.py"],
                stdout=subprocess.PIPE,
                stderr=subprocess.PIPE,
                text=True
            )
            
            # Wait a moment for the server to start
            time.sleep(3)
            
            if self.backend_process.poll() is None:
                print("✅ Backend server started on http://localhost:8000")
                return True
            else:
                print("❌ Backend server failed to start")
                return False
        except Exception as e:
            print(f"❌ Backend startup error: {e}")
            return False
    
    def start_frontend(self):
        """Start the React frontend server"""
        print("🎨 Starting frontend server...")
        try:
            self.frontend_process = subprocess.Popen(
                ["npm", "start"],
                cwd="frontend",
                stdout=subprocess.PIPE,
                stderr=subprocess.PIPE,
                text=True
            )
            
            # Wait a moment for the server to start
            time.sleep(5)
            
            if self.frontend_process.poll() is None:
                print("✅ Frontend server started on http://localhost:3000")
                return True
            else:
                print("❌ Frontend server failed to start")
                return False
        except Exception as e:
            print(f"❌ Frontend startup error: {e}")
            return False
    
    def monitor_processes(self):
        """Monitor running processes"""
        while True:
            if self.backend_process and self.backend_process.poll() is not None:
                print("❌ Backend server stopped unexpectedly")
                break
            if self.frontend_process and self.frontend_process.poll() is not None:
                print("❌ Frontend server stopped unexpectedly")
                break
            time.sleep(1)
    
    def cleanup(self):
        """Clean up running processes"""
        print("\n🛑 Shutting down servers...")
        
        if self.backend_process:
            self.backend_process.terminate()
            print("✅ Backend server stopped")
        
        if self.frontend_process:
            self.frontend_process.terminate()
            print("✅ Frontend server stopped")
    
    def run(self):
        """Main application runner"""
        print("🌟 Interactive Geospatial Analysis Dashboard")
        print("=" * 50)
        
        # Check dependencies
        if not self.check_dependencies():
            return False
        
        # Setup application
        if not self.setup_application():
            return False
        
        # Start backend
        if not self.start_backend():
            return False
        
        # Start frontend
        if not self.start_frontend():
            self.cleanup()
            return False
        
        print("\n🎉 Application is running!")
        print("📱 Frontend: http://localhost:3000")
        print("🔧 Backend API: http://localhost:8000")
        print("📚 API Documentation: http://localhost:8000/docs")
        print("\n🌟 Features Available:")
        print("• Multi-State Spatial Analysis (10 Indian states)")
        print("• Urban Planning Suitability Assessment")
        print("• Buffer Zone, Hotspot, and Density Analysis")
        print("• Polygon-based Region Analysis")
        print("• Real-time Disaster Data Integration")
        print("\nPress Ctrl+C to stop the application")
        
        # Set up signal handler for graceful shutdown
        def signal_handler(sig, frame):
            self.cleanup()
            sys.exit(0)
        
        signal.signal(signal.SIGINT, signal_handler)
        
        try:
            # Monitor processes
            self.monitor_processes()
        except KeyboardInterrupt:
            self.cleanup()
        
        return True

def main():
    """Main entry point"""
    runner = ApplicationRunner()
    success = runner.run()
    
    if success:
        print("\n✅ Application started successfully!")
    else:
        print("\n❌ Application failed to start. Please check the errors above.")
        sys.exit(1)

if __name__ == "__main__":
    main()
