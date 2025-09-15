import React from 'react';
import { 
  Row, 
  Col, 
  Card, 
  Statistic, 
  Table, 
  Alert, 
  Spin, 
  Typography, 
  Tag,
  Progress,
  Space,
  Button
} from 'antd';
import { 
  EnvironmentOutlined, 
  WarningOutlined, 
  BarChartOutlined,
  ThunderboltOutlined,
  TeamOutlined,
  DollarOutlined,
  CalendarOutlined,
  InfoCircleOutlined
} from '@ant-design/icons';
import { useStateContext } from '../contexts/StateContext';
import { useNavigate } from 'react-router-dom';

const { Title, Text } = Typography;

const StateAwareDashboard = () => {
  const navigate = useNavigate();
  const { 
    selectedState, 
    stateData, 
    analytics, 
    disasters, 
    predictions,
    isLoading 
  } = useStateContext();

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

  if (isLoading) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        <Spin size="large" />
        <div style={{ marginTop: '16px' }}>Loading dashboard data...</div>
      </div>
    );
  }

  if (!selectedState) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        <EnvironmentOutlined style={{ fontSize: '48px', color: '#d9d9d9', marginBottom: '16px' }} />
        <Title level={3} type="secondary">No state selected</Title>
        <Text type="secondary">Please select a state from the dropdown in the header</Text>
      </div>
    );
  }

  const recentDisasters = disasters?.disasters?.slice(0, 5) || [];

  return (
    <div style={{ padding: '24px' }}>
      <Title level={2}>🗺️ {selectedState.name} - Disaster Analysis Dashboard</Title>
      <Text type="secondary">
        Comprehensive disaster analysis and risk assessment for {selectedState.name}
      </Text>
      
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
              onClick={() => navigate('/analytics')}
              icon={<BarChartOutlined />}
            >
              Detailed Analytics
            </Button>
          </Space>
        }
      />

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
              {predictions?.predictions?.length > 0 ? (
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

      {/* Disaster Types Distribution */}
      {analytics?.analytics?.distribution?.disaster_types && (
        <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
          <Col xs={24}>
            <Card title="🌪️ Disaster Types Distribution">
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
                onClick={() => navigate('/disaster')}
                icon={<WarningOutlined />}
              >
                View All Disasters
              </Button>
            }
          >
            <Table
              columns={disasterColumns}
              dataSource={recentDisasters}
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
          <Col xs={24} sm={12}>
            <Card 
              hoverable 
              onClick={() => navigate('/disaster')}
              style={{ textAlign: 'center' }}
            >
              <WarningOutlined style={{ fontSize: '32px', color: '#f5222d' }} />
              <div style={{ marginTop: '8px', fontWeight: 'bold' }}>Disaster Analysis</div>
              <div style={{ color: '#666' }}>Comprehensive risk assessment</div>
            </Card>
          </Col>
          <Col xs={24} sm={12}>
            <Card 
              hoverable 
              onClick={() => navigate('/timeline')}
              style={{ textAlign: 'center' }}
            >
              <CalendarOutlined style={{ fontSize: '32px', color: '#52c41a' }} />
              <div style={{ marginTop: '8px', fontWeight: 'bold' }}>Disaster Timeline</div>
              <div style={{ color: '#666' }}>Chronological event analysis</div>
            </Card>
          </Col>
        </Row>
      </Card>
    </div>
  );
};

export default StateAwareDashboard;
