import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Statistic, Table, Alert, Spin, Typography } from 'antd';
import { 
  EnvironmentOutlined, 
  WarningOutlined, 
  BarChartOutlined,
  ThunderboltOutlined,
  TeamOutlined
} from '@ant-design/icons';
import { useQuery } from 'react-query';
import axios from 'axios';

const { Title, Text } = Typography;

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalDatasets: 0,
    disasterEvents: 0,
    riskAssessments: 0,
    mlModels: 0
  });

  // Fetch dashboard statistics
  const { data: datasets, isLoading: datasetsLoading } = useQuery(
    'datasets',
    () => axios.get('/api/geospatial/datasets').then(res => res.data),
    { refetchInterval: 30000 }
  );

  const { data: disasterEvents, isLoading: disasterLoading } = useQuery(
    'disasterEvents',
    () => axios.get('/api/disaster/events/uttarakhand').then(res => res.data),
    { refetchInterval: 60000 }
  );

  const { data: riskAssessments, isLoading: riskLoading } = useQuery(
    'riskAssessments',
    () => axios.get('/api/disaster/risk-assessments?limit=10').then(res => res.data),
    { refetchInterval: 60000 }
  );

  const { data: mlModels, isLoading: mlLoading } = useQuery(
    'mlModels',
    () => axios.get('/api/ml/models').then(res => res.data),
    { refetchInterval: 300000 }
  );

  const { data: disasterStats, isLoading: statsLoading } = useQuery(
    'disasterStats',
    () => axios.get('/api/disaster/disaster-statistics').then(res => res.data),
    { refetchInterval: 60000 }
  );

  useEffect(() => {
    if (datasets) setStats(prev => ({ ...prev, totalDatasets: datasets.datasets?.length || 0 }));
    if (disasterEvents) setStats(prev => ({ ...prev, disasterEvents: disasterEvents.events?.length || 0 }));
    if (riskAssessments) setStats(prev => ({ ...prev, riskAssessments: riskAssessments.total || 0 }));
    if (mlModels) setStats(prev => ({ ...prev, mlModels: mlModels.models?.length || 0 }));
  }, [datasets, disasterEvents, riskAssessments, mlModels]);

  const recentDisasters = disasterEvents?.events?.slice(0, 5) || [];
  const recentRiskAssessments = riskAssessments?.assessments?.slice(0, 5) || [];

  const disasterColumns = [
    {
      title: 'Event Type',
      dataIndex: 'event_type',
      key: 'event_type',
      render: (text) => (
        <span style={{ 
          color: text === 'cloudburst' ? '#f5222d' : 
                text === 'flood' ? '#fa8c16' : 
                text === 'landslide' ? '#faad14' : '#52c41a'
        }}>
          {text.toUpperCase()}
        </span>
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
        <span className={`risk-${text}`}>
          {text.toUpperCase()}
        </span>
      )
    },
    {
      title: 'Casualties',
      dataIndex: 'casualties',
      key: 'casualties',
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
        <span className={`risk-${value < 0.3 ? 'low' : value < 0.6 ? 'medium' : value < 0.8 ? 'high' : 'critical'}`}>
          {(value * 100).toFixed(1)}%
        </span>
      )
    },
    {
      title: 'Flood Risk',
      dataIndex: 'flood_risk',
      key: 'flood_risk',
      render: (value) => `${(value * 100).toFixed(1)}%`
    },
    {
      title: 'Population Density',
      dataIndex: 'population_density',
      key: 'population_density',
      render: (value) => value.toFixed(0)
    },
    {
      title: 'Elevation',
      dataIndex: 'elevation',
      key: 'elevation',
      render: (value) => `${value.toFixed(0)}m`
    }
  ];

  if (datasetsLoading || disasterLoading || riskLoading || mlLoading || statsLoading) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        <Spin size="large" />
        <div style={{ marginTop: '16px' }}>Loading dashboard data...</div>
      </div>
    );
  }

  return (
    <div style={{ padding: '24px' }}>
      <Title level={2}>Dashboard Overview</Title>
      
      {/* Uttarakhand Disaster Alert */}
      <Alert
        message="Uttarakhand Disaster Analysis"
        description="This dashboard includes analysis of recent flood and cloudburst events in Uttarakhand, India, focusing on disaster resilience and urban planning."
        type="warning"
        showIcon
        style={{ marginBottom: '24px' }}
      />

      {/* Statistics Cards */}
      <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="Total Datasets"
              value={stats.totalDatasets}
              prefix={<EnvironmentOutlined />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="Disaster Events"
              value={stats.disasterEvents}
              prefix={<WarningOutlined />}
              valueStyle={{ color: '#f5222d' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="Risk Assessments"
              value={stats.riskAssessments}
              prefix={<ThunderboltOutlined />}
              valueStyle={{ color: '#fa8c16' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="ML Models"
              value={stats.mlModels}
              prefix={<BarChartOutlined />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
      </Row>

      {/* Disaster Statistics */}
      {disasterStats && (
        <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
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
                  title="Economic Loss (₹)"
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
        </Row>
      )}

      {/* Recent Data Tables */}
      <Row gutter={[16, 16]}>
        <Col xs={24} lg={12}>
          <Card title="Recent Disaster Events" extra={<Text type="secondary">Uttarakhand</Text>}>
            <Table
              columns={disasterColumns}
              dataSource={recentDisasters}
              rowKey="id"
              pagination={false}
              size="small"
              scroll={{ x: 400 }}
            />
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="Recent Risk Assessments" extra={<Text type="secondary">Latest 5</Text>}>
            <Table
              columns={riskColumns}
              dataSource={recentRiskAssessments}
              rowKey="id"
              pagination={false}
              size="small"
              scroll={{ x: 400 }}
            />
          </Card>
        </Col>
      </Row>

      {/* Quick Actions */}
      <Card title="Quick Actions" style={{ marginTop: '24px' }}>
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={8}>
            <Card 
              hoverable 
              onClick={() => window.location.href = '/map'}
              style={{ textAlign: 'center' }}
            >
              <EnvironmentOutlined style={{ fontSize: '32px', color: '#1890ff' }} />
              <div style={{ marginTop: '8px', fontWeight: 'bold' }}>View Map</div>
              <div style={{ color: '#666' }}>Interactive geospatial visualization</div>
            </Card>
          </Col>
          <Col xs={24} sm={8}>
            <Card 
              hoverable 
              onClick={() => window.location.href = '/disaster'}
              style={{ textAlign: 'center' }}
            >
              <WarningOutlined style={{ fontSize: '32px', color: '#f5222d' }} />
              <div style={{ marginTop: '8px', fontWeight: 'bold' }}>Disaster Analysis</div>
              <div style={{ color: '#666' }}>Risk assessment and emergency planning</div>
            </Card>
          </Col>
          <Col xs={24} sm={8}>
            <Card 
              hoverable 
              onClick={() => window.location.href = '/analytics'}
              style={{ textAlign: 'center' }}
            >
              <BarChartOutlined style={{ fontSize: '32px', color: '#52c41a' }} />
              <div style={{ marginTop: '8px', fontWeight: 'bold' }}>Analytics</div>
              <div style={{ color: '#666' }}>Detailed analytics and insights</div>
            </Card>
          </Col>
        </Row>
      </Card>
    </div>
  );
};

export default Dashboard;
