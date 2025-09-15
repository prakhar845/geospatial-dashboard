# API Documentation

## Interactive Geospatial Analysis Dashboard API

### Base URL
```
http://localhost:8000
```

### Authentication
Currently, the API does not require authentication. In production, implement JWT-based authentication.

## Endpoints

### Spatial Analysis

#### POST /api/spatial/buffer-zones
Create buffer zones around selected region.

**Request Body:**
```json
{
  "points": [
    {"lat": 30.3165, "lng": 78.0322},
    {"lat": 30.3200, "lng": 78.0400},
    {"lat": 30.3100, "lng": 78.0500}
  ],
  "distance": 5000
}
```

**Response:**
```json
{
  "buffer_zones": [
    {
      "id": 1,
      "geometry": {
        "type": "Polygon",
        "coordinates": [[[78.0322, 30.3165], ...]]
      },
      "distance": 5000,
      "area": 78539816.34
    }
  ],
  "total_area": 78539816.34
}
```

#### POST /api/spatial/hotspot-analysis
Find disaster clusters within selected region.

**Request Body:**
```json
{
  "points": [
    {"lat": 30.3165, "lng": 78.0322},
    {"lat": 30.3200, "lng": 78.0400},
    {"lat": 30.3100, "lng": 78.0500}
  ],
  "state_code": "UK"
}
```

**Response:**
```json
{
  "hotspots": [
    {
      "id": 1,
      "lat": 30.3165,
      "lng": 78.0322,
      "cluster_id": 0,
      "point_count": 5
    }
  ],
  "all_points": [
    {
      "lat": 30.3165,
      "lng": 78.0322,
      "cluster_id": 0,
      "is_noise": false
    }
  ],
  "total_clusters": 1,
  "total_points": 5
}
```

#### POST /api/spatial/density-analysis
Calculate spatial density grids.

**Request Body:**
```json
{
  "points": [
    {"lat": 30.3165, "lng": 78.0322},
    {"lat": 30.3200, "lng": 78.0400},
    {"lat": 30.3100, "lng": 78.0500}
  ],
  "grid_size": 1000,
  "unit": "meters"
}
```

**Response:**
```json
{
  "density_grid": [
    {
      "id": 1,
      "geometry": {
        "type": "Polygon",
        "coordinates": [[[78.0322, 30.3165], ...]]
      },
      "density": 0.75,
      "normalized_density": 0.8
    }
  ],
  "max_density": 0.95,
  "min_density": 0.1
}
```

#### POST /api/spatial/analyze-area
Perform urban planning suitability assessment.

**Request Body:**
```json
{
  "points": [
    {"lat": 30.3165, "lng": 78.0322},
    {"lat": 30.3200, "lng": 78.0400},
    {"lat": 30.3100, "lng": 78.0500}
  ],
  "state_code": "UK"
}
```

**Response:**
```json
{
  "area_analysis": {
    "area_square_meters": 78539816.34,
    "area_hectares": 785.4,
    "perimeter_meters": 31415.93,
    "perimeter_kilometers": 31.42
  },
  "urban_planning": {
    "overall_suitability": 75,
    "area_factor": 18,
    "disaster_risk_factor": 60,
    "accessibility_factor": 16,
    "infrastructure_factor": 17,
    "environmental_factor": 12,
    "risk_level": "Medium",
    "recommendations": [
      "Proceed with caution - implement mitigation measures",
      "Consider phased development approach",
      "Install early warning systems"
    ]
  },
  "disaster_analysis": {
    "total_disasters": 2,
    "total_casualties": 150,
    "total_economic_loss": 1200000000,
    "disaster_types": ["cloudburst", "flood"]
  }
}
```

### State Management

#### GET /api/states/list
Get all supported states.

**Response:**
```json
{
  "states": [
    {
      "code": "UK",
      "name": "Uttarakhand",
      "capital": "Dehradun",
      "coordinates": [30.3165, 78.0322],
      "zoom": 8,
      "disaster_count": 3
    },
    {
      "code": "KL",
      "name": "Kerala",
      "capital": "Thiruvananthapuram",
      "coordinates": [10.8505, 76.2711],
      "zoom": 8,
      "disaster_count": 3
    }
  ]
}
```

#### GET /api/states/{state_code}/disasters
Get disaster events for specific state.

**Response:**
```json
{
  "disasters": [
    {
      "id": 1,
      "event_type": "cloudburst",
      "location": "Badrinath",
      "district": "Chamoli",
      "latitude": 30.7448,
      "longitude": 79.4932,
      "severity": "critical",
      "casualties": 150,
      "affected_population": 15000,
      "economic_loss": 1200000000,
      "event_date": "2025-07-12",
      "description": "Massive cloudburst and flash floods"
    }
  ],
  "total_disasters": 3,
  "total_casualties": 150,
  "total_economic_loss": 1200000000
}
```

### Disaster Analysis

#### GET /api/disaster/events/{state_code}
Get disaster events for specific state.

**Response:**
```json
{
  "events": [
    {
      "event_type": "cloudburst",
      "location": "Badrinath",
      "district": "Chamoli",
      "latitude": 30.7448,
      "longitude": 79.4932,
      "severity": "critical",
      "casualties": 150,
      "affected_population": 15000,
      "economic_loss": 1200000000,
      "event_date": "2025-07-12",
      "description": "Massive cloudburst and flash floods"
    }
  ]
}
```

#### POST /api/disaster/risk-assessment
Perform comprehensive risk assessment.

**Request Body:**
```json
{
  "latitude": 30.3165,
  "longitude": 78.0322,
  "elevation": 1000,
  "slope": 15,
  "population_density": 500,
  "soil_type": "clay"
}
```

**Response:**
```json
{
  "location": {
    "latitude": 30.3165,
    "longitude": 78.0322
  },
  "overall_risk": 0.65,
  "overall_risk_level": "high",
  "flood_risk": {
    "flood_risk": 0.7,
    "elevation_risk": 0.5,
    "population_risk": 0.6,
    "proximity_risk": 0.8,
    "risk_level": "high"
  },
  "cloudburst_risk": {
    "cloudburst_risk": 0.6,
    "elevation_risk": 0.4,
    "slope_risk": 0.3,
    "proximity_risk": 0.7,
    "risk_level": "medium"
  },
  "landslide_risk": {
    "landslide_risk": 0.5,
    "elevation_risk": 0.4,
    "slope_risk": 0.5,
    "soil_risk": 0.8,
    "proximity_risk": 0.3,
    "risk_level": "medium"
  },
  "recommendations": [
    "Implement flood barriers and drainage systems",
    "Install early warning systems for cloudbursts"
  ]
}
```

#### GET /api/disaster/disaster-statistics
Get disaster statistics and insights.

**Response:**
```json
{
  "total_disasters": 25,
  "total_casualties": 6090,
  "total_affected_population": 400000,
  "total_economic_loss": 18000000000,
  "disaster_types": {
    "cloudburst": 8,
    "flood": 6,
    "landslide": 5,
    "earthquake": 3,
    "cyclone": 3
  },
  "severity_distribution": {
    "critical": 5,
    "high": 8,
    "medium": 7,
    "low": 5
  }
}
```

### Geospatial Data

#### GET /api/geospatial/datasets
Get all available geospatial datasets.

**Response:**
```json
{
  "datasets": [
    {
      "id": 1,
      "name": "Uttarakhand Disasters",
      "description": "Sample disaster events",
      "file_type": "geojson",
      "created_at": "2023-12-01T10:00:00Z",
      "layers_count": 1
    }
  ]
}
```

#### GET /api/geospatial/datasets/{dataset_id}
Get specific dataset with its layers.

#### GET /api/geospatial/datasets/{dataset_id}/geojson
Get dataset as GeoJSON format.

#### POST /api/geospatial/spatial-join
Perform spatial join between two datasets.

**Request Body:**
```json
{
  "left_dataset_id": 1,
  "right_dataset_id": 2,
  "join_type": "inner"
}
```

#### POST /api/geospatial/calculate-density
Calculate density for dataset features.

**Request Body:**
```json
{
  "dataset_id": 1,
  "value_column": "population",
  "area_column": "area"
}
```

### Data Upload

#### POST /api/upload/geospatial
Upload geospatial data file.

**Request:** Multipart form data
- `file`: Geospatial file (CSV, GeoJSON, Shapefile)
- `name`: Dataset name
- `description`: Dataset description
- `layer_type`: Layer type (population, traffic, amenities, etc.)

#### POST /api/upload/csv
Upload CSV data with latitude/longitude columns.

**Request:** Multipart form data
- `file`: CSV file
- `name`: Dataset name
- `latitude_column`: Name of latitude column (default: "latitude")
- `longitude_column`: Name of longitude column (default: "longitude")
- `layer_type`: Layer type

## Error Responses

All endpoints return appropriate HTTP status codes:

- `200`: Success
- `400`: Bad Request
- `404`: Not Found
- `500`: Internal Server Error

Error response format:
```json
{
  "detail": "Error message description"
}
```

## Rate Limiting

Currently no rate limiting is implemented. In production, implement rate limiting based on IP address and user authentication.

## CORS

CORS is enabled for:
- `http://localhost:3000`
- `http://127.0.0.1:3000`

## File Upload Limits

- Maximum file size: 10MB
- Supported formats: CSV, GeoJSON, JSON, Shapefile
- CSV files must contain latitude and longitude columns

## Spatial Analysis Parameters

### Buffer Analysis
- **Distance**: Range 100-50000 meters
- **Buffer Type**: Geometric buffer around polygon
- **Output**: Buffer polygons with area calculations

### Hotspot Analysis
- **Algorithm**: DBSCAN with AgglomerativeClustering fallback
- **Eps**: 10,000 meters (10km) for disaster clustering
- **Min Samples**: 2 minimum points per cluster
- **Output**: Cluster centers and all points with labels

### Density Analysis
- **Grid Size**: Range 100-10000 meters
- **Unit**: Meters (default)
- **Output**: Density heatmap with normalized values

### Urban Planning Assessment
- **Area Factor**: 20 points (size and shape analysis)
- **Disaster Risk Factor**: 25 points (historical disaster impact)
- **Accessibility Factor**: 20 points (infrastructure proximity)
- **Infrastructure Factor**: 20 points (existing facilities)
- **Environmental Factor**: 15 points (natural features)
- **Total Score**: 0-100 points