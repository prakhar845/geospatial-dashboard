# Deployment Guide

## Interactive Geospatial Analysis Dashboard

### Prerequisites

#### System Requirements
- Python 3.8 or higher
- Node.js 16 or higher
- 4GB RAM minimum
- 10GB disk space
- Modern web browser

#### Software Dependencies
- Python packages (see requirements.txt)
- Node.js packages (see frontend/package.json)
- No external database required (in-memory processing)

### Local Development Setup

#### 1. Clone the Repository
```bash
git clone <repository-url>
cd geospatial-dashboard
```

#### 2. Set Up Python Environment
```bash
# Create virtual environment
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate
# On Linux/Mac:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt
```

#### 3. Set Up Frontend
```bash
cd frontend
npm install
```

#### 4. Start the Application
```bash
# Terminal 1: Start backend
cd backend
python main.py

# Terminal 2: Start frontend
cd frontend
npm start
```

#### 5. Access the Application
- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- API Documentation: http://localhost:8000/docs

### Production Deployment

#### Option 1: Docker Deployment

##### 1. Create Dockerfile for Backend
```dockerfile
FROM python:3.9-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install -r requirements.txt

COPY backend/ .

EXPOSE 8000

CMD ["python", "main.py"]
```

##### 2. Create Dockerfile for Frontend
```dockerfile
FROM node:16-alpine

WORKDIR /app

COPY frontend/package*.json ./
RUN npm install

COPY frontend/ .

EXPOSE 3000

CMD ["npm", "start"]
```

##### 3. Create docker-compose.yml
```yaml
version: '3.8'

services:
  backend:
    build: .
    ports:
      - "8000:8000"
    environment:
      - API_HOST=0.0.0.0
      - API_PORT=8000

  frontend:
    build: ./frontend
    ports:
      - "3000:3000"
    environment:
      - REACT_APP_API_URL=http://localhost:8000
    depends_on:
      - backend
```

##### 4. Deploy with Docker
```bash
docker-compose up -d
```

#### Option 2: Cloud Deployment

##### AWS Deployment
1. **EC2 Instance Setup**
   - Launch Ubuntu 20.04 LTS instance
   - Install Docker and Docker Compose
   - Configure security groups for ports 80, 443, 3000, 8000

2. **Application Load Balancer**
   - Configure ALB for frontend and backend
   - Set up SSL certificates
   - Configure health checks

##### Google Cloud Platform
1. **Compute Engine**
   - Create VM instance
   - Install Docker and Docker Compose
   - Configure firewall rules

##### Azure Deployment
1. **Virtual Machine**
   - Create Ubuntu VM
   - Install Docker and Docker Compose
   - Configure network security groups

### Environment Configuration

#### Backend Environment Variables
```bash
# API Configuration
API_HOST=0.0.0.0
API_PORT=8000
DEBUG=False

# File Upload
UPLOAD_DIR=uploads
MAX_FILE_SIZE=100MB

# Security
SECRET_KEY=your_secret_key
```

#### Frontend Environment Variables
```bash
# API Configuration
REACT_APP_API_URL=http://localhost:8000

# Environment
NODE_ENV=production
```

### Key Features

#### Multi-State Support
- **10 Indian States**: Uttarakhand, Kerala, Assam, Odisha, Tamil Nadu, Maharashtra, West Bengal, Gujarat, Himachal Pradesh, Jammu & Kashmir
- **State-specific Data**: Each state has its own disaster events and coordinates
- **Dynamic Updates**: Map and data automatically update based on state selection

#### Spatial Analysis Tools
- **Buffer Zone Analysis**: Create buffer zones around selected regions
- **Hotspot Clustering**: Identify disaster clusters using DBSCAN algorithm
- **Density Mapping**: Calculate spatial density grids
- **Urban Planning Assessment**: Comprehensive suitability analysis

#### Technical Specifications
- **Backend**: Python FastAPI with in-memory processing
- **Frontend**: React 18 with Leaflet mapping
- **Mapping**: OpenStreetMap tiles (no API key required)
- **Data Processing**: GeoPandas, Shapely, Scikit-learn
- **No Database**: In-memory data processing for simplicity

### Security Considerations

#### 1. API Security
- Input validation and sanitization
- CORS configuration
- Rate limiting (recommended for production)
- HTTPS in production

#### 2. File Upload Security
- Validate file types
- Limit file sizes
- Store files securely

#### 3. Infrastructure Security
- Use firewalls
- Enable logging and monitoring
- Regular security patches
- Backup and disaster recovery

### Monitoring and Logging

#### 1. Application Monitoring
- Monitor API response times
- Track error rates
- Monitor memory usage
- Track spatial analysis performance

#### 2. Logging
- Implement structured logging
- Log all API requests
- Monitor file uploads
- Track user activities

#### 3. Health Checks
- API health endpoint: `/health`
- File system checks
- Memory usage checks

### Performance Optimization

#### 1. Application Optimization
- Caching strategies for spatial analysis
- Optimize geospatial calculations
- Memory management for large datasets
- Efficient polygon processing

#### 2. Frontend Optimization
- Code splitting
- Lazy loading
- Map tile optimization
- Bundle optimization

#### 3. Spatial Analysis Optimization
- Efficient clustering algorithms
- Optimized buffer calculations
- Grid-based density calculations
- Memory-efficient data structures

### Troubleshooting

#### Common Issues

1. **Analysis buttons are blocked**
   - Solution: Draw a polygon region first
   - Check: Ensure polygon has 3+ points and is finalized

2. **No disaster clusters found**
   - Solution: Select a region with known disaster events
   - Check: Verify the polygon covers areas with historical disasters

3. **Map not updating when changing states**
   - Solution: Wait for state data to load completely
   - Check: Ensure backend server is running

4. **Polygon not drawing**
   - Solution: Enable polygon mode first
   - Check: Click "Toggle Polygon Mode" to activate

5. **Memory issues with large datasets**
   - Solution: Use smaller polygon regions
   - Check: Monitor memory usage
   - Alternative: Implement data pagination

#### Performance Tips
- Use smaller polygon regions for faster analysis
- Enable data clustering for better performance
- Reduce map zoom level for overview
- Clear browser cache if experiencing slow loading

### Backup and Recovery

#### 1. Data Backup
- Backup uploaded files
- Backup state-specific disaster data
- Backup configuration files
- Backup analysis results

#### 2. Recovery Procedures
- File restoration
- Application rollback
- Disaster recovery plan
- State data restoration

### Support and Maintenance

#### Regular Maintenance Tasks
- Performance monitoring
- Log rotation
- Security updates
- Memory optimization
- Backup verification

#### Contact Information
- Technical support: [support@example.com]
- Documentation: [docs.example.com]
- Issue tracker: [github.com/example/issues]

### Deployment Checklist

#### Pre-deployment
- [ ] All tests passing
- [ ] Environment variables configured
- [ ] Security settings reviewed
- [ ] Performance testing completed
- [ ] Backup procedures in place

#### Post-deployment
- [ ] Health checks passing
- [ ] All features working
- [ ] Performance metrics acceptable
- [ ] Monitoring configured
- [ ] Documentation updated

### Scaling Considerations

#### Horizontal Scaling
- Load balancer for multiple backend instances
- CDN for static assets
- Multiple frontend instances
- State data replication

#### Vertical Scaling
- Increase memory for larger datasets
- Faster CPU for spatial calculations
- SSD storage for better I/O
- More RAM for in-memory processing

### Future Enhancements

#### Planned Features
- Real-time weather data integration
- Advanced ML model training
- Mobile application
- Collaborative analysis tools
- Export capabilities for reports

#### Technical Improvements
- Microservices architecture
- Cloud deployment optimization
- Advanced caching strategies
- Real-time data streaming
- Enhanced security features