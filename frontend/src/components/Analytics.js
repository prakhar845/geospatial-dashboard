import React, { useState } from 'react';
import { 
  Card, 
  Row, 
  Col, 
  Typography, 
  Select, 
  Button, 
  Table,
  Tag,
  Progress,
  Statistic,
  Alert,
  Spin,
  Tabs,
  Space,
  Divider
} from 'antd';
import { 
  BarChartOutlined, 
  LineChartOutlined,
  PieChartOutlined,
  ThunderboltOutlined,
  EnvironmentOutlined
} from '@ant-design/icons';
import { useQuery, useMutation } from 'react-query';
import axios from 'axios';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell
} from 'recharts';

const { Title, Text } = Typography;
const { Option } = Select;

const Analytics = () => {
  const [selectedModel, setSelectedModel] = useState(null);
  const [predictionResult, setPredictionResult] = useState(null);

  // Fetch ML models
  const { data: mlModels, isLoading: modelsLoading } = useQuery(
    'mlModels',
    () => axios.get('/api/ml/models').then(res => res.data),
    { refetchInterval: 300000 }
  );

  // Fetch urban planning recommendations
  const { data: recommendations, isLoading: recommendationsLoading } = useQuery(
    'recommendations',
    () => axios.get('/api/ml/recommendations/urban-planning?limit=20').then(res => res.data),
    { refetchInterval: 60000 }
  );

  // Fetch disaster statistics
  const { data: disasterStats, isLoading: statsLoading } = useQuery(
    'disasterStats',
    () => axios.get('/api/disaster/disaster-statistics').then(res => res.data),
    { refetchInterval: 60000 }
  );

  // Train model mutation
  const trainModelMutation = useMutation(
    (data) => axios.post(`/api/ml/train/${data.model_type}`, data).then(res => res.data),
    {
      onSuccess: (data) => {
        console.log('Model trained successfully:', data);
      }
    }
  );

  const handleTrainModel = (modelType) => {
    trainModelMutation.mutate({ model_type: modelType, num_samples: 1000 });
  };

  const handlePredict = (modelType, features) => {
    // This would typically call the prediction API
    console.log('Predicting with:', modelType, features);
  };

  // Sample data for charts
  const disasterTypeData = disasterStats ? 
    Object.entries(disasterStats.event_type_distribution).map(([type, count]) => ({
      name: type.charAt(0).toUpperCase() + type.slice(1),
      value: count,
      color: type === 'cloudburst' ? '#f5222d' : type === 'flood' ? '#fa8c16' : '#faad14'
    })) : [];

  const severityData = disasterStats ?
    Object.entries(disasterStats.severity_distribution).map(([severity, count]) => ({
      name: severity.charAt(0).toUpperCase() + severity.slice(1),
      value: count,
      color: severity === 'critical' ? '#f5222d' : severity === 'high' ? '#fa8c16' : severity === 'medium' ? '#faad14' : '#52c41a'
    })) : [];

  const districtImpactData = disasterStats?.district_impact ? 
    Object.entries(disasterStats.district_impact).map(([district, data]) => ({
      name: district,
      casualties: data.casualties,
      affected: data.affected_population,
      economic_loss: data.economic_loss / 1000000000 // Convert to billions
    })) : [];

  const recommendationColumns = [
    {
      title: 'Type',
      dataIndex: 'recommendation_type',
      key: 'recommendation_type',
      render: (text) => (
        <Tag color={text === 'hospital' ? 'red' : text === 'school' ? 'blue' : 'green'}>
          {text.toUpperCase()}
        </Tag>
      )
    },
    {
      title: 'Location',
      dataIndex: 'location_name',
      key: 'location_name',
    },
    {
      title: 'Priority Score',
      dataIndex: 'priority_score',
      key: 'priority_score',
      render: (value) => (
        <div>
          <Progress 
            percent={Math.round(value * 100)} 
            size="small" 
            strokeColor={value > 0.7 ? '#f5222d' : value > 0.5 ? '#fa8c16' : '#52c41a'}
          />
          <Text style={{ fontSize: '12px' }}>{(value * 100).toFixed(1)}%</Text>
        </div>
      )
    },
    {
      title: 'Population Served',
      dataIndex: 'population_served',
      key: 'population_served',
      render: (value) => value?.toLocaleString() || 'N/A'
    },
    {
      title: 'Accessibility Score',
      dataIndex: 'accessibility_score',
      key: 'accessibility_score',
      render: (value) => `${(value * 100).toFixed(1)}%`
    },
    {
      title: 'Cost Estimate (₹)',
      dataIndex: 'cost_estimate',
      key: 'cost_estimate',
      render: (value) => value ? `₹${(value / 1000000).toFixed(1)}M` : 'N/A'
    }
  ];

  if (modelsLoading || recommendationsLoading || statsLoading) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        <Spin size="large" />
        <div style={{ marginTop: '16px' }}>Loading analytics data...</div>
      </div>
    );
  }

  return (
    <div style={{ padding: '24px' }}>
      <Title level={2}>Analytics & Insights</Title>
      
      <Alert
        message="Analytics Dashboard"
        description="Comprehensive analytics for disaster risk assessment, urban planning recommendations, and machine learning model performance."
        type="info"
        showIcon
        style={{ marginBottom: '24px' }}
      />

      <Tabs defaultActiveKey="overview">
        <Tabs.TabPane tab="Overview" key="overview">
          <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
            <Col xs={24} sm={12} md={6}>
              <Card>
                <Statistic
                  title="Total Events"
                  value={disasterStats?.total_events || 0}
                  prefix={<ThunderboltOutlined />}
                  valueStyle={{ color: '#f5222d' }}
                />
              </Card>
            </Col>
            <Col xs={24} sm={12} md={6}>
              <Card>
                <Statistic
                  title="Total Casualties"
                  value={disasterStats?.total_casualties || 0}
                  prefix={<ThunderboltOutlined />}
                  valueStyle={{ color: '#fa8c16' }}
                />
              </Card>
            </Col>
            <Col xs={24} sm={12} md={6}>
              <Card>
                <Statistic
                  title="Affected Population"
                  value={disasterStats?.total_affected_population || 0}
                  prefix={<EnvironmentOutlined />}
                  valueStyle={{ color: '#faad14' }}
                />
              </Card>
            </Col>
            <Col xs={24} sm={12} md={6}>
              <Card>
                <Statistic
                  title="Economic Loss"
                  value={disasterStats?.total_economic_loss || 0}
                  formatter={(value) => `₹${(value / 1000000000).toFixed(1)}B`}
                  valueStyle={{ color: '#722ed1' }}
                />
              </Card>
            </Col>
          </Row>

          <Row gutter={[16, 16]}>
            <Col xs={24} lg={12}>
              <Card title="Disaster Type Distribution" extra={<PieChartOutlined />}>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={disasterTypeData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {disasterTypeData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </Card>
            </Col>
            
            <Col xs={24} lg={12}>
              <Card title="Severity Distribution" extra={<BarChartOutlined />}>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={severityData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="value" fill="#8884d8" />
                  </BarChart>
                </ResponsiveContainer>
              </Card>
            </Col>
          </Row>

          <Row gutter={[16, 16]} style={{ marginTop: '16px' }}>
            <Col xs={24}>
              <Card title="District Impact Analysis" extra={<LineChartOutlined />}>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={districtImpactData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis yAxisId="left" />
                    <YAxis yAxisId="right" orientation="right" />
                    <Tooltip />
                    <Legend />
                    <Bar yAxisId="left" dataKey="casualties" fill="#f5222d" name="Casualties" />
                    <Bar yAxisId="left" dataKey="affected" fill="#fa8c16" name="Affected Population" />
                    <Bar yAxisId="right" dataKey="economic_loss" fill="#faad14" name="Economic Loss (₹B)" />
                  </BarChart>
                </ResponsiveContainer>
              </Card>
            </Col>
          </Row>
        </Tabs.TabPane>

        <Tabs.TabPane tab="ML Models" key="ml-models">
          <Row gutter={[16, 16]}>
            <Col xs={24} lg={12}>
              <Card title="Available Models" extra={<BarChartOutlined />}>
                <Space direction="vertical" style={{ width: '100%' }}>
                  {mlModels?.models?.map(model => (
                    <Card key={model.id} size="small">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <Text strong>{model.name}</Text>
                          <br />
                          <Text type="secondary">{model.model_type}</Text>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <Text>Accuracy: {(model.accuracy * 100).toFixed(1)}%</Text>
                          <br />
                          <Text type="secondary">
                            Trained: {new Date(model.training_date).toLocaleDateString()}
                          </Text>
                        </div>
                      </div>
                    </Card>
                  ))}
                </Space>
              </Card>
            </Col>
            
            <Col xs={24} lg={12}>
              <Card title="Model Training" extra={<ThunderboltOutlined />}>
                <Space direction="vertical" style={{ width: '100%' }}>
                  <div>
                    <Text strong>Flood Prediction Model</Text>
                    <br />
                    <Text type="secondary">Predicts flood risk based on environmental factors</Text>
                    <br />
                    <Button 
                      type="primary" 
                      onClick={() => handleTrainModel('flood_prediction')}
                      loading={trainModelMutation.isLoading}
                      style={{ marginTop: '8px' }}
                    >
                      Train Model
                    </Button>
                  </div>
                  
                  <Divider />
                  
                  <div>
                    <Text strong>Hospital Location Model</Text>
                    <br />
                    <Text type="secondary">Recommends optimal hospital locations</Text>
                    <br />
                    <Button 
                      type="primary" 
                      onClick={() => handleTrainModel('hospital_location')}
                      loading={trainModelMutation.isLoading}
                      style={{ marginTop: '8px' }}
                    >
                      Train Model
                    </Button>
                  </div>
                </Space>
              </Card>
            </Col>
          </Row>
        </Tabs.TabPane>

        <Tabs.TabPane tab="Urban Planning" key="urban-planning">
          <Card title="Urban Planning Recommendations" extra={<EnvironmentOutlined />}>
            <Table
              columns={recommendationColumns}
              dataSource={recommendations?.recommendations || []}
              rowKey="id"
              pagination={{ pageSize: 10 }}
              scroll={{ x: 800 }}
            />
          </Card>
        </Tabs.TabPane>
      </Tabs>

      {trainModelMutation.isSuccess && (
        <Alert
          message="Model Training Successful"
          description="The model has been trained successfully and is ready for predictions."
          type="success"
          showIcon
          style={{ marginTop: '16px' }}
        />
      )}

      {trainModelMutation.isError && (
        <Alert
          message="Model Training Failed"
          description="An error occurred while training the model. Please try again."
          type="error"
          showIcon
          style={{ marginTop: '16px' }}
        />
      )}
    </div>
  );
};

export default Analytics;
