import React, { useState, useEffect } from 'react';
import { getGlobalUsageData } from '../hooks/useComponentUsage';
import { 
  calculateRenderFrequency, 
  generateHeatmapData, 
  getPerformanceMetrics,
  detectPerformanceIssues,
  exportUsageData
} from '../utils/analytics';

// Responsive styles for the dashboard
const getPanelStyle = () => {
  const isMobile = window.innerWidth <= 768;
  return {
    position: 'fixed',
    top: isMobile ? '10px' : '20px',
    right: isMobile ? '10px' : '20px',
    left: isMobile ? '10px' : 'auto',
    width: isMobile ? 'auto' : '400px',
    maxWidth: isMobile ? 'calc(100vw - 20px)' : '400px',
    maxHeight: isMobile ? '90vh' : '80vh',
    backgroundColor: '#1a1a1a',
    color: '#ffffff',
    border: '1px solid #333',
    borderRadius: '8px',
    padding: isMobile ? '12px' : '16px',
    zIndex: 9999,
    fontFamily: 'monospace',
    fontSize: isMobile ? '11px' : '12px',
    overflow: 'auto',
    boxShadow: '0 4px 12px rgba(0,0,0,0.3)'
  };
};

const headerStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  marginBottom: '16px',
  paddingBottom: '8px',
  borderBottom: '1px solid #333'
};

const closeButtonStyle = {
  background: '#ff4444',
  color: 'white',
  border: 'none',
  borderRadius: '4px',
  padding: '4px 8px',
  cursor: 'pointer',
  fontSize: '10px'
};

const getFabButtonStyle = () => {
  const isMobile = window.innerWidth <= 768;
  return {
    position: 'fixed',
    bottom: isMobile ? '15px' : '20px',
    right: isMobile ? '15px' : '20px',
    width: isMobile ? '50px' : '60px',
    height: isMobile ? '50px' : '60px',
    borderRadius: '50%',
    backgroundColor: '#007bff',
    color: 'white',
    border: 'none',
    cursor: 'pointer',
    fontSize: isMobile ? '20px' : '24px',
    zIndex: 9998,
    boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  };
};

const sectionStyle = {
  marginBottom: '16px',
  padding: '8px',
  backgroundColor: '#2a2a2a',
  borderRadius: '4px'
};

const componentItemStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  padding: '4px 0',
  borderBottom: '1px solid #333'
};

const heatmapItemStyle = {
  display: 'flex',
  alignItems: 'center',
  marginBottom: '4px'
};

const intensityBarStyle = (intensity) => ({
  width: `${intensity * 100}%`,
  height: '8px',
  backgroundColor: intensity > 0.7 ? '#ff4444' : intensity > 0.4 ? '#ffaa00' : '#44ff44',
  marginLeft: '8px',
  borderRadius: '2px'
});

const issueStyle = {
  padding: '4px 8px',
  margin: '2px 0',
  borderRadius: '4px',
  fontSize: '10px'
};

const issueStyles = {
  error: { backgroundColor: '#ff4444', color: 'white' },
  warning: { backgroundColor: '#ffaa00', color: 'black' },
  info: { backgroundColor: '#4444ff', color: 'white' }
};

export function UsageDashboard() {
  const [visible, setVisible] = useState(false);
  const [usageData, setUsageData] = useState({});
  const [activeTab, setActiveTab] = useState('overview');
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);

  // Handle window resize for responsive design
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      try {
        const data = getGlobalUsageData();
        setUsageData(data.components || {});
      } catch (error) {
        console.warn('Error getting usage data:', error);
        setUsageData({});
      }
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  if (!visible) {
    return React.createElement('button', {
      onClick: () => setVisible(true),
      style: getFabButtonStyle(),
      title: 'Show Component Usage Dashboard'
    }, '📊');
  }

  // Safe data processing with error handling
  let frequencies = {};
  let heatmapData = [];
  let metrics = { totalComponents: 0, totalRenders: 0, averageRendersPerComponent: 0, mostRenderedComponent: null };
  let issues = [];

  try {
    frequencies = calculateRenderFrequency(usageData);
    heatmapData = generateHeatmapData(usageData);
    metrics = getPerformanceMetrics(usageData);
    issues = detectPerformanceIssues(usageData);
  } catch (error) {
    console.warn('Error processing analytics data:', error);
  }

  const handleExport = (format) => {
    try {
      const data = exportUsageData(usageData, format);
      const blob = new Blob([data], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `component-usage-${new Date().toISOString().split('T')[0]}.${format}`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Export failed:', error);
      alert('Export failed. Please try again.');
    }
  };

  return React.createElement('div', { style: getPanelStyle() },
    React.createElement('div', { style: headerStyle },
      React.createElement('h3', { style: { margin: 0, fontSize: '14px' } }, 'Component Usage Dashboard'),
      React.createElement('button', {
        onClick: () => setVisible(false),
        style: closeButtonStyle
      }, '✕')
    ),

    React.createElement('div', { style: { marginBottom: '12px' } },
      React.createElement('button', {
        onClick: () => setActiveTab('overview'),
        style: { 
          marginRight: '8px', 
          padding: '4px 8px', 
          backgroundColor: activeTab === 'overview' ? '#007bff' : '#333',
          color: 'white',
          border: 'none',
          borderRadius: '4px',
          cursor: 'pointer'
        }
      }, 'Overview'),
      React.createElement('button', {
        onClick: () => setActiveTab('heatmap'),
        style: { 
          marginRight: '8px', 
          padding: '4px 8px', 
          backgroundColor: activeTab === 'heatmap' ? '#007bff' : '#333',
          color: 'white',
          border: 'none',
          borderRadius: '4px',
          cursor: 'pointer'
        }
      }, 'Heatmap'),
      React.createElement('button', {
        onClick: () => setActiveTab('issues'),
        style: { 
          padding: '4px 8px', 
          backgroundColor: activeTab === 'issues' ? '#007bff' : '#333',
          color: 'white',
          border: 'none',
          borderRadius: '4px',
          cursor: 'pointer'
        }
      }, 'Issues')
    ),

    activeTab === 'overview' && React.createElement('div', null,
      React.createElement('div', { style: sectionStyle },
        React.createElement('h4', { style: { margin: '0 0 8px 0', fontSize: '12px' } }, 'Performance Metrics'),
        React.createElement('div', null, `Total Components: ${metrics.totalComponents}`),
        React.createElement('div', null, `Total Renders: ${metrics.totalRenders}`),
        React.createElement('div', null, `Avg Renders/Component: ${metrics.averageRendersPerComponent.toFixed(2)}`),
        React.createElement('div', null, `Most Rendered: ${metrics.mostRenderedComponent || 'None'}`)
      ),

      React.createElement('div', { style: sectionStyle },
        React.createElement('h4', { style: { margin: '0 0 8px 0', fontSize: '12px' } }, 'Component Usage'),
        Object.entries(frequencies).map(([name, stats]) => 
          React.createElement('div', {
            key: name,
            style: componentItemStyle
          },
            React.createElement('span', null, name),
            React.createElement('span', null, `${stats.renderCount} renders`)
          )
        )
      )
    ),

    activeTab === 'heatmap' && React.createElement('div', null,
      React.createElement('div', { style: sectionStyle },
        React.createElement('h4', { style: { margin: '0 0 8px 0', fontSize: '12px' } }, 'Render Intensity Heatmap'),
        heatmapData.map(({ componentName, intensity, renders }) => 
          React.createElement('div', {
            key: componentName,
            style: heatmapItemStyle
          },
            React.createElement('span', { style: { minWidth: '120px' } }, componentName),
            React.createElement('div', { style: intensityBarStyle(intensity) }),
            React.createElement('span', { style: { marginLeft: '8px', fontSize: '10px' } }, renders)
          )
        )
      )
    ),

    activeTab === 'issues' && React.createElement('div', null,
      React.createElement('div', { style: sectionStyle },
        React.createElement('h4', { style: { margin: '0 0 8px 0', fontSize: '12px' } }, 'Performance Issues'),
        issues.length === 0 ? 
          React.createElement('div', { style: { color: '#44ff44' } }, 'No issues detected! 🎉') :
          issues.map((issue, index) => 
            React.createElement('div', {
              key: index,
              style: { 
                ...issueStyle, 
                ...issueStyles[issue.severity] 
              }
            },
              React.createElement('strong', null, `${issue.component}:`),
              ` ${issue.message}`
            )
          )
      )
    ),

    React.createElement('div', { style: { marginTop: '16px', paddingTop: '8px', borderTop: '1px solid #333' } },
      React.createElement('button', {
        onClick: () => handleExport('json'),
        style: { 
          marginRight: '8px', 
          padding: '4px 8px', 
          backgroundColor: '#28a745',
          color: 'white',
          border: 'none',
          borderRadius: '4px',
          cursor: 'pointer',
          fontSize: '10px'
        }
      }, 'Export JSON'),
      React.createElement('button', {
        onClick: () => handleExport('csv'),
        style: { 
          padding: '4px 8px', 
          backgroundColor: '#17a2b8',
          color: 'white',
          border: 'none',
          borderRadius: '4px',
          cursor: 'pointer',
          fontSize: '10px'
        }
      }, 'Export CSV')
    )
  );
}
