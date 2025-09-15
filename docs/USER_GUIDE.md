# User Guide

## Interactive Geospatial Analysis Dashboard

### Overview

The Interactive Geospatial Analysis Dashboard is a comprehensive web application designed for urban planning and disaster resilience analysis across multiple Indian states. The application combines geospatial data visualization, spatial analysis tools, and urban planning assessment to provide actionable insights for disaster-resilient development.

### Key Features

- **Multi-State Support**: Analysis across 10 Indian states with state-specific disaster data
- **Interactive Spatial Analysis**: Buffer zones, hotspot clustering, density mapping
- **Urban Planning Assessment**: Comprehensive suitability analysis with disaster risk integration
- **Polygon-based Analysis**: Draw custom regions for detailed assessment
- **Real-time Visualization**: Dynamic map updates and layer management
- **Accurate Geospatial Calculations**: Precise area and perimeter measurements

### Getting Started

#### 1. Accessing the Application
- Open your web browser
- Navigate to `http://localhost:3000`
- The dashboard will load with the main interface
- Select a state from the dropdown in the header

#### 2. Navigation
The application has a sidebar navigation with the following sections:
- **Dashboard**: Overview and statistics for selected state
- **Analytics**: Data analysis and visualization tools
- **Disaster Timeline**: Chronological disaster events
- **Spatial Analysis**: Interactive mapping and spatial analysis tools
- **Settings**: Application configuration

### Dashboard Overview

The dashboard provides a comprehensive overview of the selected state:

#### Statistics Cards
- **Total Disasters**: Number of disaster events in the selected state
- **Total Casualties**: Sum of all casualties from disaster events
- **Economic Loss**: Total economic impact in Indian Rupees
- **Affected Population**: Total population affected by disasters

#### State-Specific Data
- **Disaster Events**: Recent disaster events for the selected state
- **Risk Assessments**: Available risk assessment data
- **Geographic Coverage**: State-specific geographic information

### Spatial Analysis

The spatial analysis section provides comprehensive geospatial analysis tools:

#### Main Interface
- **State Selection**: Choose from 10 supported Indian states
- **Map Controls**: Zoom, pan, and layer management
- **Polygon Drawing**: Click-to-draw custom regions for analysis

#### Polygon Drawing Tools
1. **Toggle Polygon Mode**: Enable/disable polygon drawing
2. **Draw Region**: Click on map to add points to polygon
3. **Finalize Polygon**: Complete the region when you have 3+ points
4. **Clear Polygon**: Start over with a new region

#### Spatial Analysis Tools

##### Buffer Analysis
- **Purpose**: Create buffer zones around selected regions
- **Parameters**: Distance in meters
- **Output**: Buffer polygons on the map
- **Use Case**: Service area analysis, impact zones

##### Hotspot Analysis
- **Purpose**: Identify disaster clusters within selected regions
- **Algorithm**: DBSCAN clustering with AgglomerativeClustering fallback
- **Parameters**: 10km radius, minimum 2 points per cluster
- **Output**: Cluster centers and all points with labels
- **Use Case**: Disaster pattern identification

##### Density Analysis
- **Purpose**: Calculate spatial density grids
- **Parameters**: Grid cell size in meters
- **Output**: Density heatmap with normalized values
- **Use Case**: Population density, disaster concentration

#### Urban Planning Assessment

##### Suitability Analysis
- **Multi-factor Assessment**: Area, disaster risk, accessibility, infrastructure, environment
- **Scoring System**: 0-100 points with detailed breakdown
- **Risk Integration**: Historical disaster data analysis
- **Recommendations**: Context-specific planning advice

##### Assessment Factors
- **Area Factor (20 points)**: Size and shape analysis
- **Disaster Risk Factor (25 points)**: Historical disaster impact
- **Accessibility Factor (20 points)**: Infrastructure proximity
- **Infrastructure Factor (20 points)**: Existing facilities
- **Environmental Factor (15 points)**: Natural features and constraints

### Multi-State Support

#### Supported States
- **Uttarakhand**: 3 major events (2013-2025)
- **Kerala**: 3 events (2018-2020)
- **Assam**: 3 events (2020-2022)
- **Odisha**: 2 cyclone events
- **Tamil Nadu**: 4 coastal disasters
- **Maharashtra**: 2 urban disasters
- **West Bengal**: 1 flood event
- **Gujarat**: 2 earthquake events
- **Himachal Pradesh**: 1 landslide event
- **Jammu & Kashmir**: 1 earthquake event

#### State-Specific Features
- **Dynamic Map Updates**: Map center and zoom adjust to selected state
- **Disaster Data Integration**: State-specific historical events
- **Geographic Optimization**: Coordinates and zoom levels for each state

### Disaster Analysis

The disaster analysis section provides comprehensive risk assessment tools:

#### Risk Assessment Tool
1. **Draw Region**: Use polygon drawing to select area of interest
2. **Run Analysis**: Click "Analyze Urban Planning Suitability"
3. **Review Results**: Check suitability score and recommendations
4. **Interpret Findings**: Use results for planning decisions

#### Disaster Events
- View all recorded disaster events for selected state
- Filter by event type, severity, and location
- Detailed information about each event including casualties and economic loss

#### Statistics
- Comprehensive disaster statistics for selected state
- Event type distribution charts
- Severity analysis
- Geographic impact assessment

### Analytics

The analytics section provides insights and visualizations:

#### Overview
- **Statistics Cards**: Key metrics for selected state
- **Charts**: Visual representations of disaster data
- **Trends**: Historical patterns and analysis

#### Spatial Analysis Results
- **Buffer Zones**: Service area analysis results
- **Hotspot Clusters**: Disaster pattern identification
- **Density Maps**: Spatial concentration analysis
- **Urban Planning Scores**: Suitability assessment results

### Settings

Configure application preferences:

#### General Settings
- **Map Style**: OpenStreetMap tiles (no API key required)
- **Zoom Level**: State-specific default zoom levels
- **Display Options**: Layer visibility and styling

#### Geospatial Analysis Settings
- **Analysis Parameters**: Buffer distances, grid sizes, clustering parameters
- **Supported States**: List of available states for analysis
- **Analysis Types**: Available spatial analysis tools

### Best Practices

#### Spatial Analysis
- Draw clear, closed polygons for best results
- Use appropriate buffer distances for your analysis
- Select regions with known disaster events for hotspot analysis
- Review all analysis results carefully

#### Urban Planning Assessment
- Choose appropriate regions for development analysis
- Consider historical disaster patterns
- Review suitability scores and recommendations
- Document your analysis process

#### Multi-State Analysis
- Select appropriate state for your analysis
- Consider state-specific disaster patterns
- Compare results across different states
- Use state-specific geographic features

### Troubleshooting

#### Common Issues

1. **Analysis buttons are blocked**
   - Solution: Draw a polygon region first
   - Check: Ensure polygon has 3+ points and is finalized

2. **No disaster clusters found**
   - Solution: Select a region with known disaster events
   - Check: Verify the polygon covers areas with historical disasters
   - Alternative: Try a larger region or different state

3. **Map not updating when changing states**
   - Solution: Wait for state data to load completely
   - Check: Ensure backend server is running
   - Refresh: Reload the page if necessary

4. **Polygon not drawing**
   - Solution: Enable polygon mode first
   - Check: Click "Toggle Polygon Mode" to activate
   - Verify: Green circle indicator should be visible

#### Performance Tips
- Use smaller polygon regions for faster analysis
- Enable data clustering for better performance
- Reduce map zoom level for overview
- Clear browser cache if experiencing slow loading

### Browser Compatibility

#### Supported Browsers
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

#### Required Features
- JavaScript enabled
- Local storage support
- File upload support
- Modern ES6+ support

### Data Privacy and Security

#### Data Handling
- All data is processed locally
- No personal information is collected
- State-specific disaster data is publicly available
- Regular backups are maintained

#### Security Measures
- Input validation and sanitization
- File type verification
- Size limits on uploads
- Secure data transmission

### Future Enhancements

#### Planned Features
- Real-time weather data integration
- Advanced ML model training
- Mobile application
- Collaborative analysis tools
- Export capabilities for reports

#### Community Contributions
- Open source development
- Community-driven improvements
- Regular updates and patches
- User feedback integration