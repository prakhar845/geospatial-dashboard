import React, { useState, useEffect } from 'react';
import { 
  Card, 
  Timeline, 
  Typography, 
  Tag, 
  Statistic, 
  Row, 
  Col,
  Select,
  DatePicker,
  Space,
  Alert
} from 'antd';
import { 
  WarningOutlined, 
  ThunderboltOutlined,
  EnvironmentOutlined,
  CalendarOutlined
} from '@ant-design/icons';
import { useQuery } from 'react-query';
import axios from 'axios';
import moment from 'moment';

const { Title, Text } = Typography;
const { Option } = Select;
const { RangePicker } = DatePicker;

const DisasterTimeline = () => {
  const [selectedYear, setSelectedYear] = useState('all');
  const [selectedType, setSelectedType] = useState('all');
  const [dateRange, setDateRange] = useState(null);

  // Fetch disaster events
  const { data: disasterEvents, isLoading } = useQuery(
    'disasterEvents',
    () => axios.get('/api/disaster/events/uttarakhand').then(res => res.data),
    { refetchInterval: 60000 }
  );

  const getEventColor = (eventType) => {
    switch (eventType) {
      case 'cloudburst': return 'red';
      case 'flood': return 'blue';
      case 'landslide': return 'orange';
      default: return 'green';
    }
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'critical': return 'red';
      case 'high': return 'orange';
      case 'medium': return 'yellow';
      case 'low': return 'green';
      default: return 'default';
    }
  };

  const filterEvents = (events) => {
    if (!events) return [];
    
    return events.filter(event => {
      const eventDate = moment(event.event_date);
      const eventYear = eventDate.year();
      
      // Filter by year
      if (selectedYear !== 'all' && eventYear !== parseInt(selectedYear)) {
        return false;
      }
      
      // Filter by type
      if (selectedType !== 'all' && event.event_type !== selectedType) {
        return false;
      }
      
      // Filter by date range
      if (dateRange && dateRange.length === 2) {
        const [start, end] = dateRange;
        if (!eventDate.isBetween(start, end, 'day', '[]')) {
          return false;
        }
      }
      
      return true;
    }).sort((a, b) => new Date(b.event_date) - new Date(a.event_date));
  };

  const getYearOptions = () => {
    if (!disasterEvents?.events) return [];
    
    const years = [...new Set(disasterEvents.events.map(event => 
      moment(event.event_date).year()
    ))].sort((a, b) => b - a);
    
    return years.map(year => (
      <Option key={year} value={year.toString()}>{year}</Option>
    ));
  };

  const getTypeOptions = () => {
    const types = ['cloudburst', 'flood', 'landslide'];
    return types.map(type => (
      <Option key={type} value={type}>
        {type.charAt(0).toUpperCase() + type.slice(1)}
      </Option>
    ));
  };

  const getTimelineItems = () => {
    const filteredEvents = filterEvents(disasterEvents?.events || []);
    
    return filteredEvents.map((event, index) => ({
      key: index,
      dot: <WarningOutlined style={{ color: getEventColor(event.event_type) }} />,
      children: (
        <Card size="small" style={{ marginBottom: '16px' }}>
          <Row gutter={[16, 8]}>
            <Col span={24}>
              <Space>
                <Tag color={getEventColor(event.event_type)}>
                  {event.event_type.toUpperCase()}
                </Tag>
                <Tag color={getSeverityColor(event.severity)}>
                  {event.severity.toUpperCase()}
                </Tag>
                <Text type="secondary">
                  {moment(event.event_date).format('MMM DD, YYYY')}
                </Text>
              </Space>
            </Col>
            <Col span={24}>
              <Title level={5} style={{ margin: 0 }}>
                {event.location}, {event.district}
              </Title>
            </Col>
            <Col span={24}>
              <Text>{event.description}</Text>
            </Col>
            <Col span={8}>
              <Statistic
                title="Casualties"
                value={event.casualties}
                prefix={<ThunderboltOutlined />}
                valueStyle={{ color: '#f5222d' }}
              />
            </Col>
            <Col span={8}>
              <Statistic
                title="Affected"
                value={event.affected_population}
                prefix={<EnvironmentOutlined />}
                valueStyle={{ color: '#fa8c16' }}
              />
            </Col>
            <Col span={8}>
              <Statistic
                title="Economic Loss"
                value={event.economic_loss}
                formatter={(value) => `₹${(value / 1000000000).toFixed(1)}B`}
                valueStyle={{ color: '#faad14' }}
              />
            </Col>
          </Row>
        </Card>
      )
    }));
  };

  const getStatistics = () => {
    const filteredEvents = filterEvents(disasterEvents?.events || []);
    
    const totalCasualties = filteredEvents.reduce((sum, event) => sum + event.casualties, 0);
    const totalAffected = filteredEvents.reduce((sum, event) => sum + event.affected_population, 0);
    const totalLoss = filteredEvents.reduce((sum, event) => sum + event.economic_loss, 0);
    
    return {
      totalEvents: filteredEvents.length,
      totalCasualties,
      totalAffected,
      totalLoss
    };
  };

  if (isLoading) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        <div>Loading disaster timeline...</div>
      </div>
    );
  }

  const stats = getStatistics();

  return (
    <div style={{ padding: '24px' }}>
      <Title level={2}>Disaster Timeline</Title>
      
      <Alert
        message="Uttarakhand Disaster Timeline (2013-2025)"
        description="Interactive timeline showing all recorded disaster events in Uttarakhand with filtering and analysis capabilities."
        type="info"
        showIcon
        style={{ marginBottom: '24px' }}
      />

      {/* Statistics */}
      <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
        <Col xs={24} sm={6}>
          <Card>
            <Statistic
              title="Total Events"
              value={stats.totalEvents}
              prefix={<WarningOutlined />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={6}>
          <Card>
            <Statistic
              title="Total Casualties"
              value={stats.totalCasualties}
              prefix={<ThunderboltOutlined />}
              valueStyle={{ color: '#f5222d' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={6}>
          <Card>
            <Statistic
              title="Affected Population"
              value={stats.totalAffected}
              prefix={<EnvironmentOutlined />}
              valueStyle={{ color: '#fa8c16' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={6}>
          <Card>
            <Statistic
              title="Economic Loss"
              value={stats.totalLoss}
              formatter={(value) => `₹${(value / 1000000000).toFixed(1)}B`}
              valueStyle={{ color: '#faad14' }}
            />
          </Card>
        </Col>
      </Row>

      {/* Filters */}
      <Card title="Filters" style={{ marginBottom: '24px' }}>
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={8}>
            <Text strong>Year:</Text>
            <Select
              style={{ width: '100%', marginTop: '8px' }}
              value={selectedYear}
              onChange={setSelectedYear}
            >
              <Option value="all">All Years</Option>
              {getYearOptions()}
            </Select>
          </Col>
          <Col xs={24} sm={8}>
            <Text strong>Event Type:</Text>
            <Select
              style={{ width: '100%', marginTop: '8px' }}
              value={selectedType}
              onChange={setSelectedType}
            >
              <Option value="all">All Types</Option>
              {getTypeOptions()}
            </Select>
          </Col>
          <Col xs={24} sm={8}>
            <Text strong>Date Range:</Text>
            <RangePicker
              style={{ width: '100%', marginTop: '8px' }}
              value={dateRange}
              onChange={setDateRange}
            />
          </Col>
        </Row>
      </Card>

      {/* Timeline */}
      <Card title="Disaster Events Timeline" extra={<CalendarOutlined />}>
        <Timeline
          items={getTimelineItems()}
          mode="left"
        />
      </Card>
    </div>
  );
};

export default DisasterTimeline;
