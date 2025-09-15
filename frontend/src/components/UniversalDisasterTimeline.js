import React, { useState, useEffect } from 'react';
import { 
  Card, 
  Row, 
  Col, 
  Typography, 
  Timeline, 
  Select, 
  Button, 
  Space,
  Tag,
  Statistic,
  Alert,
  Spin,
  DatePicker,
  Input,
  List
} from 'antd';
import { 
  CalendarOutlined, 
  EnvironmentOutlined, 
  WarningOutlined,
  TeamOutlined,
  DollarOutlined,
  InfoCircleOutlined,
  SearchOutlined,
  FilterOutlined
} from '@ant-design/icons';
import { useQuery } from 'react-query';
import axios from 'axios';
import moment from 'moment';

const { Title, Text } = Typography;
const { Option } = Select;
const { RangePicker } = DatePicker;

const UniversalDisasterTimeline = () => {
  const [selectedState, setSelectedState] = useState(null);
  const [states, setStates] = useState([]);
  const [filteredDisasters, setFilteredDisasters] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [dateRange, setDateRange] = useState(null);
  const [disasterTypeFilter, setDisasterTypeFilter] = useState('all');
  const [severityFilter, setSeverityFilter] = useState('all');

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

  // Fetch state-specific disasters
  const { data: disasters, isLoading: disastersLoading } = useQuery(
    ['disasters', selectedState?.code],
    () => axios.get(`/api/states/${selectedState.code}/disasters?limit=100`).then(res => res.data),
    { 
      enabled: !!selectedState?.code,
      onSuccess: (data) => {
        setFilteredDisasters(data.disasters || []);
      }
    }
  );

  // Fetch state-specific analytics
  const { data: analytics, isLoading: analyticsLoading } = useQuery(
    ['analytics', selectedState?.code],
    () => axios.get(`/api/states/${selectedState.code}/analytics`).then(res => res.data),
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

  const getSeverityColor = (severity) => {
    const colors = {
      'low': 'green',
      'medium': 'orange',
      'high': 'red',
      'extreme': 'red'
    };
    return colors[severity] || 'blue';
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

  // Filter disasters based on search and filters
  useEffect(() => {
    if (!disasters?.disasters) return;

    let filtered = disasters.disasters;

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(disaster => 
        disaster.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
        disaster.district.toLowerCase().includes(searchTerm.toLowerCase()) ||
        disaster.event_type.toLowerCase().includes(searchTerm.toLowerCase()) ||
        disaster.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Date range filter
    if (dateRange && dateRange[0] && dateRange[1]) {
      filtered = filtered.filter(disaster => {
        const disasterDate = moment(disaster.event_date);
        return disasterDate.isBetween(dateRange[0], dateRange[1], 'day', '[]');
      });
    }

    // Disaster type filter
    if (disasterTypeFilter !== 'all') {
      filtered = filtered.filter(disaster => disaster.event_type === disasterTypeFilter);
    }

    // Severity filter
    if (severityFilter !== 'all') {
      filtered = filtered.filter(disaster => disaster.severity === severityFilter);
    }

    // Sort by date (most recent first)
    filtered.sort((a, b) => new Date(b.event_date) - new Date(a.event_date));

    setFilteredDisasters(filtered);
  }, [disasters, searchTerm, dateRange, disasterTypeFilter, severityFilter]);

  const getUniqueDisasterTypes = () => {
    if (!disasters?.disasters) return [];
    return [...new Set(disasters.disasters.map(d => d.event_type))];
  };

  const getUniqueSeverities = () => {
    if (!disasters?.disasters) return [];
    return [...new Set(disasters.disasters.map(d => d.severity))];
  };

  const getYearlyStats = () => {
    if (!filteredDisasters) return {};
    
    const yearlyStats = {};
    filteredDisasters.forEach(disaster => {
      const year = new Date(disaster.event_date).getFullYear();
      if (!yearlyStats[year]) {
        yearlyStats[year] = {
          count: 0,
          casualties: 0,
          economicLoss: 0
        };
      }
      yearlyStats[year].count++;
      yearlyStats[year].casualties += disaster.casualties || 0;
      yearlyStats[year].economicLoss += disaster.economic_loss || 0;
    });
    
    return yearlyStats;
  };

  const yearlyStats = getYearlyStats();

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
      <Title level={2}>📅 Universal Disaster Timeline</Title>
      <Text type="secondary">
        Chronological view of disaster events with advanced filtering and analysis
      </Text>

      {/* State Selector */}
      <Card style={{ marginBottom: '24px' }}>
        <Row gutter={[16, 16]} align="middle">
          <Col xs={24} sm={6}>
            <Text strong>Select State:</Text>
          </Col>
          <Col xs={24} sm={18}>
            <Select
              style={{ width: '100%', maxWidth: '400px' }}
              placeholder="Choose a state to view timeline"
              value={selectedState?.code}
              onChange={(value) => {
                const state = states.find(s => s.code === value);
                setSelectedState(state);
                setSearchTerm('');
                setDateRange(null);
                setDisasterTypeFilter('all');
                setSeverityFilter('all');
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
          <Title level={3} type="secondary">Select a state to view disaster timeline</Title>
        </Card>
      ) : disastersLoading ? (
        <div style={{ textAlign: 'center', padding: '50px' }}>
          <Spin size="large" />
          <div style={{ marginTop: '16px' }}>Loading {selectedState.name} disaster data...</div>
        </div>
      ) : (
        <div>
          {/* State Overview */}
          <Alert
            message={`${selectedState.name} Disaster Timeline`}
            description={`Chronological view of ${disasters?.total_count || 0} disaster events in ${selectedState.name}`}
            type="info"
            showIcon
            style={{ marginBottom: '24px' }}
          />

          {/* Filters */}
          <Card title="🔍 Filters" style={{ marginBottom: '24px' }}>
            <Row gutter={[16, 16]}>
              <Col xs={24} sm={12} md={6}>
                <Input
                  placeholder="Search disasters..."
                  prefix={<SearchOutlined />}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </Col>
              <Col xs={24} sm={12} md={6}>
                <RangePicker
                  placeholder={['Start Date', 'End Date']}
                  value={dateRange}
                  onChange={setDateRange}
                  style={{ width: '100%' }}
                />
              </Col>
              <Col xs={24} sm={12} md={6}>
                <Select
                  placeholder="Disaster Type"
                  value={disasterTypeFilter}
                  onChange={setDisasterTypeFilter}
                  style={{ width: '100%' }}
                >
                  <Option value="all">All Types</Option>
                  {getUniqueDisasterTypes().map(type => (
                    <Option key={type} value={type}>
                      {getDisasterTypeIcon(type)} {type.replace('_', ' ').toUpperCase()}
                    </Option>
                  ))}
                </Select>
              </Col>
              <Col xs={24} sm={12} md={6}>
                <Select
                  placeholder="Severity"
                  value={severityFilter}
                  onChange={setSeverityFilter}
                  style={{ width: '100%' }}
                >
                  <Option value="all">All Severities</Option>
                  {getUniqueSeverities().map(severity => (
                    <Option key={severity} value={severity}>
                      <Tag color={getSeverityColor(severity)}>
                        {severity.toUpperCase()}
                      </Tag>
                    </Option>
                  ))}
                </Select>
              </Col>
            </Row>
          </Card>

          {/* Statistics */}
          <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
            <Col xs={24} sm={6}>
              <Card>
                <Statistic
                  title="Total Events"
                  value={filteredDisasters.length}
                  prefix={<WarningOutlined />}
                  valueStyle={{ color: '#f5222d' }}
                />
              </Card>
            </Col>
            <Col xs={24} sm={6}>
              <Card>
                <Statistic
                  title="Total Casualties"
                  value={filteredDisasters.reduce((sum, d) => sum + (d.casualties || 0), 0)}
                  prefix={<TeamOutlined />}
                  valueStyle={{ color: '#f5222d' }}
                />
              </Card>
            </Col>
            <Col xs={24} sm={6}>
              <Card>
                <Statistic
                  title="Economic Loss"
                  value={formatCurrency(filteredDisasters.reduce((sum, d) => sum + (d.economic_loss || 0), 0))}
                  prefix={<DollarOutlined />}
                  valueStyle={{ color: '#fa8c16' }}
                />
              </Card>
            </Col>
            <Col xs={24} sm={6}>
              <Card>
                <Statistic
                  title="Years Covered"
                  value={Object.keys(yearlyStats).length}
                  prefix={<CalendarOutlined />}
                  valueStyle={{ color: '#52c41a' }}
                />
              </Card>
            </Col>
          </Row>

          {/* Yearly Statistics */}
          {Object.keys(yearlyStats).length > 0 && (
            <Card title="📊 Yearly Statistics" style={{ marginBottom: '24px' }}>
              <Row gutter={[16, 16]}>
                {Object.entries(yearlyStats)
                  .sort(([a], [b]) => parseInt(b) - parseInt(a))
                  .map(([year, stats]) => (
                    <Col key={year} xs={24} sm={12} md={8} lg={6}>
                      <Card size="small" style={{ textAlign: 'center' }}>
                        <Title level={4} style={{ margin: 0, color: '#1890ff' }}>{year}</Title>
                        <div style={{ marginTop: '8px' }}>
                          <div><Text strong>{stats.count}</Text> events</div>
                          <div><Text strong>{stats.casualties.toLocaleString()}</Text> casualties</div>
                          <div><Text strong>{formatCurrency(stats.economicLoss)}</Text> loss</div>
                        </div>
                      </Card>
                    </Col>
                  ))}
              </Row>
            </Card>
          )}

          {/* Timeline */}
          <Card title="⏰ Disaster Timeline">
            {filteredDisasters.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px' }}>
                <InfoCircleOutlined style={{ fontSize: '48px', color: '#d9d9d9', marginBottom: '16px' }} />
                <Title level={3} type="secondary">No disasters found</Title>
                <Text type="secondary">Try adjusting your filters</Text>
              </div>
            ) : (
              <Timeline mode="left">
                {filteredDisasters.map((disaster, index) => (
                  <Timeline.Item
                    key={disaster.id}
                    color={getDisasterTypeColor(disaster.event_type)}
                    dot={
                      <div style={{
                        width: '24px',
                        height: '24px',
                        borderRadius: '50%',
                        background: getDisasterTypeColor(disaster.event_type),
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'white',
                        fontSize: '12px',
                        fontWeight: 'bold'
                      }}>
                        {getDisasterTypeIcon(disaster.event_type)}
                      </div>
                    }
                  >
                    <Card size="small" style={{ marginBottom: '16px' }}>
                      <Row gutter={[16, 16]}>
                        <Col xs={24} lg={16}>
                          <Space direction="vertical" style={{ width: '100%' }}>
                            <div>
                              <Space>
                                <Text strong style={{ fontSize: '16px' }}>
                                  {disaster.event_type.replace('_', ' ').toUpperCase()}
                                </Text>
                                <Tag color={getSeverityColor(disaster.severity)}>
                                  {disaster.severity.toUpperCase()}
                                </Tag>
                              </Space>
                            </div>
                            <div>
                              <Text strong>Location: </Text>
                              <Text>{disaster.location}, {disaster.district}</Text>
                            </div>
                            <div>
                              <Text strong>Date: </Text>
                              <Text>{moment(disaster.event_date).format('MMMM Do, YYYY')}</Text>
                            </div>
                            <div>
                              <Text>{disaster.description}</Text>
                            </div>
                            {disaster.affected_areas && disaster.affected_areas.length > 0 && (
                              <div>
                                <Text strong>Affected Areas: </Text>
                                <Text>{disaster.affected_areas.join(', ')}</Text>
                              </div>
                            )}
                          </Space>
                        </Col>
                        <Col xs={24} lg={8}>
                          <Space direction="vertical" style={{ width: '100%' }}>
                            <div style={{ textAlign: 'center' }}>
                              <Statistic
                                title="Casualties"
                                value={disaster.casualties}
                                valueStyle={{ color: '#f5222d', fontSize: '20px' }}
                              />
                            </div>
                            <div style={{ textAlign: 'center' }}>
                              <Statistic
                                title="Economic Loss"
                                value={formatCurrency(disaster.economic_loss)}
                                valueStyle={{ color: '#fa8c16', fontSize: '16px' }}
                              />
                            </div>
                          </Space>
                        </Col>
                      </Row>
                    </Card>
                  </Timeline.Item>
                ))}
              </Timeline>
            )}
          </Card>
        </div>
      )}
    </div>
  );
};

export default UniversalDisasterTimeline;
