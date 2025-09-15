import React, { useState } from 'react';
import { 
  Card, 
  Form, 
  Input, 
  Button, 
  Switch, 
  Typography, 
  Divider,
  Row,
  Col,
  Alert,
  Space,
  Select
} from 'antd';
import { 
  SettingOutlined, 
  SaveOutlined,
  InfoCircleOutlined
} from '@ant-design/icons';

const { Title, Text } = Typography;
const { Option } = Select;
const { TextArea } = Input;

const Settings = () => {
  const [form] = Form.useForm();
  const [saving, setSaving] = useState(false);

  const handleSave = (values) => {
    setSaving(true);
    // Simulate API call
    setTimeout(() => {
      setSaving(false);
      console.log('Settings saved:', values);
    }, 1000);
  };

  return (
    <div style={{ padding: '24px' }}>
      <Title level={2}>Settings</Title>
      
      <Alert
        message="Application Settings"
        description="Configure application preferences, API settings, and display options."
        type="info"
        showIcon
        style={{ marginBottom: '24px' }}
      />

      <Row gutter={[24, 24]}>
        <Col xs={24} lg={12}>
          <Card title="General Settings" extra={<SettingOutlined />}>
            <Form
              form={form}
              layout="vertical"
              onFinish={handleSave}
              initialValues={{
                map_style: 'streets',
                default_zoom: 8,
                show_disasters: true,
                show_risk_areas: true
              }}
            >
              <Form.Item
                name="map_style"
                label="Default Map Style"
              >
                <Select>
                  <Option value="streets">Streets</Option>
                  <Option value="satellite">Satellite</Option>
                  <Option value="terrain">Terrain</Option>
                  <Option value="dark">Dark</Option>
                </Select>
              </Form.Item>

              <Form.Item
                name="default_zoom"
                label="Default Zoom Level"
              >
                <Input type="number" min={1} max={20} />
              </Form.Item>

              <Divider />

              <Form.Item
                name="show_disasters"
                label="Show Disaster Events by Default"
                valuePropName="checked"
              >
                <Switch />
              </Form.Item>

              <Form.Item
                name="show_risk_areas"
                label="Show Risk Areas by Default"
                valuePropName="checked"
              >
                <Switch />
              </Form.Item>

              <Form.Item>
                <Button 
                  type="primary" 
                  htmlType="submit" 
                  loading={saving}
                  icon={<SaveOutlined />}
                >
                  Save Settings
                </Button>
              </Form.Item>
            </Form>
          </Card>
        </Col>

        <Col xs={24} lg={12}>
          <Card title="API Configuration" extra={<InfoCircleOutlined />}>
            <Space direction="vertical" style={{ width: '100%' }}>
              <div>
                <Text strong>Backend API URL</Text>
                <br />
                <Text code>http://localhost:8000</Text>
              </div>
              
              <Divider />
              
              <div>
                <Text strong>Map Tile Service</Text>
                <br />
                <Text type="secondary">
                  Using OpenStreetMap tiles for map visualization
                </Text>
                <br />
                <Text code>https://&#123;s&#125;.tile.openstreetmap.org/&#123;z&#125;/&#123;x&#125;/&#123;y&#125;.png</Text>
              </div>
              
              <Divider />
              
              <div>
                <Text strong>Data Storage</Text>
                <br />
                <Text type="secondary">
                  In-memory data processing with FastAPI backend
                </Text>
                <br />
                <Text code>Python dictionaries and GeoPandas DataFrames</Text>
              </div>
            </Space>
          </Card>
        </Col>
      </Row>

      <Row gutter={[24, 24]} style={{ marginTop: '24px' }}>
        <Col xs={24} lg={12}>
          <Card title="Geospatial Analysis Settings" extra={<InfoCircleOutlined />}>
            <Space direction="vertical" style={{ width: '100%' }}>
              <div>
                <Text strong>Analysis Parameters</Text>
                <br />
                <Text type="secondary">
                  Configurable parameters for spatial analysis:
                </Text>
                <ul style={{ marginTop: '8px', paddingLeft: '20px' }}>
                  <li>Buffer zone distances (100m - 10km)</li>
                  <li>Hotspot clustering parameters</li>
                  <li>Density grid cell sizes</li>
                  <li>Urban planning scoring weights</li>
                </ul>
              </div>
              
              <Divider />
              
              <div>
                <Text strong>Supported States</Text>
                <br />
                <Text type="secondary">
                  Multi-state disaster analysis support:
                </Text>
                <ul style={{ marginTop: '8px', paddingLeft: '20px' }}>
                  <li>Uttarakhand, Kerala, Assam</li>
                  <li>Odisha, Tamil Nadu, Maharashtra</li>
                  <li>West Bengal, Gujarat</li>
                  <li>Himachal Pradesh, Jammu & Kashmir</li>
                </ul>
              </div>
              
              <Divider />
              
              <div>
                <Text strong>Analysis Types</Text>
                <ul style={{ marginTop: '8px', paddingLeft: '20px' }}>
                  <li>Buffer zone analysis</li>
                  <li>Hotspot clustering</li>
                  <li>Density mapping</li>
                  <li>Urban planning suitability</li>
                  <li>Disaster risk assessment</li>
                </ul>
              </div>
            </Space>
          </Card>
        </Col>

        <Col xs={24} lg={12}>
          <Card title="System Information" extra={<InfoCircleOutlined />}>
            <Space direction="vertical" style={{ width: '100%' }}>
              <div>
                <Text strong>Application Version</Text>
                <br />
                <Text code>1.0.0</Text>
              </div>
              
              <Divider />
              
              <div>
                <Text strong>Technology Stack</Text>
                <br />
                <Text type="secondary">Frontend: React 18, Leaflet, Ant Design</Text>
                <br />
                <Text type="secondary">Backend: FastAPI, Python 3.9+</Text>
                <br />
                <Text type="secondary">Maps: OpenStreetMap tiles</Text>
                <br />
                <Text type="secondary">Data Processing: GeoPandas, Scikit-learn, Shapely</Text>
              </div>
              
              <Divider />
              
              <div>
                <Text strong>Core Features</Text>
                <ul style={{ marginTop: '8px', paddingLeft: '20px' }}>
                  <li>Interactive geospatial visualization</li>
                  <li>Polygon-based region analysis</li>
                  <li>Disaster hotspot clustering</li>
                  <li>Urban planning suitability assessment</li>
                  <li>Buffer zone analysis</li>
                  <li>Density mapping</li>
                </ul>
              </div>
              
              <Divider />
              
              <div>
                <Text strong>Data Sources</Text>
                <ul style={{ marginTop: '8px', paddingLeft: '20px' }}>
                  <li>Multi-state disaster event records</li>
                  <li>OpenStreetMap geographic data</li>
                  <li>Geospatial analysis algorithms</li>
                  <li>Machine learning clustering</li>
                </ul>
              </div>
            </Space>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Settings;
