import React, { useState, useEffect } from 'react';
import { 
  Card, 
  Row, 
  Col, 
  Button, 
  Select, 
  Input, 
  Space, 
  Typography, 
  Table,
  Tag,
  Progress,
  Statistic,
  Alert,
  Spin,
  Tabs,
  Form,
  InputNumber,
  message,
  Divider,
  List,
  Tooltip
} from 'antd';
import { 
  HomeOutlined, 
  ShopOutlined, 
  ToolOutlined,
  EnvironmentOutlined,
  TeamOutlined,
  CarOutlined,
  MedicineBoxOutlined,
  BankOutlined,
  BookOutlined,
  ThunderboltOutlined,
  BarChartOutlined,
  CalculatorOutlined,
  InfoCircleOutlined
} from '@ant-design/icons';
import axios from 'axios';

const { Title, Text } = Typography;
const { Option } = Select;
const { TabPane } = Tabs;

const UrbanPlanningAnalysis = () => {
  const [loading, setLoading] = useState(false);
  const [analysisResults, setAnalysisResults] = useState({});
  const [selectedLandUse, setSelectedLandUse] = useState('residential');
  const [analysisPoint, setAnalysisPoint] = useState({
    latitude: 30.3165,
    longitude: 78.0322
  });

  // Land use types
  const landUseTypes = [
    { value: 'residential', label: 'Residential', icon: <HomeOutlined />, color: '#52c41a' },
    { value: 'commercial', label: 'Commercial', icon: <ShopOutlined />, color: '#1890ff' },
    { value: 'industrial', label: 'Industrial', icon: <ToolOutlined />, color: '#fa8c16' },
    { value: 'agricultural', label: 'Agricultural', icon: <EnvironmentOutlined />, color: '#722ed1' }
  ];

  // Infrastructure types
  const infrastructureTypes = [
    { value: 'hospital', label: 'Hospital', icon: <MedicineBoxOutlined />, color: '#f5222d' },
    { value: 'school', label: 'School', icon: <BookOutlined />, color: '#13c2c2' },
    { value: 'bank', label: 'Bank', icon: <BankOutlined />, color: '#faad14' },
    { value: 'transport', label: 'Transport Hub', icon: <CarOutlined />, color: '#722ed1' }
  ];

  // Perform land use suitability analysis
  const performLandUseAnalysis = async () => {
    try {
      setLoading(true);
      const response = await axios.post('/api/spatial/land-use-suitability', {
        point: analysisPoint,
        land_use_type: selectedLandUse
      });

      setAnalysisResults(prev => ({
        ...prev,
        landUse: response.data
      }));

      message.success('Land use analysis completed');
    } catch (error) {
      console.error('Error performing land use analysis:', error);
      message.error('Failed to perform land use analysis');
    } finally {
      setLoading(false);
    }
  };

  // Perform accessibility analysis
  const performAccessibilityAnalysis = async () => {
    try {
      setLoading(true);
      
      // Get sample facilities and population points
      const facilities = [
        { latitude: 30.3165, longitude: 78.0322, type: 'hospital' },
        { latitude: 30.3200, longitude: 78.0400, type: 'school' },
        { latitude: 30.3100, longitude: 78.0300, type: 'bank' }
      ];

      const populationPoints = [
        { latitude: 30.3150, longitude: 78.0350, population: 1000 },
        { latitude: 30.3180, longitude: 78.0380, population: 1500 },
        { latitude: 30.3120, longitude: 78.0320, population: 800 }
      ];

      const response = await axios.post('/api/spatial/accessibility-analysis', {
        facilities: facilities,
        population_points: populationPoints,
        max_distance: 5000,
        unit: 'meters'
      });

      setAnalysisResults(prev => ({
        ...prev,
        accessibility: response.data
      }));

      message.success('Accessibility analysis completed');
    } catch (error) {
      console.error('Error performing accessibility analysis:', error);
      message.error('Failed to perform accessibility analysis');
    } finally {
      setLoading(false);
    }
  };

  // Perform infrastructure optimization
  const performInfrastructureOptimization = async () => {
    try {
      setLoading(true);
      
      // Simulate infrastructure optimization results
      const optimizationResults = {
        recommended_locations: [
          {
            type: 'hospital',
            latitude: 30.3200,
            longitude: 78.0400,
            priority_score: 0.85,
            population_served: 5000,
            cost_estimate: 50000000,
            justification: 'High population density area with low accessibility to existing hospitals'
          },
          {
            type: 'school',
            latitude: 30.3150,
            longitude: 78.0350,
            priority_score: 0.78,
            population_served: 3000,
            cost_estimate: 25000000,
            justification: 'Growing residential area with limited educational facilities'
          },
          {
            type: 'transport',
            latitude: 30.3100,
            longitude: 78.0300,
            priority_score: 0.72,
            population_served: 8000,
            cost_estimate: 100000000,
            justification: 'Strategic location connecting multiple residential and commercial areas'
          }
        ],
        total_investment: 175000000,
        expected_benefit: 0.82
      };

      setAnalysisResults(prev => ({
        ...prev,
        infrastructure: optimizationResults
      }));

      message.success('Infrastructure optimization completed');
    } catch (error) {
      console.error('Error performing infrastructure optimization:', error);
      message.error('Failed to perform infrastructure optimization');
    } finally {
      setLoading(false);
    }
  };

  // Get suitability color
  const getSuitabilityColor = (score) => {
    if (score >= 0.8) return '#52c41a';
    if (score >= 0.6) return '#faad14';
    if (score >= 0.4) return '#fa8c16';
    return '#f5222d';
  };

  // Get priority color
  const getPriorityColor = (score) => {
    if (score >= 0.8) return '#f5222d';
    if (score >= 0.6) return '#fa8c16';
    if (score >= 0.4) return '#faad14';
    return '#52c41a';
  };

  const formatCurrency = (amount) => {
    if (amount >= 100000000) {
      return `₹${(amount / 100000000).toFixed(1)}Cr`;
    } else if (amount >= 10000000) {
      return `₹${(amount / 10000000).toFixed(1)}Cr`;
    } else if (amount >= 100000) {
      return `₹${(amount / 100000).toFixed(1)}L`;
    }
    return `₹${amount.toLocaleString()}`;
  };

  return (
    <div style={{ padding: '20px', background: '#f5f5f5', minHeight: '100vh' }}>
      <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
        <Title level={2} style={{ textAlign: 'center', marginBottom: '30px' }}>
          🏗️ Urban Planning Analysis Dashboard
        </Title>

        <Tabs defaultActiveKey="landuse" size="large">
          {/* Land Use Analysis Tab */}
          <TabPane tab="Land Use Analysis" key="landuse">
            <Row gutter={[16, 16]}>
              <Col xs={24} lg={8}>
                <Card title="Analysis Parameters" size="small">
                  <Space direction="vertical" style={{ width: '100%' }}>
                    <div>
                      <Text strong>Land Use Type:</Text>
                      <Select
                        value={selectedLandUse}
                        onChange={setSelectedLandUse}
                        style={{ width: '100%', marginTop: '8px' }}
                      >
                        {landUseTypes.map(type => (
                          <Option key={type.value} value={type.value}>
                            <Space>
                              {type.icon}
                              {type.label}
                            </Space>
                          </Option>
                        ))}
                      </Select>
                    </div>
                    
                    <div>
                      <Text strong>Analysis Point:</Text>
                      <Space style={{ width: '100%', marginTop: '8px' }}>
                        <InputNumber
                          placeholder="Latitude"
                          value={analysisPoint.latitude}
                          onChange={(value) => setAnalysisPoint(prev => ({ ...prev, latitude: value }))}
                          style={{ width: '48%' }}
                          precision={6}
                        />
                        <InputNumber
                          placeholder="Longitude"
                          value={analysisPoint.longitude}
                          onChange={(value) => setAnalysisPoint(prev => ({ ...prev, longitude: value }))}
                          style={{ width: '48%' }}
                          precision={6}
                        />
                      </Space>
                    </div>
                    
                    <Button 
                      type="primary" 
                      onClick={performLandUseAnalysis}
                      loading={loading}
                      icon={<CalculatorOutlined />}
                      style={{ width: '100%' }}
                    >
                      Analyze Land Use Suitability
                    </Button>
                  </Space>
                </Card>
              </Col>

              <Col xs={24} lg={16}>
                {analysisResults.landUse && (
                  <Card title="Land Use Suitability Results" size="small">
                    <Row gutter={[16, 16]}>
                      <Col xs={24} sm={12}>
                        <Statistic
                          title="Overall Suitability Score"
                          value={Math.round(analysisResults.landUse.suitability_score * 100)}
                          suffix="%"
                          valueStyle={{ 
                            color: getSuitabilityColor(analysisResults.landUse.suitability_score),
                            fontSize: '32px'
                          }}
                        />
                      </Col>
                      <Col xs={24} sm={12}>
                        <div style={{ textAlign: 'center' }}>
                          <Tag 
                            color={analysisResults.landUse.suitability_score > 0.6 ? 'green' : 'red'}
                            style={{ fontSize: '16px', padding: '8px 16px' }}
                          >
                            {analysisResults.landUse.recommendation}
                          </Tag>
                        </div>
                      </Col>
                    </Row>

                    <Divider />

                    <Title level={5}>Individual Factor Scores</Title>
                    <Space direction="vertical" style={{ width: '100%' }}>
                      {Object.entries(analysisResults.landUse.individual_scores).map(([factor, score]) => (
                        <div key={factor} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Text strong>{factor.replace('_', ' ').toUpperCase()}</Text>
                          <div style={{ width: '200px' }}>
                            <Progress 
                              percent={Math.round(score * 100)} 
                              strokeColor={getSuitabilityColor(score)}
                              showInfo={false}
                            />
                            <Text style={{ marginLeft: '8px' }}>{Math.round(score * 100)}%</Text>
                          </div>
                        </div>
                      ))}
                    </Space>
                  </Card>
                )}
              </Col>
            </Row>
          </TabPane>

          {/* Accessibility Analysis Tab */}
          <TabPane tab="Accessibility Analysis" key="accessibility">
            <Row gutter={[16, 16]}>
              <Col xs={24} lg={8}>
                <Card title="Analysis Controls" size="small">
                  <Space direction="vertical" style={{ width: '100%' }}>
                    <Text type="secondary">
                      Analyze accessibility of population points to essential facilities
                    </Text>
                    <Button 
                      type="primary" 
                      onClick={performAccessibilityAnalysis}
                      loading={loading}
                      icon={<TeamOutlined />}
                      style={{ width: '100%' }}
                    >
                      Analyze Accessibility
                    </Button>
                  </Space>
                </Card>
              </Col>

              <Col xs={24} lg={16}>
                {analysisResults.accessibility && (
                  <Card title="Accessibility Analysis Results" size="small">
                    <Row gutter={[16, 16]}>
                      <Col xs={24} sm={8}>
                        <Statistic
                          title="Average Accessibility Score"
                          value={Math.round(analysisResults.accessibility.average_score * 100)}
                          suffix="%"
                          valueStyle={{ color: '#1890ff' }}
                        />
                      </Col>
                      <Col xs={24} sm={8}>
                        <Statistic
                          title="Facilities Count"
                          value={analysisResults.accessibility.facilities_count}
                          valueStyle={{ color: '#52c41a' }}
                        />
                      </Col>
                      <Col xs={24} sm={8}>
                        <Statistic
                          title="Population Points"
                          value={analysisResults.accessibility.population_points_count}
                          valueStyle={{ color: '#722ed1' }}
                        />
                      </Col>
                    </Row>

                    <Divider />

                    <Title level={5}>Accessibility Distribution</Title>
                    <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
                      <List
                        dataSource={analysisResults.accessibility.accessibility_scores.features}
                        renderItem={(item, index) => (
                          <List.Item>
                            <List.Item.Meta
                              avatar={
                                <div style={{
                                  width: '32px',
                                  height: '32px',
                                  borderRadius: '50%',
                                  background: getSuitabilityColor(item.properties.accessibility_score),
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  color: 'white',
                                  fontWeight: 'bold',
                                  fontSize: '12px'
                                }}>
                                  {index + 1}
                                </div>
                              }
                              title={`Point ${index + 1}`}
                              description={
                                <Space wrap>
                                  <Tag color="blue">
                                    Score: {Math.round(item.properties.accessibility_score * 100)}%
                                  </Tag>
                                  <Tag color="green">
                                    Facilities: {item.properties.accessible_facilities_count}
                                  </Tag>
                                  <Tag color="orange">
                                    Nearest: {Math.round(item.properties.nearest_facility_distance)}m
                                  </Tag>
                                </Space>
                              }
                            />
                          </List.Item>
                        )}
                      />
                    </div>
                  </Card>
                )}
              </Col>
            </Row>
          </TabPane>

          {/* Infrastructure Optimization Tab */}
          <TabPane tab="Infrastructure Optimization" key="infrastructure">
            <Row gutter={[16, 16]}>
              <Col xs={24} lg={8}>
                <Card title="Optimization Controls" size="small">
                  <Space direction="vertical" style={{ width: '100%' }}>
                    <Text type="secondary">
                      Get AI-powered recommendations for optimal infrastructure placement
                    </Text>
                    <Button 
                      type="primary" 
                      onClick={performInfrastructureOptimization}
                      loading={loading}
                      icon={<ThunderboltOutlined />}
                      style={{ width: '100%' }}
                    >
                      Optimize Infrastructure
                    </Button>
                  </Space>
                </Card>
              </Col>

              <Col xs={24} lg={16}>
                {analysisResults.infrastructure && (
                  <Card title="Infrastructure Optimization Results" size="small">
                    <Row gutter={[16, 16]} style={{ marginBottom: '20px' }}>
                      <Col xs={24} sm={8}>
                        <Statistic
                          title="Total Investment"
                          value={formatCurrency(analysisResults.infrastructure.total_investment)}
                          valueStyle={{ color: '#f5222d' }}
                        />
                      </Col>
                      <Col xs={24} sm={8}>
                        <Statistic
                          title="Expected Benefit"
                          value={Math.round(analysisResults.infrastructure.expected_benefit * 100)}
                          suffix="%"
                          valueStyle={{ color: '#52c41a' }}
                        />
                      </Col>
                      <Col xs={24} sm={8}>
                        <Statistic
                          title="Recommended Locations"
                          value={analysisResults.infrastructure.recommended_locations.length}
                          valueStyle={{ color: '#1890ff' }}
                        />
                      </Col>
                    </Row>

                    <Divider />

                    <Title level={5}>Recommended Infrastructure Locations</Title>
                    <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
                      <List
                        dataSource={analysisResults.infrastructure.recommended_locations}
                        renderItem={(location, index) => (
                          <List.Item>
                            <List.Item.Meta
                              avatar={
                                <div style={{
                                  width: '40px',
                                  height: '40px',
                                  borderRadius: '50%',
                                  background: getPriorityColor(location.priority_score),
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  color: 'white',
                                  fontWeight: 'bold',
                                  fontSize: '16px'
                                }}>
                                  {index + 1}
                                </div>
                              }
                              title={
                                <Space>
                                  {infrastructureTypes.find(t => t.value === location.type)?.icon}
                                  <Text strong>{location.type.toUpperCase()}</Text>
                                  <Tag color={getPriorityColor(location.priority_score)}>
                                    Priority: {Math.round(location.priority_score * 100)}%
                                  </Tag>
                                </Space>
                              }
                              description={
                                <div>
                                  <div style={{ marginBottom: '8px' }}>
                                    <Text strong>Location: </Text>
                                    <Text code>{location.latitude.toFixed(6)}, {location.longitude.toFixed(6)}</Text>
                                  </div>
                                  <div style={{ marginBottom: '8px' }}>
                                    <Space wrap>
                                      <Tag color="blue">
                                        Population Served: {location.population_served.toLocaleString()}
                                      </Tag>
                                      <Tag color="green">
                                        Cost: {formatCurrency(location.cost_estimate)}
                                      </Tag>
                                    </Space>
                                  </div>
                                  <div>
                                    <Text type="secondary">{location.justification}</Text>
                                  </div>
                                </div>
                              }
                            />
                          </List.Item>
                        )}
                      />
                    </div>
                  </Card>
                )}
              </Col>
            </Row>
          </TabPane>

          {/* Planning Guidelines Tab */}
          <TabPane tab="Planning Guidelines" key="guidelines">
            <Row gutter={[16, 16]}>
              <Col xs={24}>
                <Card title="Urban Planning Guidelines" size="small">
                  <Row gutter={[16, 16]}>
                    <Col xs={24} md={12}>
                      <Card size="small" title="Residential Planning" type="inner">
                        <List
                          size="small"
                          dataSource={[
                            "Minimum 2.5m road width for residential areas",
                            "Maximum 3 floors for earthquake-prone zones",
                            "Green space requirement: 10% of plot area",
                            "Parking: 1 space per 2 dwelling units",
                            "Accessibility: 5-minute walk to public transport"
                          ]}
                          renderItem={item => <List.Item>{item}</List.Item>}
                        />
                      </Card>
                    </Col>
                    <Col xs={24} md={12}>
                      <Card size="small" title="Commercial Planning" type="inner">
                        <List
                          size="small"
                          dataSource={[
                            "Minimum 6m road width for commercial areas",
                            "Fire safety: 15m clearance from adjacent buildings",
                            "Parking: 1 space per 25 sqm of built area",
                            "Accessibility: Wheelchair accessible entrances",
                            "Signage: Clear directional signs required"
                          ]}
                          renderItem={item => <List.Item>{item}</List.Item>}
                        />
                      </Card>
                    </Col>
                    <Col xs={24} md={12}>
                      <Card size="small" title="Infrastructure Planning" type="inner">
                        <List
                          size="small"
                          dataSource={[
                            "Hospitals: 1 per 50,000 population",
                            "Schools: 1 per 5,000 population",
                            "Water supply: 150 liters per capita per day",
                            "Sewage: 80% of water supply",
                            "Power: 1.5 kW per household"
                          ]}
                          renderItem={item => <List.Item>{item}</List.Item>}
                        />
                      </Card>
                    </Col>
                    <Col xs={24} md={12}>
                      <Card size="small" title="Disaster Resilience" type="inner">
                        <List
                          size="small"
                          dataSource={[
                            "Flood zones: No construction below 100-year flood level",
                            "Earthquake: Buildings must withstand Zone V seismic activity",
                            "Landslide: Avoid slopes >30 degrees",
                            "Evacuation: 2-hour evacuation time for all residents",
                            "Emergency services: 15-minute response time"
                          ]}
                          renderItem={item => <List.Item>{item}</List.Item>}
                        />
                      </Card>
                    </Col>
                  </Row>
                </Card>
              </Col>
            </Row>
          </TabPane>
        </Tabs>
      </div>
    </div>
  );
};

export default UrbanPlanningAnalysis;
