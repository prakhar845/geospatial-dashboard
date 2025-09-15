# Interactive Geospatial Analysis Dashboard for Urban Planning and Disaster Resilience

## Overview
A comprehensive web application for geospatial analysis and urban planning with disaster resilience focus, supporting multi-state analysis across India with advanced spatial analysis tools and urban planning capabilities.

## Features
- **Interactive Geospatial Visualization** with Leaflet maps
- **Multi-State Support** (10 Indian states with disaster data)
- **Spatial Analysis Tools** (Buffer zones, Hotspot clustering, Density mapping)
- **Urban Planning Suitability Assessment** with disaster risk integration
- **Polygon-based Region Analysis** for comprehensive area assessment
- **Real-time Disaster Data Integration** across multiple states
- **Advanced Geospatial Calculations** with accurate area/perimeter measurements

## Technology Stack
- **Backend**: Python FastAPI with virtual environment
- **Data Science**: GeoPandas, Scikit-learn, Shapely, NumPy
- **Database**: In-memory data processing with spatial extensions
- **Frontend**: React 18 with Leaflet mapping
- **Mapping**: OpenStreetMap tiles with Leaflet
- **UI Components**: Ant Design
- **ML/AI**: Scikit-learn for clustering and analysis

## Project Structure
```
├── backend/                 # FastAPI backend
│   ├── api/routes/         # API endpoints
│   ├── services/           # Business logic
│   └── data/              # Disaster datasets
├── frontend/               # React frontend
│   ├── src/components/     # React components
│   └── src/contexts/       # State management
├── docs/                   # Documentation
└── requirements.txt        # Python dependencies
```

## Quick Start
1. Set up virtual environment: `python -m venv venv`
2. Activate virtual environment: `source venv/bin/activate` (Linux/Mac) or `venv\Scripts\activate` (Windows)
3. Install dependencies: `pip install -r requirements.txt`
4. Start backend: `cd backend && python main.py`
5. Start frontend: `cd frontend && npm start`

## Core Features

### 1. Spatial Analysis Tools
- **Buffer Zone Analysis**: Create buffer zones around selected regions
- **Hotspot Clustering**: Identify disaster clusters using DBSCAN algorithm
- **Density Mapping**: Calculate and visualize spatial density grids
- **Polygon-based Analysis**: Draw custom regions for detailed analysis

### 2. Urban Planning Assessment
- **Suitability Scoring**: Multi-factor assessment (area, disaster risk, accessibility, infrastructure, environment)
- **Disaster Risk Integration**: Historical disaster data analysis for planning decisions
- **Realistic Recommendations**: Context-aware suggestions based on area characteristics
- **Accurate Measurements**: Geodesic calculations for area and perimeter

### 3. Multi-State Support
- **10 Indian States**: Uttarakhand, Kerala, Assam, Odisha, Tamil Nadu, Maharashtra, West Bengal, Gujarat, Himachal Pradesh, Jammu & Kashmir
- **State-specific Data**: Each state has its own disaster events and coordinates
- **Dynamic Map Updates**: Map centers and data change based on selected state

### 4. Interactive Mapping
- **OpenStreetMap Integration**: High-quality map tiles
- **Polygon Drawing**: Click-to-draw polygon regions for analysis
- **Layer Management**: Toggle disaster events, analysis results, and overlays
- **Real-time Visualization**: Dynamic updates based on user interactions

## Supported States and Disaster Data

### Uttarakhand
- **3 Disaster Events**: Badrinath cloudburst, Chamoli glacial outburst, Kedarnath cloudburst
- **Focus Area**: Mountainous terrain with high disaster risk

### Kerala
- **3 Disaster Events**: Landslides and floods in Western Ghats
- **Focus Area**: Coastal and mountainous regions

### Assam
- **3 Disaster Events**: Floods and landslides in Brahmaputra valley
- **Focus Area**: Riverine and flood-prone areas

### Other States
- **Odisha**: 2 cyclone events
- **Tamil Nadu**: 4 coastal disasters
- **Maharashtra**: 2 urban disasters
- **West Bengal**: 1 flood event
- **Gujarat**: 2 earthquake events
- **Himachal Pradesh**: 1 landslide event
- **Jammu & Kashmir**: 1 earthquake event

## API Endpoints

### Spatial Analysis
- `POST /api/spatial/buffer-zones` - Create buffer zones
- `POST /api/spatial/hotspot-analysis` - Find disaster clusters
- `POST /api/spatial/density-analysis` - Calculate density grids
- `POST /api/spatial/analyze-area` - Urban planning suitability assessment

### State Management
- `GET /api/states/list` - List all supported states
- `GET /api/states/{state_code}/disasters` - Get state-specific disaster data

## Usage Guide

### 1. Basic Spatial Analysis
1. Select a state from the dropdown
2. Navigate to "Spatial Analysis" tab
3. Draw a polygon region on the map
4. Choose analysis type (Buffer, Hotspot, Density)
5. View results on the map and in the analysis panel

### 2. Urban Planning Assessment
1. Draw a closed polygon region
2. Click "Analyze Urban Planning Suitability"
3. Review suitability score and recommendations
4. Check disaster risk assessment
5. Use results for planning decisions

### 3. Multi-State Analysis
1. Use the state selector in the header
2. Map automatically updates to selected state
3. Disaster data loads for the selected state
4. Perform analysis specific to that region

## Key Improvements Made

### Technical Enhancements
- **Removed Map View Tab**: Integrated all mapping into Spatial Analysis
- **Streamlined UI**: Simplified navigation with focused functionality
- **State-Aware Design**: Dynamic updates based on selected state
- **Accurate Calculations**: Proper geodetic measurements for real-world accuracy
- **Clean Code**: Removed debugging logs and unnecessary components

### Feature Improvements
- **Polygon-based Analysis**: All spatial tools now work with custom regions
- **Disaster Integration**: Historical disaster data integrated into all analyses
- **Realistic Scoring**: Urban planning assessment based on actual area characteristics
- **Multi-State Support**: Comprehensive coverage across 10 Indian states
- **Production-Ready**: Clean, optimized code suitable for deployment

## Development Setup

### Backend Setup
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
python main.py
```

### Frontend Setup
```bash
cd frontend
npm install
npm start
```

### Access Points
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000
- **API Documentation**: http://localhost:8000/docs

## Dependencies

### Backend Requirements
- FastAPI
- GeoPandas
- Shapely
- Scikit-learn
- NumPy
- SciPy
- Geopy

### Frontend Requirements
- React 18
- Leaflet
- Ant Design
- Axios
- React Query

## Future Enhancements
- Real-time weather data integration
- Advanced ML model training
- Mobile application development
- Cloud deployment optimization
- Enhanced security features

---

**This project represents a significant advancement in geospatial analysis and urban planning, providing comprehensive tools for disaster-resilient development across multiple Indian states.**