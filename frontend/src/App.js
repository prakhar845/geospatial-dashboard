import React, { useState } from 'react';
import { Layout, Menu, Button, Drawer, Space, Select } from 'antd';
import { 
  MenuOutlined, 
  DashboardOutlined, 
  EnvironmentOutlined, 
  WarningOutlined, 
  CalendarOutlined,
  BarChartOutlined,
  SettingOutlined,
  ToolOutlined,
  HomeOutlined
} from '@ant-design/icons';
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom';

// Context
import { StateProvider, useStateContext } from './contexts/StateContext';

// Components
import StateAwareDashboard from './components/StateAwareDashboard';
import StateAwareDisasterAnalysis from './components/StateAwareDisasterAnalysis';
import StateAwareDisasterTimeline from './components/StateAwareDisasterTimeline';
import StateAwareAnalytics from './components/StateAwareAnalytics';
import AdvancedMapView from './components/AdvancedMapView';
import Settings from './components/Settings';

const { Header, Sider, Content } = Layout;
const { Option } = Select;

// State Selector Component for Header
function StateSelector() {
  const { selectedState, states, handleStateChange, statesLoading } = useStateContext();

  return (
    <Select
      style={{ width: 200 }}
      placeholder="Select State"
      value={selectedState?.code}
      onChange={handleStateChange}
      loading={statesLoading}
      showSearch
      filterOption={(input, option) =>
        option.children.toLowerCase().indexOf(input.toLowerCase()) >= 0
      }
    >
      {states.map(state => (
        <Option key={state.code} value={state.code}>
          <Space>
            <EnvironmentOutlined />
            {state.name}
          </Space>
        </Option>
      ))}
    </Select>
  );
}

function App() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenuVisible, setMobileMenuVisible] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = [
    {
      key: '/',
      icon: <DashboardOutlined />,
      label: 'Dashboard',
    },
    {
      key: '/advanced-map',
      icon: <ToolOutlined />,
      label: 'Spatial Analysis',
    },
    {
      key: '/disaster',
      icon: <WarningOutlined />,
      label: 'Disaster Analysis',
    },
    {
      key: '/timeline',
      icon: <CalendarOutlined />,
      label: 'Disaster Timeline',
    },
    {
      key: '/analytics',
      icon: <BarChartOutlined />,
      label: 'Analytics',
    },
    {
      key: '/settings',
      icon: <SettingOutlined />,
      label: 'Settings',
    },
  ];

  const handleMenuClick = ({ key }) => {
    navigate(key);
    setMobileMenuVisible(false);
  };

  const toggleCollapsed = () => {
    setCollapsed(!collapsed);
  };

  const toggleMobileMenu = () => {
    setMobileMenuVisible(!mobileMenuVisible);
  };

  return (
    <StateProvider>
      <Layout style={{ minHeight: '100vh' }}>
        {/* Desktop Sidebar */}
        <Sider 
          trigger={null} 
          collapsible 
          collapsed={collapsed}
          className="sidebar"
          style={{
            display: window.innerWidth <= 768 ? 'none' : 'block'
          }}
        >
          <div style={{ 
            height: 64, 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            background: '#001529',
            color: 'white',
            fontSize: collapsed ? '16px' : '18px',
            fontWeight: 'bold'
          }}>
            {collapsed ? 'GAD' : 'Geospatial Dashboard'}
          </div>
          <Menu
            theme="dark"
            mode="inline"
            selectedKeys={[location.pathname]}
            items={menuItems}
            onClick={handleMenuClick}
          />
        </Sider>

        {/* Mobile Drawer */}
        <Drawer
          title="Geospatial Dashboard"
          placement="left"
          onClose={() => setMobileMenuVisible(false)}
          open={mobileMenuVisible}
          width={300}
          style={{ display: window.innerWidth > 768 ? 'none' : 'block' }}
        >
          <Menu
            mode="inline"
            selectedKeys={[location.pathname]}
            items={menuItems}
            onClick={handleMenuClick}
          />
        </Drawer>

        <Layout>
          <Header style={{ 
            padding: '0 16px', 
            background: '#fff', 
            display: 'flex', 
            alignItems: 'center',
            justifyContent: 'space-between',
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <Button
                type="text"
                icon={<MenuOutlined />}
                onClick={window.innerWidth <= 768 ? toggleMobileMenu : toggleCollapsed}
                style={{
                  fontSize: '16px',
                  width: 64,
                  height: 64,
                }}
              />
              <h1 style={{ 
                margin: 0, 
                fontSize: '20px', 
                fontWeight: 'bold',
                color: '#001529'
              }}>
                Interactive Geospatial Analysis Dashboard
              </h1>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <StateSelector />
              <div style={{ color: '#666', fontSize: '14px' }}>
                Urban Planning & Disaster Resilience
              </div>
            </div>
          </Header>

          <Content style={{ 
            margin: '16px', 
            padding: 0, 
            background: '#f5f5f5',
            minHeight: 'calc(100vh - 96px)'
          }}>
            <Routes>
              <Route path="/" element={<StateAwareDashboard />} />
              <Route path="/advanced-map" element={<AdvancedMapView />} />
              <Route path="/disaster" element={<StateAwareDisasterAnalysis />} />
              <Route path="/timeline" element={<StateAwareDisasterTimeline />} />
              <Route path="/analytics" element={<StateAwareAnalytics />} />
              <Route path="/settings" element={<Settings />} />
            </Routes>
          </Content>
        </Layout>
      </Layout>
    </StateProvider>
  );
}

export default App;
