import React, { useState, useEffect } from 'react';
import { 
  Row, 
  Col, 
  Card, 
  Statistic, 
  Table, 
  Alert, 
  Spin, 
  Typography, 
  Select, 
  Button,
  Space,
  Tag,
  Progress,
  Timeline,
  List
} from 'antd';
import { 
  EnvironmentOutlined, 
  WarningOutlined, 
  BarChartOutlined,
  ThunderboltOutlined,
  TeamOutlined,
  DollarOutlined,
  CalendarOutlined,
  InfoCircleOutlined,
  ArrowRightOutlined
} from '@ant-design/icons';
import { useQuery } from 'react-query';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const { Title, Text } = Typography;
const { Option } = Select;

const UniversalDashboard = () => {
  const navigate = useNavigate();
  const [selectedState, setSelectedState] = useState(null);
  const [states, setStates] = useState([]);

  // Fetch available states
  const { data: statesData, isLoading: statesLoading } = useQuery(
    'states',
    () => axios.get('/api/states/list').then(res => res.data),
    { 
      onSuccess: (data) => {
        setStates(data.states || []);
        // Auto-select first state if none selected
        if (!selectedState && data.states?.length > 0) {
          setSelectedState(data.states[0]);
        }
      }
    }
  );

  // Fetch state-specific analytics
  const { data: analytics, isLoading: analyticsLoading } = useQuery(
    ['analytics', selectedState?.code],
    () => axios.get(`/api/states/${selectedState.code}/analytics`).then(res => res.data),
    { enabled: !!selectedState?.code }
  );

  // Fetch state-specific disasters
  const { data: disasters, isLoading: disastersLoading } = useQuery(
    ['disasters', selectedState?.code],
    () => axios.get(`/api/states/${selectedState.code}/disasters?limit=10`).then(res => res.data),
    { enabled: !!selectedState?.code }
  );

  // Fetch predictions
  const { data: predictions, isLoading: predictionsLoading } = useQuery(
    ['predictions', selectedState?.code],
    () => axios.get(`/api/states/${selectedState.code}/predictions`).then(res => res.data),
    { enabled: !!selectedState?.code }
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
      title: 'Date',
      dataIndex: 'event_date',
      key: 'event_date',
      render: (text) => new Date(text).toLocaleDateString()
    }
  ];

  if (statesLoading) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        <Spin size="large" />
        <div style={{ marginTop: '16px' }}>Loading dashboard...</div>
      </div>
    );
  }

  return (
    <div style={{ padding: '24px' }}>
      <div style={{ marginBottom: '24px' }}>
        <Title level={2}>🗺️ Universal Disaster Analysis Dashboard</Title>
        <Text type="secondary">
          Comprehensive disaster analysis and risk assessment for any Indian state
        </Text>
      </div>

      {/* State Selector */}
      <Card style={{ marginBottom: '24px' }}>
        <Row gutter={[16, 16]} align="middle">
          <Col xs={24} sm={8}>
            <Text strong>Select State for Analysis:</Text>
          </Col>
          <Col xs={24} sm={16}>
            <Select
              style={{ width: '100%', maxWidth: '400px' }}
              placeholder="Choose a state to analyze"
              value={selectedState?.code}
              onChange={(value) => {
                const state = states.find(s => s.code === value);
                setSelectedState(state);
              }}
              size="large"
              showSearch
              filterOption={(input, option) =>
                option.children.toLowerCase().indexOf(input.toLowerCase()) >= 0
              }
            >
              {states.map(state => (
                <Option key={state.code} value={state.code}>
                  <Space>
                    <EnvironmentOutlined />
                    {state.name} ({state.code})
                  </Space>
                </Option>
              ))}
            </Select>
          </Col>
        </Row>
      </Card>

      {!selectedState ? (
        <Card style={{ textAlign: 'center', padding: '40px' }}>
          <EnvironmentOutlined style={{ fontSize: '48px', color: '#d9d9d9', marginBottom: '16px' }} />
          <Title level={3} type="secondary">Select a state to begin analysis</Title>
          <Text type="secondary">
            Choose from 28+ Indian states and union territories to explore their disaster history, 
            analyze patterns, and generate insights for better disaster preparedness.
          </Text>
        </Card>
      ) : (
        <>
          {/* State Overview Alert */}
          <Alert
            message={`${selectedState.name} Disaster Analysis`}
            description={`Comprehensive analysis of disaster events, risk assessment, and predictive modeling for ${selectedState.name}.`}
            type="info"
            showIcon
            style={{ marginBottom: '24px' }}
            action={
              <Space>
                <Button 
                  type="primary" 
                  onClick={() => navigate('/states')}
                  icon={<ArrowRightOutlined />}
                >
                  View Detailed Analysis
                </Button>
              </Space>
            }
          />

          {analyticsLoading || disastersLoading ? (
            <div style={{ textAlign: 'center', padding: '50px' }}>
              <Spin size="large" />
              <div style={{ marginTop: '16px' }}>Loading {selectedState.name} data...</div>
            </div>
          ) : (
            <>
              {/* Statistics Cards */}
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
                <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
                  <Col xs={24} lg={12}>
                    <Card title="⚠️ Risk Assessment">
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
                    </Card>
                  </Col>
                  <Col xs={24} lg={12}>
                    <Card title="🔮 Predictions">
                      {predictionsLoading ? (
                        <Spin />
                      ) : predictions?.predictions?.length > 0 ? (
                        <Space direction="vertical" style={{ width: '100%' }}>
                          {predictions.predictions.slice(0, 3).map((prediction, index) => (
                            <div key={index} style={{ 
                              padding: '8px', 
                              background: '#f5f5f5', 
                              borderRadius: '6px',
                              border: '1px solid #d9d9d9'
                            }}>
                              <Space>
                                <span style={{ fontSize: '16px' }}>{getDisasterTypeIcon(prediction.event_type)}</span>
                                <Text strong>{prediction.event_type.replace('_', ' ').toUpperCase()}</Text>
                                <Tag color={prediction.confidence === 'High' ? 'green' : 
                                           prediction.confidence === 'Medium' ? 'orange' : 'red'}>
                                  {prediction.probability}%
                                </Tag>
                              </Space>
                              <div style={{ fontSize: '12px', color: '#666', marginTop: '4px' }}>
                                Predicted: {prediction.next_predicted_year} • {prediction.most_likely_season}
                              </div>
                            </div>
                          ))}
                        </Space>
                      ) : (
                        <Text type="secondary">No prediction data available</Text>
                      )}
                    </Card>
                  </Col>
                </Row>
              )}

              {/* Most Affected Districts */}
              {analytics?.analytics?.geography?.most_affected_districts && (
                <Card title="🏘️ Affected Districts" style={{ marginBottom: '24px' }}>
                  <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
                    <List
                      dataSource={analytics.analytics.geography.most_affected_districts}
                      renderItem={(district, index) => (
                        <List.Item>
                          <List.Item.Meta
                            avatar={
                              <div style={{
                                width: '24px',
                                height: '24px',
                                borderRadius: '50%',
                                background: index < 3 ? '#f5222d' : index < 6 ? '#fa8c16' : '#52c41a',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: 'white',
                                fontWeight: 'bold',
                                fontSize: '10px'
                              }}>
                                {index + 1}
                              </div>
                            }
                            title={district.district}
                            description={
                              <Space wrap>
                                <Tag color="blue" size="small">{district.disaster_count} disasters</Tag>
                                <Tag color="red" size="small">{Math.round(district.total_casualties)} casualties</Tag>
                                <Tag color="orange" size="small">{formatCurrency(district.total_economic_loss)}</Tag>
                              </Space>
                            }
                          />
                        </List.Item>
                      )}
                    />
                  </div>
                </Card>
              )}

              {/* Disaster Types Distribution */}
              {analytics?.analytics?.distribution?.disaster_types && (
                <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
                  <Col xs={24}>
                    <Card title="🌪️ Disaster Types Distribution">
                      <Space direction="vertical" style={{ width: '100%' }} size="small">
                        {Object.entries(analytics.analytics.distribution.disaster_types).map(([type, count]) => (
                          <div key={type} style={{ 
                            padding: '12px', 
                            border: '1px solid #f0f0f0', 
                            borderRadius: '6px',
                            backgroundColor: '#fafafa',
                            marginBottom: '8px'
                          }}>
                            <div style={{ 
                              display: 'flex', 
                              justifyContent: 'space-between', 
                              alignItems: 'center',
                              marginBottom: '8px'
                            }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <span style={{ fontSize: '20px' }}>{getDisasterTypeIcon(type)}</span>
                                <Text strong style={{ fontSize: '16px' }}>
                                  {type.replace('_', ' ').toUpperCase()}
                                </Text>
                              </div>
                              <Tag 
                                color={getDisasterTypeColor(type)} 
                                style={{ 
                                  fontSize: '12px', 
                                  padding: '4px 12px',
                                  borderRadius: '12px',
                                  fontWeight: 'bold',
                                  minWidth: '80px',
                                  textAlign: 'center'
                                }}
                              >
                                {count} events
                              </Tag>
                            </div>
                            <Progress 
                              percent={(count / analytics.analytics.overview.total_disasters) * 100} 
                              strokeColor={getDisasterTypeColor(type)}
                              showInfo={false}
                              style={{ marginTop: '4px' }}
                            />
                          </div>
                        ))}
                      </Space>
                    </Card>
                  </Col>
                </Row>
              )}

              {/* Recent Disasters Table */}
              <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
                <Col xs={24}>
                  <Card 
                    title={`Recent Disasters in ${selectedState.name}`}
                    extra={
                      <Button 
                        type="link" 
                        onClick={() => navigate('/states')}
                        icon={<ArrowRightOutlined />}
                      >
                        View All
                      </Button>
                    }
                  >
                    <Table
                      columns={disasterColumns}
                      dataSource={disasters?.disasters || []}
                      rowKey="id"
                      pagination={false}
                      size="small"
                      scroll={{ x: 600 }}
                    />
                  </Card>
                </Col>
              </Row>

              {/* Quick Actions */}
              <Card title="🚀 Quick Actions">
                <Row gutter={[16, 16]}>
                  <Col xs={24} sm={8}>
                    <Card 
                      hoverable 
                      onClick={() => navigate('/states')}
                      style={{ textAlign: 'center' }}
                    >
                      <EnvironmentOutlined style={{ fontSize: '32px', color: '#1890ff' }} />
                      <div style={{ marginTop: '8px', fontWeight: 'bold' }}>Interactive Map</div>
                      <div style={{ color: '#666' }}>Geospatial visualization and analysis</div>
                    </Card>
                  </Col>
                  <Col xs={24} sm={8}>
                    <Card 
                      hoverable 
                      onClick={() => navigate('/states')}
                      style={{ textAlign: 'center' }}
                    >
                      <BarChartOutlined style={{ fontSize: '32px', color: '#f5222d' }} />
                      <div style={{ marginTop: '8px', fontWeight: 'bold' }}>Detailed Analytics</div>
                      <div style={{ color: '#666' }}>Comprehensive risk assessment</div>
                    </Card>
                  </Col>
          <Col xs={24} sm={8}>
            <Card 
              hoverable 
              onClick={() => navigate('/analytics')}
              style={{ textAlign: 'center' }}
            >
              <BarChartOutlined style={{ fontSize: '32px', color: '#52c41a' }} />
              <div style={{ marginTop: '8px', fontWeight: 'bold' }}>Analytics</div>
              <div style={{ color: '#666' }}>Detailed analytics and insights</div>
            </Card>
          </Col>
                </Row>
              </Card>
            </>
          )}
        </>
      )}
    </div>
  );
};

export default UniversalDashboard;
