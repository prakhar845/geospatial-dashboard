import React, { useState, useEffect, useRef } from 'react';
import { 
  Card, 
  Row, 
  Col, 
  Button, 
  Slider, 
  Switch, 
  Select, 
  Input, 
  Space, 
  Typography, 
  Divider,
  Tooltip,
  Modal,
  Form,
  InputNumber,
  message,
  Spin,
  Tabs,
  Collapse,
  Tag
} from 'antd';
import { 
  EnvironmentOutlined, 
  ToolOutlined, 
  AimOutlined,
  ClusterOutlined,
  HeatMapOutlined,
  SettingOutlined,
  InfoCircleOutlined,
  WarningOutlined,
  HomeOutlined
} from '@ant-design/icons';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import axios from 'axios';
import { useStateContext } from '../contexts/StateContext';

const { Title, Text } = Typography;
const { Option } = Select;
const { Panel } = Collapse;

const AdvancedMapView = () => {
  const { selectedState } = useStateContext();
  const mapRef = useRef(null);
  const mapInstance = useRef(null);
  const polygonModeRef = useRef(false);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [showControlPanel, setShowControlPanel] = useState(true);
  const [loading, setLoading] = useState(false);
  
  // Map state
  const [opacity, setOpacity] = useState(0.7);
  const [layerVisibility, setLayerVisibility] = useState({
    disasters: true,
    riskAreas: true,
    population: true,
    infrastructure: true,
    terrain: false,
    densityGrid: false
  });
  
  // Spatial analysis state
  const [spatialAnalysis, setSpatialAnalysis] = useState({
    bufferZones: [],
    hotspots: [],
    densityGrid: [],
    accessibility: []
  });
  
  // Analysis parameters
  const [analysisParams, setAnalysisParams] = useState({
    bufferDistance: 1000,
    bufferUnit: 'meters',
    densityGridSize: 1000,
    hotspotEps: 1000,
    accessibilityDistance: 5000
  });
  

  // Polygon drawing state
  const [polygonMode, setPolygonMode] = useState(false);
  const [polygonPoints, setPolygonPoints] = useState([]);
  const [polygonMarkers, setPolygonMarkers] = useState([]);
  const [polygonShape, setPolygonShape] = useState(null);
  const [selectedRegion, setSelectedRegion] = useState(null);
  const [urbanPlanningAnalysis, setUrbanPlanningAnalysis] = useState(null);

  // State coordinates mapping
  const getStateCoordinates = (state) => {
    if (!state) return { lat: 20.5937, lng: 78.9629, zoom: 6 }; // Default to India center
    
    // Use coordinates from state object if available
    if (state.coordinates && Array.isArray(state.coordinates) && state.coordinates.length >= 2) {
      return {
        lat: state.coordinates[0], // First element is latitude
        lng: state.coordinates[1], // Second element is longitude
        zoom: state.zoom || 7
      };
    }
    
    // Fallback to hardcoded coordinates
    const stateCoords = {
      'Uttarakhand': { lat: 30.3165, lng: 78.0322, zoom: 8 },
      'Himachal Pradesh': { lat: 31.1048, lng: 77.1734, zoom: 8 },
      'Jammu and Kashmir': { lat: 34.0837, lng: 74.7973, zoom: 7 },
      'Punjab': { lat: 30.7333, lng: 76.7794, zoom: 8 },
      'Haryana': { lat: 29.0588, lng: 76.0856, zoom: 8 },
      'Delhi': { lat: 28.7041, lng: 77.1025, zoom: 10 },
      'Uttar Pradesh': { lat: 26.8467, lng: 80.9462, zoom: 7 },
      'Rajasthan': { lat: 27.0238, lng: 74.2179, zoom: 7 },
      'Gujarat': { lat: 23.0225, lng: 72.5714, zoom: 7 },
      'Maharashtra': { lat: 19.7515, lng: 75.7139, zoom: 7 },
      'Madhya Pradesh': { lat: 22.9734, lng: 78.6569, zoom: 7 },
      'Chhattisgarh': { lat: 21.2787, lng: 81.8661, zoom: 7 },
      'Bihar': { lat: 25.0961, lng: 85.3131, zoom: 7 },
      'Jharkhand': { lat: 23.6102, lng: 85.2799, zoom: 7 },
      'West Bengal': { lat: 22.9868, lng: 87.8550, zoom: 7 },
      'Odisha': { lat: 20.9517, lng: 85.0985, zoom: 7 },
      'Andhra Pradesh': { lat: 15.9129, lng: 79.7400, zoom: 7 },
      'Telangana': { lat: 18.1124, lng: 79.0193, zoom: 7 },
      'Karnataka': { lat: 15.3173, lng: 75.7139, zoom: 7 },
      'Kerala': { lat: 10.8505, lng: 76.2711, zoom: 8 },
      'Tamil Nadu': { lat: 11.1271, lng: 78.6569, zoom: 7 },
      'Assam': { lat: 26.2006, lng: 92.9376, zoom: 7 },
      'Arunachal Pradesh': { lat: 28.2180, lng: 94.7278, zoom: 7 },
      'Nagaland': { lat: 26.1584, lng: 94.5624, zoom: 8 },
      'Manipur': { lat: 24.6637, lng: 93.9063, zoom: 8 },
      'Mizoram': { lat: 23.1645, lng: 92.9376, zoom: 8 },
      'Tripura': { lat: 23.9408, lng: 91.9882, zoom: 8 },
      'Meghalaya': { lat: 25.4670, lng: 91.3662, zoom: 8 },
      'Sikkim': { lat: 27.5330, lng: 88.5122, zoom: 9 },
      'Goa': { lat: 15.2993, lng: 74.1240, zoom: 9 }
    };
    return stateCoords[state.name] || { lat: 20.5937, lng: 78.9629, zoom: 6 }; // Default to India center
  };
  
   // Modals
   const [analysisModalVisible, setAnalysisModalVisible] = useState(false);

  // Handle map click for polygon drawing
  const handleMapClick = (e) => {
    if (polygonModeRef.current && mapInstance.current) {
      const newPoint = {
        lat: e.latlng.lat,
        lng: e.latlng.lng,
        id: Date.now()
      };
      
      setPolygonPoints(prev => {
        const updatedPoints = [...prev, newPoint];
        
        // Add marker to map
        const marker = L.marker([e.latlng.lat, e.latlng.lng], {
          icon: L.divIcon({
            className: 'polygon-marker',
            html: `<div style="background: #52c41a; color: white; border-radius: 50%; width: 20px; height: 20px; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: bold;">${updatedPoints.length}</div>`,
            iconSize: [20, 20]
          })
        }).addTo(mapInstance.current);
        
        // Store marker reference for later removal
        setPolygonMarkers(prev => [...prev, marker]);
        
        // Draw polygon if we have 3 or more points
        if (updatedPoints.length >= 3) {
          // Remove existing polygon
          if (polygonShape && mapInstance.current) {
            mapInstance.current.removeLayer(polygonShape);
          }
          
          // Create new polygon
          const polygon = L.polygon(
            updatedPoints.map(p => [p.lat, p.lng]),
            {
              color: '#52c41a',
              weight: 3,
              opacity: 0.8,
              fillOpacity: 0.2,
              fillColor: '#52c41a'
            }
          ).addTo(mapInstance.current);
          
          setPolygonShape(polygon);
        }
        
        return updatedPoints;
      });
    }
  };

  // Initialize map
  useEffect(() => {
    if (!mapRef.current || mapInstance.current) return;

    const coords = getStateCoordinates(selectedState);
    const map = L.map(mapRef.current, {
      center: [coords.lat, coords.lng],
      zoom: coords.zoom,
      zoomControl: true
    });

    // Add base layer
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors'
    }).addTo(map);

    mapInstance.current = map;
    setMapLoaded(true);

    // Add click handler for polygon drawing
    map.on('click', (e) => {
      handleMapClick(e);
    });

    return () => {
      if (mapInstance.current) {
        mapInstance.current.remove();
        mapInstance.current = null;
      }
    };
  }, []);

  // Update cursor when polygon mode changes
  useEffect(() => {
    polygonModeRef.current = polygonMode;
    if (mapInstance.current) {
      const mapContainer = mapInstance.current.getContainer();
      if (polygonMode) {
        mapContainer.style.cursor = 'crosshair';
      } else {
        mapContainer.style.cursor = '';
      }
    }
  }, [polygonMode]);

  // Update map center when state changes
  useEffect(() => {
    if (!mapLoaded || !mapInstance.current || !selectedState) return;
    
    const coords = getStateCoordinates(selectedState);
    mapInstance.current.setView([coords.lat, coords.lng], coords.zoom);
    
    // Clear analysis results when state changes
    setSpatialAnalysis({});
    setUrbanPlanningAnalysis(null);
    setSelectedRegion(null);
    setPolygonPoints([]);
    setPolygonMarkers([]);
    setPolygonShape(null);
    
    // Clear analysis layers from map
    if (mapInstance.current) {
      mapInstance.current.eachLayer((layer) => {
        if (layer.options && (layer.options.isHotspot || layer.options.isClusterPoint || layer.options.isBufferZone || layer.options.isDensityGrid)) {
          mapInstance.current.removeLayer(layer);
        }
      });
    }
    
    // Show message about state change
    message.info(`Switched to ${selectedState.name} - Analysis results cleared. Draw a new polygon to analyze this state.`);
  }, [selectedState, mapLoaded]);

  // Load disaster data and add to map
  useEffect(() => {
    if (!mapLoaded || !mapInstance.current || !selectedState) return;
    
    loadDisasterData();
  }, [mapLoaded, selectedState]);

  const loadDisasterData = async () => {
    if (!selectedState) return;
    
    try {
      setLoading(true);
      const response = await axios.get(`/api/states/${selectedState.code}/disasters?limit=100`);
      const disasters = response.data.disasters || [];
      
      // Clear existing disaster markers
      mapInstance.current.eachLayer((layer) => {
        if (layer.options && layer.options.isDisasterMarker) {
          mapInstance.current.removeLayer(layer);
        }
      });
      
      // Add disaster markers
      disasters.forEach(disaster => {
        if (layerVisibility.disasters) {
          const marker = L.circleMarker([disaster.latitude, disaster.longitude], {
            radius: Math.max(5, Math.min(20, disaster.casualties / 100)),
            fillColor: getDisasterColor(disaster.event_type),
            color: '#000',
            weight: 1,
            opacity: opacity,
            fillOpacity: opacity,
            isDisasterMarker: true
          });
          
          marker.bindPopup(`
            <div>
              <h4>${disaster.event_type.toUpperCase()}</h4>
              <p><strong>Location:</strong> ${disaster.location}</p>
              <p><strong>District:</strong> ${disaster.district}</p>
              <p><strong>Date:</strong> ${disaster.event_date}</p>
              <p><strong>Casualties:</strong> ${disaster.casualties}</p>
              <p><strong>Economic Loss:</strong> ₹${(disaster.economic_loss / 10000000).toFixed(1)} Cr</p>
            </div>
          `);
          
          marker.addTo(mapInstance.current);
        }
      });
    } catch (error) {
      console.error('Error loading disaster data:', error);
      message.error('Failed to load disaster data');
    } finally {
      setLoading(false);
    }
  };

  const getDisasterColor = (eventType) => {
    const colors = {
      'flood': '#1890ff',
      'cloudburst': '#722ed1',
      'landslide': '#faad14',
      'earthquake': '#f5222d',
      'cyclone': '#fa8c16',
      'glacial_outburst': '#13c2c2'
    };
    return colors[eventType] || '#52c41a';
  };

  // Spatial Analysis Functions
  const performBufferAnalysis = async () => {
    try {
      setLoading(true);
      
      if (!selectedRegion) {
        message.warning('Please select a region first by drawing a polygon');
        return;
      }
      
      // Use the selected polygon region for analysis
      const points = selectedRegion.points.map(p => ({
        lat: p.lat,
        lng: p.lng,
        id: p.id || Date.now()
      }));
      
      const result = await axios.post('/api/spatial/buffer-zones', {
        points: points,
        buffer_distance: analysisParams.bufferDistance,
        unit: analysisParams.bufferUnit
      });
      
      setSpatialAnalysis(prev => ({
        ...prev,
        bufferZones: result.data.buffers
      }));
      
      // Add buffer zones to map
      addBufferZonesToMap(result.data.buffers);
      
      message.success(`Buffer analysis completed for selected region - ${result.data.buffers.features.length} zones created`);
    } catch (error) {
      console.error('Error performing buffer analysis:', error);
      message.error(`Failed to perform buffer analysis: ${error.response?.data?.detail || error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const performHotspotAnalysis = async () => {
    try {
      setLoading(true);
      
      if (!selectedRegion) {
        message.warning('Please select a region first by drawing a polygon');
        return;
      }
      
      // Get disaster events within the selected region
      const regionBounds = {
        north: Math.max(...selectedRegion.points.map(p => p.lat)),
        south: Math.min(...selectedRegion.points.map(p => p.lat)),
        east: Math.max(...selectedRegion.points.map(p => p.lng)),
        west: Math.min(...selectedRegion.points.map(p => p.lng))
      };
      
      // Validate polygon bounds
      const boundsValid = regionBounds.north > regionBounds.south && regionBounds.east > regionBounds.west;
      
      if (!boundsValid) {
        message.error('Invalid polygon bounds detected. Please try drawing the polygon again.');
        return;
      }
      
      // Load disaster data for the selected state
      const response = await axios.get(`/api/states/${selectedState.code}/disasters?limit=100`);
      const allDisasters = response.data.disasters || [];
      
      // Filter disasters within the region bounds
      const disastersInRegion = allDisasters.filter(disaster => {
        const lat = disaster.latitude;
        const lng = disaster.longitude;
        const isInBounds = lat && lng && lat >= regionBounds.south && lat <= regionBounds.north && 
               lng >= regionBounds.west && lng <= regionBounds.east;
        
        return isInBounds;
      });
      
      if (disastersInRegion.length === 0) {
        // Try with a larger buffer around the polygon
        const bufferedBounds = {
          north: regionBounds.north + 0.1,
          south: regionBounds.south - 0.1,
          east: regionBounds.east + 0.1,
          west: regionBounds.west - 0.1
        };
        
        const disastersInBufferedRegion = allDisasters.filter(disaster => {
          const lat = disaster.latitude;
          const lng = disaster.longitude;
          return lat && lng && lat >= bufferedBounds.south && lat <= bufferedBounds.north && 
                 lng >= bufferedBounds.west && lng <= bufferedBounds.east;
        });
        
        if (disastersInBufferedRegion.length > 0) {
          // Use the buffered region
          const points = disastersInBufferedRegion.map(disaster => ({
            lat: disaster.latitude,
            lng: disaster.longitude,
            casualties: disaster.casualties || 0,
            event_type: disaster.event_type || 'disaster'
          }));
          
          const result = await axios.post('/api/spatial/hotspot-analysis', {
            points: points,
            analysis_type: 'disasters'
          });
          
          setSpatialAnalysis(prev => ({
            ...prev,
            hotspots: result.data
          }));
          
          addHotspotsToMap(result.data);
          
          if (result.data.clusters > 0) {
            message.success(`Hotspot analysis completed with buffered region - Found ${result.data.clusters} disaster clusters near selected area`);
          } else {
            message.info(`Hotspot analysis completed with buffered region - No disaster clusters found near selected area`);
          }
          return;
        }
        
        message.warning(`No disaster events found within the selected region. Found ${allDisasters.length} total disasters in ${selectedState.name}. Try selecting a different area or check the console for details.`);
        return;
      }
      
      // Convert disaster events to the format expected by the API
      const points = disastersInRegion.map(disaster => ({
        lat: disaster.latitude,
        lng: disaster.longitude,
        casualties: disaster.casualties || 0,
        event_type: disaster.event_type || 'disaster'
      }));
      
      const result = await axios.post('/api/spatial/hotspot-analysis', {
        points: points,
        analysis_type: 'disasters'
      });
      
      setSpatialAnalysis(prev => ({
        ...prev,
        hotspots: result.data
      }));
      
      // Add hotspots to map
      addHotspotsToMap(result.data);
      
      if (result.data.clusters > 0) {
        message.success(`Hotspot analysis completed - Found ${result.data.clusters} disaster clusters in selected region`);
      } else {
        message.info(`Hotspot analysis completed - No disaster clusters found. All ${result.data.total_points} disaster events are isolated`);
      }
    } catch (error) {
      console.error('Error performing hotspot analysis:', error);
      message.error(`Failed to perform hotspot analysis: ${error.response?.data?.detail || error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const performDensityAnalysis = async () => {
    try {
      setLoading(true);
      
      if (!selectedRegion) {
        message.warning('Please select a region first by drawing a polygon');
        return;
      }
      
      // Use the selected polygon region for analysis
      const points = selectedRegion.points.map(p => ({
        lat: p.lat,
        lng: p.lng,
        casualties: 10 // Simulate casualties for polygon points
      }));
      
      const result = await axios.post('/api/spatial/density-analysis', {
        points: points,
        grid_size: analysisParams.densityGridSize,
        unit: 'meters'
      });
      
      setSpatialAnalysis(prev => ({
        ...prev,
        densityGrid: result.data.density_grid
      }));
      
      // Add density grid to map if layer is visible
      if (layerVisibility.densityGrid) {
        addDensityGridToMap(result.data.density_grid);
      }
      
      message.success(`Density analysis completed for selected region - ${result.data.density_grid.features.length} cells generated`);
    } catch (error) {
      console.error('Error performing density analysis:', error);
      message.error(`Failed to perform density analysis: ${error.response?.data?.detail || error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const addBufferZonesToMap = (buffers) => {
    if (!mapInstance.current) return;
    
    // Clear existing buffer zones
    mapInstance.current.eachLayer((layer) => {
      if (layer.options && layer.options.isBufferZone) {
        mapInstance.current.removeLayer(layer);
      }
    });
    
    // Add buffer zones
    buffers.features.forEach(feature => {
      const polygon = L.geoJSON(feature, {
        style: {
          color: '#ff4d4f',
          weight: 2,
          opacity: 0.6,
          fillOpacity: 0.2,
          fillColor: '#ff4d4f'
        },
        isBufferZone: true
      }).addTo(mapInstance.current);
    });
  };

  const addHotspotsToMap = (hotspotData) => {
    if (!mapInstance.current) return;
    
    // Clear existing hotspots and cluster points
    mapInstance.current.eachLayer((layer) => {
      if (layer.options && (layer.options.isHotspot || layer.options.isClusterPoint)) {
        mapInstance.current.removeLayer(layer);
      }
    });
    
    // Add cluster points (all disaster points with cluster info)
    if (hotspotData.all_points && hotspotData.all_points.features) {
      let pointsAdded = 0;
      
      hotspotData.all_points.features.forEach(feature => {
        const clusterId = feature.properties.cluster;
        const isNoise = clusterId === -1;
        
        // Color based on cluster ID
        let color = '#ff4d4f'; // Default red for hotspots
        if (isNoise) {
          color = '#8c8c8c'; // Gray for noise points
        } else {
          // Different colors for different clusters
          const colors = ['#ff4d4f', '#fa8c16', '#faad14', '#52c41a', '#1890ff', '#722ed1'];
          color = colors[clusterId % colors.length];
        }
        
        const marker = L.circleMarker([feature.geometry.coordinates[1], feature.geometry.coordinates[0]], {
          radius: isNoise ? 4 : 6,
          fillColor: color,
          color: '#fff',
          weight: 2,
          opacity: 0.8,
          fillOpacity: 0.8,
          isClusterPoint: true
        });
        
        marker.bindPopup(`
          <div>
            <h4>${isNoise ? 'Isolated Disaster Event' : 'Cluster Point'}</h4>
            <p><strong>Cluster ID:</strong> ${isNoise ? 'Noise (Isolated)' : clusterId}</p>
            <p><strong>Coordinates:</strong> ${feature.geometry.coordinates[1].toFixed(6)}, ${feature.geometry.coordinates[0].toFixed(6)}</p>
            <p><strong>Event Type:</strong> ${feature.properties.event_type || 'Unknown'}</p>
            <p><strong>Casualties:</strong> ${feature.properties.casualties || 'Unknown'}</p>
          </div>
        `);
        
        marker.addTo(mapInstance.current);
        pointsAdded++;
      });
    }
    
    // Add hotspot centers (cluster centers)
    if (hotspotData.hotspots && hotspotData.hotspots.features) {
      hotspotData.hotspots.features.forEach(feature => {
        const marker = L.circleMarker([feature.geometry.coordinates[1], feature.geometry.coordinates[0]], {
          radius: 12,
          fillColor: '#ff4d4f',
          color: '#fff',
          weight: 3,
          opacity: 0.9,
          fillOpacity: 0.9,
          isHotspot: true
        });
        
        marker.bindPopup(`
          <div>
            <h4>Disaster Hotspot Center</h4>
            <p><strong>Cluster ID:</strong> ${feature.properties.cluster}</p>
            <p><strong>Points in Cluster:</strong> ${feature.properties.point_count}</p>
            <p><strong>Center:</strong> ${feature.properties.center_lat.toFixed(6)}, ${feature.properties.center_lng.toFixed(6)}</p>
          </div>
        `);
        
        marker.addTo(mapInstance.current);
      });
    }
  };

  const addDensityGridToMap = (densityGrid) => {
    if (!mapInstance.current) return;
    
    // Clear existing density grid
    mapInstance.current.eachLayer((layer) => {
      if (layer.options && layer.options.isDensityGrid) {
        mapInstance.current.removeLayer(layer);
      }
    });
    
    // Add density grid
    densityGrid.features.forEach(feature => {
      const density = feature.properties.density || 0;
      const normalizedDensity = feature.properties.normalized_density || 0;
      const pointCount = feature.properties.point_count || 0;
      
      // Only show cells with points
      if (pointCount > 0) {
        const polygon = L.geoJSON(feature, {
          style: {
            color: '#1890ff',
            weight: 1,
            opacity: 0.8,
            fillOpacity: Math.max(0.3, normalizedDensity * 0.8),
            fillColor: normalizedDensity > 0.7 ? '#ff4d4f' : 
                      normalizedDensity > 0.4 ? '#fa8c16' : 
                      normalizedDensity > 0.2 ? '#faad14' : '#52c41a'
          },
          isDensityGrid: true
        }).addTo(mapInstance.current);
        
        // Add popup with density information
        polygon.bindPopup(`
          <div>
            <strong>Density Cell</strong><br/>
            Points: ${pointCount}<br/>
            Density: ${(density * 1000000).toFixed(2)} points/km²<br/>
            Intensity: ${(normalizedDensity * 100).toFixed(1)}%
          </div>
        `);
      }
    });
  };


  // Polygon drawing functions
  const togglePolygonMode = () => {
    const newMode = !polygonMode;
    setPolygonMode(newMode);
    polygonModeRef.current = newMode;
    if (!newMode) {
      // Only clear when turning OFF polygon mode
      clearPolygon();
    }
  };

  const clearPolygon = () => {
    setPolygonPoints([]);
    
    // Clear polygon markers from map
    polygonMarkers.forEach(marker => {
      if (mapInstance.current && marker) {
        mapInstance.current.removeLayer(marker);
      }
    });
    setPolygonMarkers([]);
    
    // Clear polygon shape
    if (polygonShape && mapInstance.current) {
      mapInstance.current.removeLayer(polygonShape);
      setPolygonShape(null);
    }
  };

  const finalizePolygon = () => {
    if (polygonPoints.length < 3) {
      message.warning('Please select at least 3 points to create a closed polygon');
      return;
    }
    
    const region = {
      id: Date.now(),
      points: polygonPoints,
      timestamp: new Date().toISOString(),
      isClosed: true,
      type: 'polygon'
    };
    
    setSelectedRegion(region);
    message.success(`Region selected with ${polygonPoints.length} points`);
  };

  const analyzeUrbanPlanning = async () => {
    if (!selectedRegion) {
      message.warning('Please select a region first');
      return;
    }
    
    try {
      setLoading(true);
      
      // Perform urban planning analysis
      const response = await axios.post('/api/spatial/analyze-area', {
        points: selectedRegion.points,
        analysis_type: 'urban_planning'
      });
      
      setUrbanPlanningAnalysis(response.data);
      message.success('Urban planning analysis completed');
    } catch (error) {
      console.error('Error analyzing urban planning:', error);
      message.error('Failed to analyze urban planning suitability');
    } finally {
      setLoading(false);
    }
  };


  return (
    <div style={{ height: '100vh', display: 'flex' }}>
      {/* Map Container */}
      <div style={{ flex: 1, position: 'relative' }}>
        <div 
          ref={mapRef} 
          style={{ 
            height: '100%', 
            width: '100%',
            zIndex: 1
          }} 
        />
        
        {/* Map Controls Overlay */}
        <div style={{
          position: 'absolute',
          top: '10px',
          right: '10px',
          zIndex: 1000,
          display: 'flex',
          flexDirection: 'column',
          gap: '10px'
        }}>
          <Button
            type="primary"
            icon={<ToolOutlined />}
            onClick={() => setShowControlPanel(!showControlPanel)}
            style={{ marginBottom: '10px' }}
          >
            {showControlPanel ? 'Hide Tools' : 'Show Tools'}
          </Button>
          
          
           <Button
             type={polygonMode ? 'primary' : 'default'}
             icon={<EnvironmentOutlined />}
             onClick={togglePolygonMode}
             style={{ 
               backgroundColor: polygonMode ? '#52c41a' : undefined,
               borderColor: polygonMode ? '#52c41a' : undefined,
               color: polygonMode ? 'white' : undefined
             }}
           >
             {polygonMode ? 'Exit Polygon' : 'Draw Polygon'}
           </Button>
           
           {/* Debug Info */}
          
        </div>
        
         {/* Mode Indicators */}
         {polygonMode && (
           <div style={{
             position: 'absolute',
             top: '10px',
             left: '10px',
             zIndex: 1000,
             background: 'rgba(82, 196, 26, 0.9)',
             color: 'white',
             padding: '8px 16px',
             borderRadius: '4px',
             fontSize: '14px',
             fontWeight: 'bold',
             boxShadow: '0 2px 8px rgba(0,0,0,0.3)'
           }}>
             🏙️ Urban Planning Mode - Click on map to create region for urban planning analysis
           </div>
         )}
        
        
        {/* Loading Overlay */}
        {loading && (
          <div style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            zIndex: 2000,
            background: 'rgba(255, 255, 255, 0.9)',
            padding: '20px',
            borderRadius: '8px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
          }}>
            <Spin size="large" />
            <div style={{ marginTop: '10px' }}>Performing Analysis...</div>
          </div>
        )}
      </div>

      {/* Control Panel */}
      {showControlPanel && (
        <div style={{
          width: '350px',
          background: '#fff',
          borderLeft: '1px solid #d9d9d9',
          overflowY: 'auto',
          padding: '16px'
        }}>
          <Title level={4}>
            <ToolOutlined /> Geospatial Analysis Tools - {selectedState?.name || 'Loading...'}
          </Title>
          
          <Tabs defaultActiveKey="polygon" size="small">



            {/* Polygon Drawing Tab */}
            <Tabs.TabPane tab="Polygon" key="polygon">
              <Space direction="vertical" style={{ width: '100%' }} size="middle">
                <Card size="small" title="Polygon Drawing">
                  <Space direction="vertical" style={{ width: '100%' }}>
                    <div style={{ 
                      padding: '8px', 
                      backgroundColor: polygonMode ? '#e6f7ff' : '#f5f5f5', 
                      borderRadius: '4px',
                      border: polygonMode ? '1px solid #52c41a' : '1px solid #d9d9d9'
                    }}>
                      <Text type="secondary">
                        {polygonMode ? 
                          'Click on map to create polygon points (minimum 3 points for closed polygon)' : 
                          'Click "Draw Polygon" button to start drawing'
                        }
                      </Text>
                    </div>
                    
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Text strong>Polygon Points: {polygonPoints.length}</Text>
                      {polygonMode && (
                        <Tag color="green">Active</Tag>
                      )}
                    </div>
                    
                    {polygonPoints.length > 0 && (
                      <div>
                        <Text type="secondary">Point {polygonPoints.length}: </Text>
                        <Text code>
                          {polygonPoints[polygonPoints.length - 1].lat.toFixed(6)}, {polygonPoints[polygonPoints.length - 1].lng.toFixed(6)}
                        </Text>
                      </div>
                    )}
                    
                    <Space wrap>
                      <Button 
                        type="primary"
                        onClick={finalizePolygon}
                        disabled={polygonPoints.length < 3}
                        icon={<EnvironmentOutlined />}
                        size="small"
                      >
                        Finalize Region
                      </Button>
                      <Button 
                        onClick={clearPolygon}
                        icon={<AimOutlined />}
                        size="small"
                        disabled={polygonPoints.length === 0}
                      >
                        Clear
                      </Button>
                    </Space>
                  </Space>
                </Card>

                {/* Spatial Analysis Tools */}
                <Card size="small" title="Spatial Analysis Tools">
                  <Space direction="vertical" style={{ width: '100%' }} size="middle">
                    <Card size="small" title="Buffer Analysis">
                      <Space direction="vertical" style={{ width: '100%' }}>
                        <Text type="secondary">
                          Analyze buffer zones around the selected polygon region
                        </Text>
                        <div>
                          <Text strong>Buffer Distance:</Text>
                          <InputNumber
                            value={analysisParams.bufferDistance}
                            onChange={(value) => setAnalysisParams(prev => ({ ...prev, bufferDistance: value }))}
                            min={100}
                            max={10000}
                            step={100}
                            style={{ width: '100%', marginTop: '4px' }}
                          />
                        </div>
                        <div>
                          <Text strong>Unit:</Text>
                          <Select
                            value={analysisParams.bufferUnit}
                            onChange={(value) => setAnalysisParams(prev => ({ ...prev, bufferUnit: value }))}
                            style={{ width: '100%', marginTop: '4px' }}
                          >
                            <Option value="meters">Meters</Option>
                            <Option value="kilometers">Kilometers</Option>
                          </Select>
                        </div>
                        <Button 
                          type="primary" 
                          onClick={performBufferAnalysis}
                          icon={<EnvironmentOutlined />}
                          style={{ width: '100%' }}
                          disabled={!selectedRegion}
                        >
                          Create Buffer Zones {selectedRegion ? '(Ready)' : '(Need Region)'}
                        </Button>
                      </Space>
                    </Card>

                    <Card size="small" title="Hotspot Analysis">
                      <Space direction="vertical" style={{ width: '100%' }}>
                        <Text type="secondary">
                          Identify spatial clusters within the selected polygon region
                        </Text>
                        <Button 
                          type="primary" 
                          onClick={performHotspotAnalysis}
                          icon={<ClusterOutlined />}
                          style={{ width: '100%' }}
                          disabled={!selectedRegion}
                        >
                          Find Hotspots {selectedRegion ? '(Ready)' : '(Need Region)'}
                        </Button>
                      </Space>
                    </Card>

                    <Card size="small" title="Density Analysis">
                      <Space direction="vertical" style={{ width: '100%' }}>
                        <Text type="secondary">
                          Calculate density grid for the selected polygon region
                        </Text>
                        <div>
                          <Text strong>Grid Size:</Text>
                          <InputNumber
                            value={analysisParams.densityGridSize}
                            onChange={(value) => setAnalysisParams(prev => ({ ...prev, densityGridSize: value }))}
                            min={500}
                            max={5000}
                            step={100}
                            style={{ width: '100%', marginTop: '4px' }}
                          />
                        </div>
                        <Button 
                          type="primary" 
                          onClick={performDensityAnalysis}
                          icon={<HeatMapOutlined />}
                          style={{ width: '100%' }}
                          disabled={!selectedRegion}
                        >
                          Calculate Density {selectedRegion ? '(Ready)' : '(Need Region)'}
                        </Button>
                      </Space>
                    </Card>
                  </Space>
                </Card>

                {/* Selected Region Analysis */}
                {selectedRegion && (
                  <Card size="small" title="Selected Region Analysis">
                    <Space direction="vertical" style={{ width: '100%' }}>
                      <div style={{
                        padding: '8px',
                        backgroundColor: '#f6ffed',
                        borderRadius: '4px',
                        border: '1px solid #b7eb8f'
                      }}>
                        <Text strong style={{ color: '#52c41a' }}>
                          Region Selected: {selectedRegion.points.length} boundary points
                        </Text>
                        <br/>
                        <Text type="secondary" style={{ fontSize: '12px' }}>
                          {new Date(selectedRegion.timestamp).toLocaleString()}
                        </Text>
                      </div>
                      
                       <Button 
                         type="primary"
                         onClick={analyzeUrbanPlanning}
                         icon={<EnvironmentOutlined />}
                         size="small"
                         loading={loading}
                         style={{ width: '100%' }}
                       >
                         Analyze Urban Planning Suitability
                       </Button>
                    </Space>
                  </Card>
                )}

                {/* Urban Planning Analysis Results */}
                {urbanPlanningAnalysis && (
                  <Card size="small" title="Urban Planning Analysis Results">
                    <Space direction="vertical" style={{ width: '100%' }}>
                      <div style={{ marginBottom: '16px' }}>
                        <Text strong>Region Information:</Text>
                        <div style={{ marginTop: '8px', padding: '8px', backgroundColor: '#f5f5f5', borderRadius: '4px' }}>
                          <div>Area: {urbanPlanningAnalysis.area.hectares.toFixed(2)} hectares</div>
                          <div>Perimeter: {urbanPlanningAnalysis.perimeter.kilometers.toFixed(2)} km</div>
                        </div>
                      </div>
                      
                      {urbanPlanningAnalysis.urban_planning && (
                        <div>
                          <Text strong>Urban Planning Suitability Assessment:</Text>
                          <div style={{ marginTop: '8px', padding: '8px', backgroundColor: '#e6f7ff', borderRadius: '4px' }}>
                            <div style={{ marginBottom: '8px' }}>
                              <Text strong>Suitability Score: </Text>
                              <Text style={{ color: urbanPlanningAnalysis.urban_planning.suitability_score > 70 ? '#52c41a' : urbanPlanningAnalysis.urban_planning.suitability_score > 40 ? '#faad14' : '#ff4d4f' }}>
                                {urbanPlanningAnalysis.urban_planning.suitability_score.toFixed(1)}/100
                              </Text>
                              <Text type="secondary"> ({urbanPlanningAnalysis.urban_planning.suitability_level})</Text>
                            </div>
                            
                            <div style={{ marginBottom: '8px' }}>
                              <Text strong>Development Type: </Text>
                              <Text style={{ color: '#1890ff' }}>{urbanPlanningAnalysis.urban_planning.development_type}</Text>
                            </div>
                            
                            {urbanPlanningAnalysis.urban_planning.disaster_analysis && (
                              <div style={{ marginBottom: '8px' }}>
                                <Text strong>Disaster Risk Assessment:</Text>
                                <div style={{ marginTop: '4px', padding: '4px', backgroundColor: urbanPlanningAnalysis.urban_planning.disaster_analysis.risk_level === 'High' ? '#fff2f0' : urbanPlanningAnalysis.urban_planning.disaster_analysis.risk_level === 'Medium' ? '#fffbe6' : '#f6ffed', borderRadius: '4px' }}>
                                  <div>Risk Level: <Tag color={urbanPlanningAnalysis.urban_planning.disaster_analysis.risk_level === 'High' ? 'red' : urbanPlanningAnalysis.urban_planning.disaster_analysis.risk_level === 'Medium' ? 'orange' : 'green'}>{urbanPlanningAnalysis.urban_planning.disaster_analysis.risk_level}</Tag></div>
                                  <div>Historical Disasters: {urbanPlanningAnalysis.urban_planning.disaster_analysis.disaster_count}</div>
                                  <div>Total Casualties: {urbanPlanningAnalysis.urban_planning.disaster_analysis.total_casualties}</div>
                                  <div>Disaster Types: {urbanPlanningAnalysis.urban_planning.disaster_analysis.disaster_types.join(', ')}</div>
                                </div>
                              </div>
                            )}
                            
                            <div>
                              <Text strong>Planning Factors:</Text>
                              <div style={{ marginTop: '4px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px' }}>
                                <div>Area Size: {urbanPlanningAnalysis.urban_planning.factors.area_size.toFixed(1)}%</div>
                                <div>Disaster Safety: {urbanPlanningAnalysis.urban_planning.factors.disaster_risk.toFixed(1)}%</div>
                                <div>Accessibility: {urbanPlanningAnalysis.urban_planning.factors.accessibility.toFixed(1)}%</div>
                                <div>Infrastructure: {urbanPlanningAnalysis.urban_planning.factors.infrastructure_potential.toFixed(1)}%</div>
                                <div>Environment: {urbanPlanningAnalysis.urban_planning.factors.environmental_suitability.toFixed(1)}%</div>
                              </div>
                            </div>
                            
                            <div style={{ marginTop: '8px' }}>
                              <Text strong>Recommendations:</Text>
                              <ul style={{ marginTop: '4px', paddingLeft: '20px' }}>
                                {urbanPlanningAnalysis.urban_planning.recommendations.map((rec, index) => (
                                  <li key={index} style={{ fontSize: '12px', marginBottom: '4px' }}>{rec}</li>
                                ))}
                              </ul>
                            </div>
                          </div>
                        </div>
                      )}
                    </Space>
                  </Card>
                )}
              </Space>
            </Tabs.TabPane>

            {/* Layer Controls Tab */}
            <Tabs.TabPane tab="Layers" key="layers">
              <Space direction="vertical" style={{ width: '100%' }} size="middle">
                <Card size="small" title="Layer Visibility">
                  <Space direction="vertical" style={{ width: '100%' }}>
                    {Object.entries(layerVisibility).map(([layer, visible]) => (
                      <div key={layer} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Text>{layer.charAt(0).toUpperCase() + layer.slice(1)}</Text>
                        <Switch
                          checked={visible}
                          onChange={(checked) => {
                            setLayerVisibility(prev => ({ ...prev, [layer]: checked }));
                            if (layer === 'disasters') {
                              loadDisasterData();
                            } else if (layer === 'densityGrid' && checked && spatialAnalysis.densityGrid.length === 0) {
                              performDensityAnalysis();
                            } else if (layer === 'densityGrid' && !checked) {
                              // Clear density grid from map
                              if (mapInstance.current) {
                                mapInstance.current.eachLayer((layer) => {
                                  if (layer.options && layer.options.isDensityGrid) {
                                    mapInstance.current.removeLayer(layer);
                                  }
                                });
                              }
                            }
                          }}
                        />
                      </div>
                    ))}
                  </Space>
                </Card>

                <Card size="small" title="Opacity Control">
                  <Space direction="vertical" style={{ width: '100%' }}>
                    <Text strong>Opacity: {Math.round(opacity * 100)}%</Text>
                    <Slider
                      min={0}
                      max={1}
                      step={0.01}
                      value={opacity}
                      onChange={setOpacity}
                    />
                  </Space>
                </Card>
              </Space>
            </Tabs.TabPane>
          </Tabs>
        </div>
      )}
    </div>
  );
};

export default AdvancedMapView;
