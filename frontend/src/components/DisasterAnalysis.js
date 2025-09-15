import React, { useState } from 'react';
import { 
  Card, 
  Row, 
  Col, 
  Form, 
  Input, 
  Button, 
  Select, 
  Typography, 
  Alert, 
  Spin,
  Table,
  Tag,
  Progress,
  Statistic,
  Divider,
  Space,
  Tabs
} from 'antd';
import { 
  WarningOutlined, 
  EnvironmentOutlined, 
  ThunderboltOutlined,
  BarChartOutlined,
  TeamOutlined
} from '@ant-design/icons';
import { useQuery, useMutation } from 'react-query';
import axios from 'axios';

const { Title, Text } = Typography;
const { Option } = Select;
const { TextArea } = Input;

const DisasterAnalysis = () => {
  const [riskForm] = Form.useForm();
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [riskAssessment, setRiskAssessment] = useState(null);

  // Fetch disaster events
  const { data: disasterEvents, isLoading: disasterLoading } = useQuery(
    'disasterEvents',
    () => axios.get('/api/disaster/events/uttarakhand').then(res => res.data),
    { refetchInterval: 60000 }
  );

  // Fetch disaster statistics
  const { data: disasterStats, isLoading: statsLoading } = useQuery(
    'disasterStats',
    () => axios.get('/api/disaster/disaster-statistics').then(res => res.data),
    { refetchInterval: 60000 }
  );

  // Fetch risk assessments
  const { data: riskAssessments, isLoading: riskLoading } = useQuery(
    'riskAssessments',
    () => axios.get('/api/disaster/risk-assessments?limit=20').then(res => res.data),
    { refetchInterval: 60000 }
  );

  // Risk assessment mutation
  const riskAssessmentMutation = useMutation(
    (data) => axios.post('/api/disaster/risk-assessment', data).then(res => res.data),
    {
      onSuccess: (data) => {
        setRiskAssessment(data);
        setSelectedLocation({
          latitude: data.location.latitude,
          longitude: data.location.longitude
        });
      }
    }
  );

  const handleRiskAssessment = (values) => {
    riskAssessmentMutation.mutate(values);
  };

  const getRiskColor = (risk) => {
    if (risk < 0.3) return '#52c41a';
    if (risk < 0.6) return '#faad14';
    if (risk < 0.8) return '#fa8c16';
    return '#f5222d';
  };

  const getRiskLevel = (risk) => {
    if (risk < 0.3) return 'Low';
    if (risk < 0.6) return 'Medium';
    if (risk < 0.8) return 'High';
    return 'Critical';
  };

  const disasterColumns = [
    {
      title: 'Event Type',
      dataIndex: 'event_type',
      key: 'event_type',
      render: (text) => (
        <Tag color={text === 'cloudburst' ? 'red' : text === 'flood' ? 'orange' : 'yellow'}>
          {text.toUpperCase()}
        </Tag>
      )
    },
    {
      title: 'Location',
      dataIndex: 'location',
      key: 'location',
    },
    {
      title: 'District',
      dataIndex: 'district',
      key: 'district',
    },
    {
      title: 'Severity',
      dataIndex: 'severity',
      key: 'severity',
      render: (text) => (
        <Tag color={text === 'critical' ? 'red' : text === 'high' ? 'orange' : text === 'medium' ? 'yellow' : 'green'}>
          {text.toUpperCase()}
        </Tag>
      )
    },
    {
      title: 'Casualties',
      dataIndex: 'casualties',
      key: 'casualties',
    },
    {
      title: 'Affected Population',
      dataIndex: 'affected_population',
      key: 'affected_population',
      render: (value) => value?.toLocaleString() || 'N/A'
    },
    {
      title: 'Economic Loss (₹)',
      dataIndex: 'economic_loss',
      key: 'economic_loss',
      render: (value) => value ? `₹${(value / 1000000000).toFixed(1)}B` : 'N/A'
    },
    {
      title: 'Date',
      dataIndex: 'event_date',
      key: 'event_date',
      render: (text) => new Date(text).toLocaleDateString()
    }
  ];

  const riskColumns = [
    {
      title: 'Location',
      dataIndex: 'location_name',
      key: 'location_name',
    },
    {
      title: 'Overall Risk',
      dataIndex: 'overall_risk',
      key: 'overall_risk',
      render: (value) => (
        <div>
          <Progress 
            percent={Math.round(value * 100)} 
            size="small" 
            strokeColor={getRiskColor(value)}
            showInfo={false}
          />
          <Text style={{ color: getRiskColor(value) }}>
            {getRiskLevel(value)} ({(value * 100).toFixed(1)}%)
          </Text>
        </div>
      )
    },
    {
      title: 'Flood Risk',
      dataIndex: 'flood_risk',
      key: 'flood_risk',
      render: (value) => `${(value * 100).toFixed(1)}%`
    },
    {
      title: 'Cloudburst Risk',
      dataIndex: 'cloudburst_risk',
      key: 'cloudburst_risk',
      render: (value) => `${(value * 100).toFixed(1)}%`
    },
    {
      title: 'Landslide Risk',
      dataIndex: 'landslide_risk',
      key: 'landslide_risk',
      render: (value) => `${(value * 100).toFixed(1)}%`
    },
    {
      title: 'Population Density',
      dataIndex: 'population_density',
      key: 'population_density',
      render: (value) => value?.toFixed(0) || 'N/A'
    },
    {
      title: 'Elevation (m)',
      dataIndex: 'elevation',
      key: 'elevation',
      render: (value) => value?.toFixed(0) || 'N/A'
    }
  ];

  if (disasterLoading || statsLoading || riskLoading) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        <Spin size="large" />
        <div style={{ marginTop: '16px' }}>Loading disaster analysis data...</div>
      </div>
    );
  }

  return (
    <div style={{ padding: '24px' }}>
      <Title level={2}>Disaster Risk Analysis</Title>
      
      {/* Uttarakhand Focus Alert */}
      <Alert
        message="Uttarakhand Disaster Analysis"
        description="This analysis focuses on recent flood and cloudburst events in Uttarakhand, India, providing comprehensive risk assessment and emergency planning tools."
        type="warning"
        showIcon
        style={{ marginBottom: '24px' }}
      />

      <Tabs defaultActiveKey="risk-assessment">
        <Tabs.TabPane tab="Risk Assessment" key="risk-assessment">
          <Row gutter={[24, 24]}>
            <Col xs={24} lg={12}>
              <Card title="Location Risk Assessment" extra={<WarningOutlined />}>
                <Form
                  form={riskForm}
                  layout="vertical"
                  onFinish={handleRiskAssessment}
                >
                  <Row gutter={16}>
                    <Col span={12}>
                      <Form.Item
                        name="latitude"
                        label="Latitude"
                        rules={[{ required: true, message: 'Please input latitude' }]}
                      >
                        <Input type="number" step="any" placeholder="e.g., 30.3165" />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item
                        name="longitude"
                        label="Longitude"
                        rules={[{ required: true, message: 'Please input longitude' }]}
                      >
                        <Input type="number" step="any" placeholder="e.g., 78.0322" />
                      </Form.Item>
                    </Col>
                  </Row>
                  
                  <Row gutter={16}>
                    <Col span={12}>
                      <Form.Item
                        name="elevation"
                        label="Elevation (meters)"
                        rules={[{ required: true, message: 'Please input elevation' }]}
                      >
                        <Input type="number" placeholder="e.g., 1000" />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item
                        name="slope"
                        label="Slope (degrees)"
                        rules={[{ required: true, message: 'Please input slope' }]}
                      >
                        <Input type="number" placeholder="e.g., 15" />
                      </Form.Item>
                    </Col>
                  </Row>
                  
                  <Row gutter={16}>
                    <Col span={12}>
                      <Form.Item
                        name="population_density"
                        label="Population Density"
                        rules={[{ required: true, message: 'Please input population density' }]}
                      >
                        <Input type="number" placeholder="e.g., 500" />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item
                        name="soil_type"
                        label="Soil Type"
                        initialValue="clay"
                      >
                        <Select>
                          <Option value="clay">Clay</Option>
                          <Option value="silt">Silt</Option>
                          <Option value="sand">Sand</Option>
                          <Option value="rock">Rock</Option>
                        </Select>
                      </Form.Item>
                    </Col>
                  </Row>
                  
                  <Form.Item>
                    <Button 
                      type="primary" 
                      htmlType="submit" 
                      loading={riskAssessmentMutation.isLoading}
                      icon={<ThunderboltOutlined />}
                    >
                      Assess Risk
                    </Button>
                  </Form.Item>
                </Form>
              </Card>
            </Col>
            
            <Col xs={24} lg={12}>
              <Card title="Risk Assessment Results" extra={<BarChartOutlined />}>
                {riskAssessment ? (
                  <div>
                    <Row gutter={[16, 16]}>
                      <Col span={12}>
                        <Statistic
                          title="Overall Risk"
                          value={riskAssessment.overall_risk * 100}
                          suffix="%"
                          valueStyle={{ color: getRiskColor(riskAssessment.overall_risk) }}
                        />
                      </Col>
                      <Col span={12}>
                        <Statistic
                          title="Risk Level"
                          value={getRiskLevel(riskAssessment.overall_risk)}
                          valueStyle={{ color: getRiskColor(riskAssessment.overall_risk) }}
                        />
                      </Col>
                    </Row>
                    
                    <Divider />
                    
                    <Title level={5}>Individual Risk Factors</Title>
                    <Space direction="vertical" style={{ width: '100%' }}>
                      <div>
                        <Text strong>Flood Risk: </Text>
                        <Progress 
                          percent={Math.round(riskAssessment.flood_risk.flood_risk * 100)} 
                          size="small" 
                          strokeColor={getRiskColor(riskAssessment.flood_risk.flood_risk)}
                        />
                      </div>
                      <div>
                        <Text strong>Cloudburst Risk: </Text>
                        <Progress 
                          percent={Math.round(riskAssessment.cloudburst_risk.cloudburst_risk * 100)} 
                          size="small" 
                          strokeColor={getRiskColor(riskAssessment.cloudburst_risk.cloudburst_risk)}
                        />
                      </div>
                      <div>
                        <Text strong>Landslide Risk: </Text>
                        <Progress 
                          percent={Math.round(riskAssessment.landslide_risk.landslide_risk * 100)} 
                          size="small" 
                          strokeColor={getRiskColor(riskAssessment.landslide_risk.landslide_risk)}
                        />
                      </div>
                    </Space>
                    
                    <Divider />
                    
                    <Title level={5}>Recommendations</Title>
                    <ul>
                      {riskAssessment.recommendations.map((rec, index) => (
                        <li key={index} style={{ marginBottom: '4px' }}>
                          <Text>{rec}</Text>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : (
                  <div style={{ textAlign: 'center', color: '#666' }}>
                    <ThunderboltOutlined style={{ fontSize: '48px', marginBottom: '16px' }} />
                    <div>Enter location details to assess risk</div>
                  </div>
                )}
              </Card>
            </Col>
          </Row>
        </Tabs.TabPane>
        
        <Tabs.TabPane tab="Disaster Events" key="disaster-events">
          <Card title="Uttarakhand Disaster Events" extra={<WarningOutlined />}>
            <Table
              columns={disasterColumns}
              dataSource={disasterEvents?.events || []}
              rowKey="id"
              pagination={{ pageSize: 10 }}
              scroll={{ x: 800 }}
            />
          </Card>
        </Tabs.TabPane>
        
        <Tabs.TabPane tab="Risk Assessments" key="risk-assessments">
          <Card title="Stored Risk Assessments" extra={<BarChartOutlined />}>
            <Table
              columns={riskColumns}
              dataSource={riskAssessments?.assessments || []}
              rowKey="id"
              pagination={{ pageSize: 10 }}
              scroll={{ x: 800 }}
            />
          </Card>
        </Tabs.TabPane>
        
        <Tabs.TabPane tab="Statistics" key="statistics">
          {disasterStats && (
            <Row gutter={[16, 16]}>
              <Col xs={24} sm={12} md={6}>
                <Card>
                  <Statistic
                    title="Total Casualties"
                    value={disasterStats.total_casualties}
                    prefix={<TeamOutlined />}
                    valueStyle={{ color: '#f5222d' }}
                  />
                </Card>
              </Col>
              <Col xs={24} sm={12} md={6}>
                <Card>
                  <Statistic
                    title="Affected Population"
                    value={disasterStats.total_affected_population}
                    prefix={<TeamOutlined />}
                    valueStyle={{ color: '#fa8c16' }}
                  />
                </Card>
              </Col>
              <Col xs={24} sm={12} md={6}>
                <Card>
                  <Statistic
                    title="Economic Loss"
                    value={disasterStats.total_economic_loss}
                    formatter={(value) => `₹${(value / 1000000000).toFixed(1)}B`}
                    valueStyle={{ color: '#faad14' }}
                  />
                </Card>
              </Col>
              <Col xs={24} sm={12} md={6}>
                <Card>
                  <Statistic
                    title="Total Events"
                    value={disasterStats.total_events}
                    prefix={<WarningOutlined />}
                    valueStyle={{ color: '#722ed1' }}
                  />
                </Card>
              </Col>
              
              <Col xs={24} lg={12}>
                <Card title="Event Type Distribution">
                  <div style={{ marginBottom: '16px' }}>
                    {Object.entries(disasterStats.event_type_distribution).map(([type, count]) => (
                      <div key={type} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                        <Text>{type.charAt(0).toUpperCase() + type.slice(1)}</Text>
                        <Text strong>{count}</Text>
                      </div>
                    ))}
                  </div>
                </Card>
              </Col>
              
              <Col xs={24} lg={12}>
                <Card title="Severity Distribution">
                  <div style={{ marginBottom: '16px' }}>
                    {Object.entries(disasterStats.severity_distribution).map(([severity, count]) => (
                      <div key={severity} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                        <Tag color={severity === 'critical' ? 'red' : severity === 'high' ? 'orange' : severity === 'medium' ? 'yellow' : 'green'}>
                          {severity.toUpperCase()}
                        </Tag>
                        <Text strong>{count}</Text>
                      </div>
                    ))}
                  </div>
                </Card>
              </Col>
            </Row>
          )}
        </Tabs.TabPane>
      </Tabs>
    </div>
  );
};

export default DisasterAnalysis;
