import React from 'react';
import { 
  Card, 
  Row, 
  Col, 
  Statistic, 
  Table, 
  Alert, 
  Spin, 
  Typography, 
  Tag,
  Progress,
  Space,
  Timeline,
  List
} from 'antd';
import { 
  WarningOutlined, 
  TeamOutlined, 
  DollarOutlined,
  CalendarOutlined,
  ThunderboltOutlined,
  FireOutlined,
  CloudOutlined,
  BugOutlined,
  EnvironmentOutlined,
  BarChartOutlined,
  LineChartOutlined,
  PieChartOutlined
} from '@ant-design/icons';
import { useStateContext } from '../contexts/StateContext';

const { Title, Text } = Typography;

const StateAwareAnalytics = () => {
  const { 
    selectedState, 
    stateData, 
    analytics, 
    disasters, 
    predictions,
    isLoading 
  } = useStateContext();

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

  if (isLoading) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        <Spin size="large" />
        <div style={{ marginTop: '16px' }}>Loading analytics...</div>
      </div>
    );
  }

  if (!selectedState || !analytics) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        <BarChartOutlined style={{ fontSize: '48px', color: '#d9d9d9' }} />
        <Title level={3} type="secondary">No state selected</Title>
        <Text type="secondary">Please select a state from the dropdown in the header</Text>
      </div>
    );
  }

  const { analytics: data } = analytics;

  return (
    <div style={{ padding: '20px', background: '#f5f5f5', minHeight: '100vh' }}>
      <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
        <Title level={2} style={{ textAlign: 'center', marginBottom: '30px' }}>
          📊 {selectedState.name} - Disaster Analytics Dashboard
        </Title>

        {/* Overview Cards */}
        <Row gutter={[16, 16]} style={{ marginBottom: '30px' }}>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic
                title="Total Disasters"
                value={data.overview.total_disasters}
                prefix={<WarningOutlined />}
                valueStyle={{ color: '#1890ff' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic
                title="Total Casualties"
                value={data.overview.total_casualties}
                prefix={<TeamOutlined />}
                valueStyle={{ color: '#f5222d' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic
                title="Economic Loss"
                value={formatCurrency(data.overview.total_economic_loss)}
                prefix={<DollarOutlined />}
                valueStyle={{ color: '#fa8c16' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Card>
              <Statistic
                title="Risk Level"
                value={data.risk_assessment.risk_level}
                valueStyle={{ 
                  color: data.risk_assessment.risk_level === 'High' ? '#f5222d' : 
                         data.risk_assessment.risk_level === 'Medium' ? '#fa8c16' : '#52c41a',
                  fontSize: '24px'
                }}
              />
            </Card>
          </Col>
        </Row>

        {/* Disaster Types Distribution */}
        <Row gutter={[16, 16]} style={{ marginBottom: '30px' }}>
          <Col xs={24} lg={12}>
            <Card title="🌪️ Disaster Types Distribution" extra={<PieChartOutlined />}>
              <Space direction="vertical" style={{ width: '100%' }} size="small">
                {Object.entries(data.distribution.disaster_types).map(([type, count]) => (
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
                      percent={(count / data.overview.total_disasters) * 100} 
                      strokeColor={getDisasterTypeColor(type)}
                      showInfo={false}
                      style={{ marginTop: '4px' }}
                    />
                  </div>
                ))}
              </Space>
            </Card>
          </Col>

          <Col xs={24} lg={12}>
            <Card title="⚠️ Severity Distribution" extra={<BarChartOutlined />}>
              <Space direction="vertical" style={{ width: '100%' }}>
                {Object.entries(data.distribution.severity).map(([severity, count]) => {
                  const severityColors = {
                    'low': '#52c41a',
                    'medium': '#faad14',
                    'high': '#fa8c16',
                    'extreme': '#f5222d'
                  };
                  return (
                    <div key={severity} style={{ marginBottom: '12px' }}>
                      <Row justify="space-between" align="middle">
                        <Col>
                          <Text strong style={{ textTransform: 'uppercase' }}>{severity}</Text>
                        </Col>
                        <Col>
                          <Tag color={severityColors[severity]} style={{ fontSize: '14px', padding: '4px 8px' }}>
                            {count} events
                          </Tag>
                        </Col>
                      </Row>
                      <Progress 
                        percent={(count / data.overview.total_disasters) * 100} 
                        strokeColor={severityColors[severity]}
                        showInfo={false}
                        style={{ marginTop: '4px' }}
                      />
                    </div>
                  );
                })}
              </Space>
            </Card>
          </Col>
        </Row>

        {/* Year-wise Trends */}
        <Row gutter={[16, 16]} style={{ marginBottom: '30px' }}>
          <Col xs={24}>
            <Card title="📈 Year-wise Disaster Trends" extra={<LineChartOutlined />}>
              <Row gutter={[16, 16]}>
                {Object.entries(data.distribution.by_year)
                  .sort(([a], [b]) => parseInt(a) - parseInt(b))
                  .map(([year, count]) => (
                    <Col key={year} xs={12} sm={8} md={6} lg={4}>
                      <Card size="small" style={{ textAlign: 'center' }}>
                        <Statistic
                          title={year}
                          value={count}
                          valueStyle={{ 
                            color: count > 3 ? '#f5222d' : count > 1 ? '#fa8c16' : '#52c41a',
                            fontSize: '20px'
                          }}
                        />
                      </Card>
                    </Col>
                  ))}
              </Row>
            </Card>
          </Col>
        </Row>

        {/* Most Affected Districts */}
        <Row gutter={[16, 16]} style={{ marginBottom: '30px' }}>
          <Col xs={24} lg={12}>
            <Card 
              title="🏘️ All Affected Districts" 
              extra={
                <Space>
                  <EnvironmentOutlined />
                  <Text type="secondary">{data.geography.most_affected_districts.length} districts</Text>
                </Space>
              }
            >
              <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
                <List
                  dataSource={data.geography.most_affected_districts}
                  renderItem={(district, index) => (
                    <List.Item>
                      <List.Item.Meta
                        avatar={
                          <div style={{
                            width: '32px',
                            height: '32px',
                            borderRadius: '50%',
                            background: index < 3 ? '#f5222d' : index < 6 ? '#fa8c16' : index < 10 ? '#faad14' : '#52c41a',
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
                        title={district.district}
                        description={
                          <Space wrap>
                            <Tag color="blue">{district.disaster_count} disasters</Tag>
                            <Tag color="red">{Math.round(district.total_casualties)} casualties</Tag>
                            <Tag color="orange">{formatCurrency(district.total_economic_loss)}</Tag>
                          </Space>
                        }
                      />
                    </List.Item>
                  )}
                />
              </div>
            </Card>
          </Col>

          <Col xs={24} lg={12}>
            <Card title="🔮 Disaster Predictions" extra={<ThunderboltOutlined />}>
              {predictions?.predictions ? (
                <Space direction="vertical" style={{ width: '100%' }}>
                  {predictions.predictions.map((prediction, index) => (
                    <Card key={index} size="small" style={{ marginBottom: '8px' }}>
                      <Row justify="space-between" align="middle">
                        <Col>
                          <Space>
                            <span style={{ fontSize: '18px' }}>{getDisasterTypeIcon(prediction.event_type)}</span>
                            <Text strong>{prediction.event_type.replace('_', ' ').toUpperCase()}</Text>
                          </Space>
                        </Col>
                        <Col>
                          <Tag color={prediction.confidence === 'High' ? 'green' : 
                                       prediction.confidence === 'Medium' ? 'orange' : 'red'}>
                            {prediction.confidence}
                          </Tag>
                        </Col>
                      </Row>
                      <div style={{ marginTop: '8px' }}>
                        <Text type="secondary">Probability: {prediction.probability}%</Text>
                        <br />
                        <Text type="secondary">Predicted Year: {prediction.next_predicted_year}</Text>
                        <br />
                        <Text type="secondary">Season: {prediction.most_likely_season}</Text>
                      </div>
                      <Progress 
                        percent={prediction.probability} 
                        strokeColor={prediction.confidence === 'High' ? '#52c41a' : 
                                   prediction.confidence === 'Medium' ? '#fa8c16' : '#f5222d'}
                        showInfo={false}
                        style={{ marginTop: '8px' }}
                      />
                    </Card>
                  ))}
                </Space>
              ) : (
                <Text type="secondary">No prediction data available</Text>
              )}
            </Card>
          </Col>
        </Row>

        {/* Risk Assessment & Recommendations */}
        <Row gutter={[16, 16]} style={{ marginBottom: '30px' }}>
          <Col xs={24} lg={12}>
            <Card title="⚠️ Risk Assessment">
              <Space direction="vertical" style={{ width: '100%' }}>
                <div>
                  <Text strong>Overall Risk Score: </Text>
                  <Text style={{ 
                    fontSize: '24px', 
                    color: data.risk_assessment.risk_score > 70 ? '#f5222d' : 
                           data.risk_assessment.risk_score > 40 ? '#fa8c16' : '#52c41a',
                    fontWeight: 'bold'
                  }}>
                    {data.risk_assessment.risk_score}%
                  </Text>
                </div>
                <Progress 
                  percent={data.risk_assessment.risk_score} 
                  status={data.risk_assessment.risk_score > 70 ? 'exception' : 
                         data.risk_assessment.risk_score > 40 ? 'active' : 'success'}
                  strokeColor={{
                    '0%': '#52c41a',
                    '50%': '#fa8c16',
                    '100%': '#f5222d',
                  }}
                />
                <div style={{ marginTop: '16px' }}>
                  <Text strong>Risk Factors:</Text>
                  <Space direction="vertical" style={{ width: '100%', marginTop: '8px' }}>
                    {Object.entries(data.risk_assessment.risk_factors).map(([factor, value]) => (
                      <div key={factor} style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <Text>{factor.replace('_', ' ').toUpperCase()}</Text>
                        <Tag color={value ? 'red' : 'green'}>
                          {value ? 'Yes' : 'No'}
                        </Tag>
                      </div>
                    ))}
                  </Space>
                </div>
              </Space>
            </Card>
          </Col>

          <Col xs={24} lg={12}>
            <Card title="💡 Recommendations">
              <List
                dataSource={data.risk_assessment.recommendations}
                renderItem={(recommendation, index) => (
                  <List.Item>
                    <List.Item.Meta
                      avatar={
                        <div style={{
                          width: '24px',
                          height: '24px',
                          borderRadius: '50%',
                          background: '#1890ff',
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
                      description={recommendation}
                    />
                  </List.Item>
                )}
              />
            </Card>
          </Col>
        </Row>

        {/* Recent Disasters Timeline */}
        <Row gutter={[16, 16]}>
          <Col xs={24}>
            <Card title="📅 Recent Disasters Timeline" extra={<CalendarOutlined />}>
              <Timeline>
                {data.trends.recent_disasters_5_years > 0 ? (
                  <Timeline.Item color="red">
                    <Text strong>Recent Activity Detected</Text>
                    <br />
                    <Text type="secondary">
                      {data.trends.recent_disasters_5_years} disasters in the last 5 years
                    </Text>
                  </Timeline.Item>
                ) : (
                  <Timeline.Item color="green">
                    <Text strong>No Recent Disasters</Text>
                    <br />
                    <Text type="secondary">No major disasters in the last 5 years</Text>
                  </Timeline.Item>
                )}
                <Timeline.Item color="blue">
                  <Text strong>Most Common Type</Text>
                  <br />
                  <Text type="secondary">
                    {data.trends.most_common_type_recent ? 
                      `${data.trends.most_common_type_recent.replace('_', ' ').toUpperCase()}` : 
                      'No data available'
                    }
                  </Text>
                </Timeline.Item>
                <Timeline.Item color="orange">
                  <Text strong>Trending Severity</Text>
                  <br />
                  <Text type="secondary">
                    {data.trends.trending_severity ? 
                      `${data.trends.trending_severity.toUpperCase()}` : 
                      'No data available'
                    }
                  </Text>
                </Timeline.Item>
              </Timeline>
            </Card>
          </Col>
        </Row>
      </div>
    </div>
  );
};

export default StateAwareAnalytics;
