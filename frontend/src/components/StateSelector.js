import React, { useState, useEffect } from 'react';
import { 
  Select, 
  Card, 
  Typography, 
  Row, 
  Col, 
  Statistic, 
  Tag, 
  Button,
  Space,
  Divider,
  Tooltip
} from 'antd';
import { 
  EnvironmentOutlined, 
  WarningOutlined, 
  CalendarOutlined,
  TeamOutlined,
  DollarOutlined,
  InfoCircleOutlined
} from '@ant-design/icons';

const { Title, Text } = Typography;
const { Option } = Select;

const StateSelector = ({ onStateChange, selectedState, stateData }) => {
  const [states, setStates] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Load states data
    const loadStates = async () => {
      try {
        const response = await fetch('/api/states/list');
        const data = await response.json();
        setStates(data.states || []);
        setLoading(false);
      } catch (error) {
        console.error('Error loading states:', error);
        setLoading(false);
      }
    };

    loadStates();
  }, []);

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

  const getSeverityColor = (severity) => {
    const colors = {
      'low': '#52c41a',
      'medium': '#faad14',
      'high': '#fa8c16',
      'extreme': '#f5222d'
    };
    return colors[severity] || '#52c41a';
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

  const getDisasterStats = (disasters) => {
    if (!disasters || disasters.length === 0) return null;

    const totalCasualties = disasters.reduce((sum, d) => sum + (d.casualties || 0), 0);
    const totalEconomicLoss = disasters.reduce((sum, d) => sum + (d.economic_loss || 0), 0);
    const disasterTypes = [...new Set(disasters.map(d => d.event_type))];
    const severityCounts = disasters.reduce((acc, d) => {
      acc[d.severity] = (acc[d.severity] || 0) + 1;
      return acc;
    }, {});

    return {
      totalCasualties,
      totalEconomicLoss,
      disasterTypes,
      severityCounts,
      totalDisasters: disasters.length
    };
  };

  const stats = selectedState ? getDisasterStats(selectedState.disasters) : null;

  return (
    <div style={{ padding: '20px', background: '#f5f5f5', minHeight: '100vh' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <Title level={2} style={{ textAlign: 'center', marginBottom: '30px' }}>
          🗺️ Indian States Disaster Analysis Platform
        </Title>
        
        <Card style={{ marginBottom: '20px' }}>
          <Title level={4}>📍 Select State for Analysis</Title>
          <Select
            style={{ width: '100%', maxWidth: '400px' }}
            placeholder="Choose a state to analyze disaster history"
            value={selectedState?.code}
            onChange={onStateChange}
            loading={loading}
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
        </Card>

        {selectedState && stats && (
          <>
            {/* State Overview */}
            <Card style={{ marginBottom: '20px' }}>
              <Row gutter={[16, 16]}>
                <Col xs={24} sm={12} md={6}>
                  <Statistic
                    title="State"
                    value={selectedState.name}
                    prefix={<EnvironmentOutlined />}
                    valueStyle={{ color: '#1890ff' }}
                  />
                </Col>
                <Col xs={24} sm={12} md={6}>
                  <Statistic
                    title="Capital"
                    value={selectedState.capital}
                    valueStyle={{ color: '#52c41a' }}
                  />
                </Col>
                <Col xs={24} sm={12} md={6}>
                  <Statistic
                    title="Total Disasters"
                    value={stats.totalDisasters}
                    prefix={<WarningOutlined />}
                    valueStyle={{ color: '#fa8c16' }}
                  />
                </Col>
                <Col xs={24} sm={12} md={6}>
                  <Statistic
                    title="Total Casualties"
                    value={stats.totalCasualties}
                    prefix={<TeamOutlined />}
                    valueStyle={{ color: '#f5222d' }}
                  />
                </Col>
              </Row>
            </Card>

            {/* Disaster Types */}
            <Card style={{ marginBottom: '20px' }}>
              <Title level={5}>🌪️ Disaster Types in {selectedState.name}</Title>
              <Space wrap>
                {stats.disasterTypes.map(type => (
                  <Tag 
                    key={type} 
                    color={getDisasterTypeColor(type)}
                    style={{ fontSize: '12px', padding: '4px 8px' }}
                  >
                    {type.replace('_', ' ').toUpperCase()}
                  </Tag>
                ))}
              </Space>
            </Card>

            {/* Severity Distribution */}
            <Card style={{ marginBottom: '20px' }}>
              <Title level={5}>⚠️ Disaster Severity Distribution</Title>
              <Row gutter={[16, 16]}>
                {Object.entries(stats.severityCounts).map(([severity, count]) => (
                  <Col key={severity} xs={12} sm={6}>
                    <Statistic
                      title={severity.toUpperCase()}
                      value={count}
                      valueStyle={{ 
                        color: getSeverityColor(severity),
                        fontSize: '24px'
                      }}
                    />
                  </Col>
                ))}
              </Row>
            </Card>

            {/* Economic Impact */}
            <Card style={{ marginBottom: '20px' }}>
              <Title level={5}>💰 Economic Impact</Title>
              <Row gutter={[16, 16]}>
                <Col xs={24} sm={12}>
                  <Statistic
                    title="Total Economic Loss"
                    value={formatCurrency(stats.totalEconomicLoss)}
                    prefix={<DollarOutlined />}
                    valueStyle={{ color: '#f5222d', fontSize: '28px' }}
                  />
                </Col>
                <Col xs={24} sm={12}>
                  <Statistic
                    title="Average Loss per Disaster"
                    value={formatCurrency(stats.totalEconomicLoss / stats.totalDisasters)}
                    valueStyle={{ color: '#fa8c16', fontSize: '20px' }}
                  />
                </Col>
              </Row>
            </Card>

            {/* Recent Disasters */}
            <Card>
              <Title level={5}>📅 Recent Disasters (Last 5)</Title>
              <Space direction="vertical" style={{ width: '100%' }}>
                {selectedState.disasters
                  .sort((a, b) => new Date(b.event_date) - new Date(a.event_date))
                  .slice(0, 5)
                  .map(disaster => (
                    <Card 
                      key={disaster.id} 
                      size="small" 
                      style={{ 
                        borderLeft: `4px solid ${getDisasterTypeColor(disaster.event_type)}`,
                        marginBottom: '8px'
                      }}
                    >
                      <Row justify="space-between" align="middle">
                        <Col xs={24} sm={16}>
                          <Space direction="vertical" size="small">
                            <Space>
                              <Tag color={getDisasterTypeColor(disaster.event_type)}>
                                {disaster.event_type.replace('_', ' ').toUpperCase()}
                              </Tag>
                              <Tag color={getSeverityColor(disaster.severity)}>
                                {disaster.severity.toUpperCase()}
                              </Tag>
                            </Space>
                            <Text strong>{disaster.location}, {disaster.district}</Text>
                            <Text type="secondary">
                              <CalendarOutlined /> {new Date(disaster.event_date).toLocaleDateString()}
                            </Text>
                            <Text>{disaster.description}</Text>
                          </Space>
                        </Col>
                        <Col xs={24} sm={8} style={{ textAlign: 'right' }}>
                          <Space direction="vertical" size="small">
                            <Statistic
                              title="Casualties"
                              value={disaster.casualties}
                              valueStyle={{ color: '#f5222d', fontSize: '18px' }}
                            />
                            <Text type="secondary">
                              Loss: {formatCurrency(disaster.economic_loss)}
                            </Text>
                          </Space>
                        </Col>
                      </Row>
                    </Card>
                  ))}
              </Space>
            </Card>
          </>
        )}

        {!selectedState && (
          <Card style={{ textAlign: 'center', padding: '40px' }}>
            <EnvironmentOutlined style={{ fontSize: '48px', color: '#d9d9d9', marginBottom: '16px' }} />
            <Title level={4} type="secondary">
              Select a state to begin disaster analysis
            </Title>
            <Text type="secondary">
              Choose from 28+ Indian states and union territories to explore their disaster history, 
              analyze patterns, and generate insights for better disaster preparedness.
            </Text>
          </Card>
        )}
      </div>
    </div>
  );
};

export default StateSelector;
