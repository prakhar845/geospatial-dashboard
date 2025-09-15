import React, { useState, useEffect } from 'react';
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
  Tabs,
  Timeline,
  List
} from 'antd';
import { 
  WarningOutlined, 
  EnvironmentOutlined, 
  ThunderboltOutlined,
  BarChartOutlined,
  TeamOutlined,
  DollarOutlined,
  CalendarOutlined,
  InfoCircleOutlined
} from '@ant-design/icons';
import { useQuery, useMutation } from 'react-query';
import axios from 'axios';

const { Title, Text } = Typography;
const { Option } = Select;
const { TextArea } = Input;

const UniversalDisasterAnalysis = () => {
  const [riskForm] = Form.useForm();
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [riskAssessment, setRiskAssessment] = useState(null);
  const [selectedState, setSelectedState] = useState(null);
  const [states, setStates] = useState([]);

  // Fetch available states
  const { data: statesData, isLoading: statesLoading } = useQuery(
    'states',
    () => axios.get('/api/states/list').then(res => res.data),
    { 
      onSuccess: (data) => {
        setStates(data.states || []);
        if (!selectedState && data.states?.length > 0) {
          setSelectedState(data.states[0]);
        }
      }
    }
  );

  // Fetch state-specific disaster events
  const { data: disasterEvents, isLoading: disasterLoading } = useQuery(
    ['disasterEvents', selectedState?.code],
    () => axios.get(`/api/states/${selectedState.code}/disasters?limit=50`).then(res => res.data),
    { enabled: !!selectedState?.code }
  );

  // Fetch state-specific analytics
  const { data: analytics, isLoading: analyticsLoading } = useQuery(
    ['analytics', selectedState?.code],
    () => axios.get(`/api/states/${selectedState.code}/analytics`).then(res => res.data),
    { enabled: !!selectedState?.code }
  );

  // Fetch predictions
  const { data: predictions, isLoading: predictionsLoading } = useQuery(
    ['predictions', selectedState?.code],
    () => axios.get(`/api/states/${selectedState.code}/predictions`).then(res => res.data),
    { enabled: !!selectedState?.code }
  );

  // Risk assessment mutation
  const riskAssessmentMutation = useMutation(
    (data) => axios.post('/api/disaster/risk-assessment', data).then(res => res.data),
    {
      onSuccess: (data) => {
        setRiskAssessment(data);
      }
    }
  );

  const getDisasterTypeColor = (type) => {
    const colors = {
      'flood': '#1890ff',
      'cyclone': '#fa8c16',
      'earthquake': '#f5222d',
      'landslide': '#faad14',
      'cloudburst': '#722ed1',
      'glacial_outburst': '#13c2c2',
      'drought': '#eb2f96'
    };
    return colors[type] || '#52c41a';
  };

  const getDisasterTypeIcon = (type) => {
    const icons = {
      'flood': '🌊',
      'cyclone': '🌀',
      'earthquake': '🌍',
      'landslide': '⛰️',
      'cloudburst': '⛈️',
      'glacial_outburst': '🧊',
      'drought': '☀️'
    };
    return icons[type] || '⚠️';
  };

  const formatCurrency = (amount) => {
    if (amount >= 1000000000) {
      return `₹${(amount / 1000000000).toFixed(1)}B`;
    } else if (amount >= 10000000) {
      return `₹${(amount / 10000000).toFixed(1)}Cr`;
    } else if (amount >= 100000) {
      return `₹${(amount / 100000).toFixed(1)}L`;
    }
    return `₹${amount.toLocaleString()}`;
  };

  const handleRiskAssessment = (values) => {
    const data = {
      ...values,
      state_code: selectedState?.code,
      state_name: selectedState?.name
    };
    riskAssessmentMutation.mutate(data);
  };

  const disasterColumns = [
    {
      title: 'Event Type',
      dataIndex: 'event_type',
      key: 'event_type',
      render: (text) => (
        <Space>
          <span style={{ fontSize: '16px' }}>{getDisasterTypeIcon(text)}</span>
          <Tag color={getDisasterTypeColor(text)}>
            {text.replace('_', ' ').toUpperCase()}
          </Tag>
        </Space>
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
      render: (text) => {
        const colors = {
          'low': 'green',
          'medium': 'orange',
          'high': 'red',
          'extreme': 'red'
        };
        return <Tag color={colors[text]}>{text.toUpperCase()}</Tag>;
      }
    },
    {
      title: 'Casualties',
      dataIndex: 'casualties',
      key: 'casualties',
      render: (value) => value.toLocaleString()
    },
    {
      title: 'Economic Loss',
      dataIndex: 'economic_loss',
      key: 'economic_loss',
      render: (value) => formatCurrency(value)
    },
    {
      title: 'Date',
      dataIndex: 'event_date',
      key: 'event_date',
      render: (text) => new Date(text).toLocaleDateString()
    }
  ];

  const tabItems = [
    {
      key: 'overview',
      label: 'Overview',
      children: (
        <div>
          {!selectedState ? (
            <Card style={{ textAlign: 'center', padding: '40px' }}>
              <EnvironmentOutlined style={{ fontSize: '48px', color: '#d9d9d9', marginBottom: '16px' }} />
              <Title level={3} type="secondary">Select a state to begin disaster analysis</Title>
            </Card>
          ) : analyticsLoading ? (
            <div style={{ textAlign: 'center', padding: '50px' }}>
              <Spin size="large" />
              <div style={{ marginTop: '16px' }}>Loading {selectedState.name} data...</div>
            </div>
          ) : (
            <div>
              {/* State Overview */}
              <Alert
                message={`${selectedState.name} Disaster Analysis`}
                description={`Comprehensive disaster analysis and risk assessment for ${selectedState.name}`}
                type="info"
                showIcon
                style={{ marginBottom: '24px' }}
              />

              {/* Key Statistics */}
              <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
                <Col xs={24} sm={12} md={6}>
                  <Card>
                    <Statistic
                      title="Total Disasters"
                      value={analytics?.analytics?.overview?.total_disasters || 0}
                      prefix={<WarningOutlined />}
                      valueStyle={{ color: '#f5222d' }}
                    />
                  </Card>
                </Col>
                <Col xs={24} sm={12} md={6}>
                  <Card>
                    <Statistic
                      title="Total Casualties"
                      value={analytics?.analytics?.overview?.total_casualties || 0}
                      prefix={<TeamOutlined />}
                      valueStyle={{ color: '#f5222d' }}
                    />
                  </Card>
                </Col>
                <Col xs={24} sm={12} md={6}>
                  <Card>
                    <Statistic
                      title="Economic Loss"
                      value={formatCurrency(analytics?.analytics?.overview?.total_economic_loss || 0)}
                      prefix={<DollarOutlined />}
                      valueStyle={{ color: '#fa8c16' }}
                    />
                  </Card>
                </Col>
                <Col xs={24} sm={12} md={6}>
                  <Card>
                    <Statistic
                      title="Risk Level"
                      value={analytics?.analytics?.risk_assessment?.risk_level || 'Unknown'}
                      valueStyle={{ 
                        color: analytics?.analytics?.risk_assessment?.risk_level === 'High' ? '#f5222d' : 
                               analytics?.analytics?.risk_assessment?.risk_level === 'Medium' ? '#fa8c16' : '#52c41a',
                        fontSize: '20px'
                      }}
                    />
                  </Card>
                </Col>
              </Row>

              {/* Risk Assessment */}
              {analytics?.analytics?.risk_assessment && (
                <Card title="⚠️ Risk Assessment" style={{ marginBottom: '24px' }}>
                  <Row gutter={[16, 16]}>
                    <Col xs={24} lg={12}>
                      <Space direction="vertical" style={{ width: '100%' }}>
                        <div>
                          <Text strong>Overall Risk Score: </Text>
                          <Text style={{ 
                            fontSize: '24px', 
                            color: analytics.analytics.risk_assessment.risk_score > 70 ? '#f5222d' : 
                                   analytics.analytics.risk_assessment.risk_score > 40 ? '#fa8c16' : '#52c41a',
                            fontWeight: 'bold'
                          }}>
                            {analytics.analytics.risk_assessment.risk_score}%
                          </Text>
                        </div>
                        <Progress 
                          percent={analytics.analytics.risk_assessment.risk_score} 
                          status={analytics.analytics.risk_assessment.risk_score > 70 ? 'exception' : 
                                 analytics.analytics.risk_assessment.risk_score > 40 ? 'active' : 'success'}
                          strokeColor={{
                            '0%': '#52c41a',
                            '50%': '#fa8c16',
                            '100%': '#f5222d',
                          }}
                        />
                      </Space>
                    </Col>
                    <Col xs={24} lg={12}>
                      <div>
                        <Text strong>Risk Factors:</Text>
                        <Space direction="vertical" style={{ width: '100%', marginTop: '8px' }}>
                          {Object.entries(analytics.analytics.risk_assessment.risk_factors).map(([factor, value]) => (
                            <div key={factor} style={{ display: 'flex', justifyContent: 'space-between' }}>
                              <Text>{factor.replace('_', ' ').toUpperCase()}</Text>
                              <Tag color={value ? 'red' : 'green'}>
                                {value ? 'Yes' : 'No'}
                              </Tag>
                            </div>
                          ))}
                        </Space>
                      </div>
                    </Col>
                  </Row>
                </Card>
              )}

              {/* Disaster Types Distribution */}
              {analytics?.analytics?.distribution?.disaster_types && (
                <Card title="🌪️ Disaster Types Distribution" style={{ marginBottom: '24px' }}>
                  <Row gutter={[16, 16]}>
                    {Object.entries(analytics.analytics.distribution.disaster_types).map(([type, count]) => (
                      <Col key={type} xs={12} sm={8} md={6} lg={4}>
                        <Card size="small" style={{ textAlign: 'center' }}>
                          <div style={{ fontSize: '24px', marginBottom: '8px' }}>
                            {getDisasterTypeIcon(type)}
                          </div>
                          <Text strong>{type.replace('_', ' ').toUpperCase()}</Text>
                          <div style={{ fontSize: '18px', color: getDisasterTypeColor(type), fontWeight: 'bold' }}>
                            {count}
                          </div>
                          <Progress 
                            percent={(count / analytics.analytics.overview.total_disasters) * 100} 
                            strokeColor={getDisasterTypeColor(type)}
                            showInfo={false}
                            size="small"
                          />
                        </Card>
                      </Col>
                    ))}
                  </Row>
                </Card>
              )}
            </div>
          )}
        </div>
      )
    },
    {
      key: 'disasters',
      label: 'Disaster Events',
      children: (
        <div>
          {!selectedState ? (
            <Card style={{ textAlign: 'center', padding: '40px' }}>
              <EnvironmentOutlined style={{ fontSize: '48px', color: '#d9d9d9', marginBottom: '16px' }} />
              <Title level={3} type="secondary">Select a state to view disaster events</Title>
            </Card>
          ) : disasterLoading ? (
            <div style={{ textAlign: 'center', padding: '50px' }}>
              <Spin size="large" />
              <div style={{ marginTop: '16px' }}>Loading disaster events...</div>
            </div>
          ) : (
            <Card 
              title={`Disaster Events in ${selectedState.name}`}
              extra={
                <Text type="secondary">
                  {disasterEvents?.total_count || 0} total events
                </Text>
              }
            >
              <Table
                columns={disasterColumns}
                dataSource={disasterEvents?.disasters || []}
                rowKey="id"
                pagination={{
                  pageSize: 10,
                  showSizeChanger: true,
                  showQuickJumper: true,
                  showTotal: (total, range) => 
                    `${range[0]}-${range[1]} of ${total} events`
                }}
                scroll={{ x: 800 }}
              />
            </Card>
          )}
        </div>
      )
    },
    {
      key: 'predictions',
      label: 'Predictions',
      children: (
        <div>
          {!selectedState ? (
            <Card style={{ textAlign: 'center', padding: '40px' }}>
              <EnvironmentOutlined style={{ fontSize: '48px', color: '#d9d9d9', marginBottom: '16px' }} />
              <Title level={3} type="secondary">Select a state to view predictions</Title>
            </Card>
          ) : predictionsLoading ? (
            <div style={{ textAlign: 'center', padding: '50px' }}>
              <Spin size="large" />
              <div style={{ marginTop: '16px' }}>Loading predictions...</div>
            </div>
          ) : predictions?.predictions?.length > 0 ? (
            <div>
              <Card title={`Disaster Predictions for ${selectedState.name}`}>
                <Row gutter={[16, 16]}>
                  {predictions.predictions.map((prediction, index) => (
                    <Col key={index} xs={24} sm={12} lg={8}>
                      <Card size="small" style={{ marginBottom: '16px' }}>
                        <Space direction="vertical" style={{ width: '100%' }}>
                          <div style={{ textAlign: 'center' }}>
                            <div style={{ fontSize: '24px', marginBottom: '8px' }}>
                              {getDisasterTypeIcon(prediction.event_type)}
                            </div>
                            <Text strong style={{ fontSize: '16px' }}>
                              {prediction.event_type.replace('_', ' ').toUpperCase()}
                            </Text>
                          </div>
                          <div style={{ textAlign: 'center' }}>
                            <Text type="secondary">Probability</Text>
                            <div style={{ fontSize: '24px', fontWeight: 'bold', color: getDisasterTypeColor(prediction.event_type) }}>
                              {prediction.probability}%
                            </div>
                          </div>
                          <Progress 
                            percent={prediction.probability} 
                            strokeColor={getDisasterTypeColor(prediction.event_type)}
                            showInfo={false}
                          />
                          <div style={{ textAlign: 'center' }}>
                            <Text type="secondary">Predicted Year: {prediction.next_predicted_year}</Text>
                            <br />
                            <Text type="secondary">Season: {prediction.most_likely_season}</Text>
                            <br />
                            <Tag color={prediction.confidence === 'High' ? 'green' : 
                                       prediction.confidence === 'Medium' ? 'orange' : 'red'}>
                              {prediction.confidence} Confidence
                            </Tag>
                          </div>
                        </Space>
                      </Card>
                    </Col>
                  ))}
                </Row>
              </Card>
            </div>
          ) : (
            <Card style={{ textAlign: 'center', padding: '40px' }}>
              <InfoCircleOutlined style={{ fontSize: '48px', color: '#d9d9d9', marginBottom: '16px' }} />
              <Title level={3} type="secondary">No prediction data available</Title>
              <Text type="secondary">Insufficient historical data for predictions</Text>
            </Card>
          )}
        </div>
      )
    },
    {
      key: 'assessment',
      label: 'Risk Assessment',
      children: (
        <div>
          <Card title="🔍 Custom Risk Assessment">
            <Form
              form={riskForm}
              layout="vertical"
              onFinish={handleRiskAssessment}
            >
              <Row gutter={[16, 16]}>
                <Col xs={24} sm={12}>
                  <Form.Item
                    label="State"
                    name="state"
                    rules={[{ required: true, message: 'Please select a state' }]}
                  >
                    <Select
                      placeholder="Select state"
                      value={selectedState?.code}
                      onChange={(value) => {
                        const state = states.find(s => s.code === value);
                        setSelectedState(state);
                      }}
                    >
                      {states.map(state => (
                        <Option key={state.code} value={state.code}>
                          {state.name}
                        </Option>
                      ))}
                    </Select>
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12}>
                  <Form.Item
                    label="Location Name"
                    name="location_name"
                    rules={[{ required: true, message: 'Please enter location name' }]}
                  >
                    <Input placeholder="Enter location name" />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={8}>
                  <Form.Item
                    label="Latitude"
                    name="latitude"
                    rules={[{ required: true, message: 'Please enter latitude' }]}
                  >
                    <Input type="number" placeholder="Enter latitude" />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={8}>
                  <Form.Item
                    label="Longitude"
                    name="longitude"
                    rules={[{ required: true, message: 'Please enter longitude' }]}
                  >
                    <Input type="number" placeholder="Enter longitude" />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={8}>
                  <Form.Item
                    label="Population Density"
                    name="population_density"
                    rules={[{ required: true, message: 'Please enter population density' }]}
                  >
                    <Input type="number" placeholder="People per km²" />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={8}>
                  <Form.Item
                    label="Elevation (meters)"
                    name="elevation"
                    rules={[{ required: true, message: 'Please enter elevation' }]}
                  >
                    <Input type="number" placeholder="Elevation in meters" />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={8}>
                  <Form.Item
                    label="Distance from Water Body (km)"
                    name="water_distance"
                    rules={[{ required: true, message: 'Please enter distance from water body' }]}
                  >
                    <Input type="number" placeholder="Distance in km" />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={8}>
                  <Form.Item
                    label="Historical Disaster Count"
                    name="historical_disasters"
                    rules={[{ required: true, message: 'Please enter historical disaster count' }]}
                  >
                    <Input type="number" placeholder="Number of past disasters" />
                  </Form.Item>
                </Col>
                <Col xs={24}>
                  <Form.Item
                    label="Additional Notes"
                    name="notes"
                  >
                    <TextArea rows={3} placeholder="Any additional information..." />
                  </Form.Item>
                </Col>
                <Col xs={24}>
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
                </Col>
              </Row>
            </Form>

            {riskAssessment && (
              <Card title="📊 Risk Assessment Results" style={{ marginTop: '24px' }}>
                <Row gutter={[16, 16]}>
                  <Col xs={24} lg={12}>
                    <Statistic
                      title="Overall Risk Score"
                      value={riskAssessment.overall_risk * 100}
                      suffix="%"
                      valueStyle={{ 
                        color: riskAssessment.overall_risk > 0.7 ? '#f5222d' : 
                               riskAssessment.overall_risk > 0.4 ? '#fa8c16' : '#52c41a'
                      }}
                    />
                    <Progress 
                      percent={riskAssessment.overall_risk * 100} 
                      status={riskAssessment.overall_risk > 0.7 ? 'exception' : 
                             riskAssessment.overall_risk > 0.4 ? 'active' : 'success'}
                    />
                  </Col>
                  <Col xs={24} lg={12}>
                    <Space direction="vertical" style={{ width: '100%' }}>
                      <div>
                        <Text strong>Flood Risk: </Text>
                        <Text>{(riskAssessment.flood_risk * 100).toFixed(1)}%</Text>
                      </div>
                      <div>
                        <Text strong>Landslide Risk: </Text>
                        <Text>{(riskAssessment.landslide_risk * 100).toFixed(1)}%</Text>
                      </div>
                      <div>
                        <Text strong>Earthquake Risk: </Text>
                        <Text>{(riskAssessment.earthquake_risk * 100).toFixed(1)}%</Text>
                      </div>
                      <div>
                        <Text strong>Population Density: </Text>
                        <Text>{riskAssessment.population_density.toFixed(0)} people/km²</Text>
                      </div>
                    </Space>
                  </Col>
                </Row>
              </Card>
            )}
          </Card>
        </div>
      )
    }
  ];

  if (statesLoading) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        <Spin size="large" />
        <div style={{ marginTop: '16px' }}>Loading states...</div>
      </div>
    );
  }

  return (
    <div style={{ padding: '24px' }}>
      <Title level={2}>🌪️ Universal Disaster Analysis</Title>
      <Text type="secondary">
        Comprehensive disaster analysis, risk assessment, and predictive modeling for any Indian state
      </Text>
      
      <Tabs 
        defaultActiveKey="overview" 
        items={tabItems}
        style={{ marginTop: '24px' }}
      />
    </div>
  );
};

export default UniversalDisasterAnalysis;
