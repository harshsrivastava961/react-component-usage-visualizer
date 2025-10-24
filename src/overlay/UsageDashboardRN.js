import React, { useState, useEffect } from 'react';

// Web fallbacks for React Native components
const View = () => null;
const Text = () => null;
const TouchableOpacity = () => null;
const ScrollView = () => null;
const StyleSheet = { create: () => ({}) };
const Modal = () => null;
const Alert = { alert: () => {} };
const Share = { share: () => Promise.resolve() };
import { getGlobalUsageData } from '../hooks/useComponentUsage';
import { 
  calculateRenderFrequency, 
  generateHeatmapData, 
  getPerformanceMetrics,
  detectPerformanceIssues,
  exportUsageData
} from '../utils/analytics';
import { getPlatform, getExportMethod } from '../utils/platform';

// React Native styles
const styles = StyleSheet.create({
  fabButton: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#007bff',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    zIndex: 9998,
  },
  fabText: {
    color: 'white',
    fontSize: 24,
    fontWeight: 'bold',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#1a1a1a',
    borderRadius: 8,
    padding: 16,
    margin: 20,
    maxHeight: '80%',
    width: '90%',
    maxWidth: 400,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  headerTitle: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  closeButton: {
    backgroundColor: '#ff4444',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  closeButtonText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  tabContainer: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  tabButton: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginRight: 8,
    borderRadius: 4,
  },
  activeTab: {
    backgroundColor: '#007bff',
  },
  inactiveTab: {
    backgroundColor: '#333',
  },
  tabText: {
    color: 'white',
    fontSize: 12,
  },
  section: {
    marginBottom: 16,
    padding: 8,
    backgroundColor: '#2a2a2a',
    borderRadius: 4,
  },
  sectionTitle: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  componentItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  componentName: {
    color: '#ffffff',
    fontSize: 12,
  },
  componentStats: {
    color: '#ffffff',
    fontSize: 12,
  },
  heatmapItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  heatmapName: {
    color: '#ffffff',
    fontSize: 12,
    minWidth: 120,
  },
  intensityBar: {
    height: 8,
    marginLeft: 8,
    borderRadius: 2,
  },
  intensityText: {
    color: '#ffffff',
    fontSize: 10,
    marginLeft: 8,
  },
  issueItem: {
    padding: 4,
    marginVertical: 2,
    borderRadius: 4,
  },
  issueError: {
    backgroundColor: '#ff4444',
  },
  issueWarning: {
    backgroundColor: '#ffaa00',
  },
  issueInfo: {
    backgroundColor: '#4444ff',
  },
  issueText: {
    fontSize: 10,
    fontWeight: 'bold',
  },
  issueTextError: {
    color: 'white',
  },
  issueTextWarning: {
    color: 'black',
  },
  issueTextInfo: {
    color: 'white',
  },
  exportContainer: {
    marginTop: 16,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#333',
    flexDirection: 'row',
  },
  exportButton: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginRight: 8,
    borderRadius: 4,
  },
  exportButtonJSON: {
    backgroundColor: '#28a745',
  },
  exportButtonCSV: {
    backgroundColor: '#17a2b8',
  },
  exportButtonText: {
    color: 'white',
    fontSize: 10,
  },
  metricText: {
    color: '#ffffff',
    fontSize: 12,
    marginBottom: 4,
  },
});

export function UsageDashboardRN() {
  const [visible, setVisible] = useState(false);
  const [usageData, setUsageData] = useState({});
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    const interval = setInterval(() => {
      const data = getGlobalUsageData();
      setUsageData(data.components || {});
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const frequencies = calculateRenderFrequency(usageData);
  const heatmapData = generateHeatmapData(usageData);
  const metrics = getPerformanceMetrics(usageData);
  const issues = detectPerformanceIssues(usageData);

  const handleExport = async (format) => {
    const data = exportUsageData(usageData, format);
    
    if (getExportMethod() === 'console') {
      // For React Native, log to console
      console.log('Component Usage Data:', data);
      Alert.alert('Data Exported', 'Check console for exported data');
    } else {
      // For web, use Share API
      try {
        await Share.share({
          message: data,
          title: `Component Usage Data (${format.toUpperCase()})`
        });
      } catch (error) {
        console.log('Share error:', error);
        Alert.alert('Export Error', 'Failed to share data');
      }
    }
  };

  const renderOverview = () => React.createElement('View', null,
    React.createElement('View', { style: styles.section },
      React.createElement('Text', { style: styles.sectionTitle }, 'Performance Metrics'),
      React.createElement('Text', { style: styles.metricText }, `Total Components: ${metrics.totalComponents}`),
      React.createElement('Text', { style: styles.metricText }, `Total Renders: ${metrics.totalRenders}`),
      React.createElement('Text', { style: styles.metricText }, `Avg Renders/Component: ${metrics.averageRendersPerComponent.toFixed(2)}`),
      React.createElement('Text', { style: styles.metricText }, `Most Rendered: ${metrics.mostRenderedComponent || 'None'}`)
    ),

    React.createElement('View', { style: styles.section },
      React.createElement('Text', { style: styles.sectionTitle }, 'Component Usage'),
      Object.entries(frequencies).map(([name, stats]) => 
        React.createElement('View', { key: name, style: styles.componentItem },
          React.createElement('Text', { style: styles.componentName }, name),
          React.createElement('Text', { style: styles.componentStats }, `${stats.renderCount} renders`)
        )
      )
    )
  );

  const renderHeatmap = () => React.createElement('View', { style: styles.section },
    React.createElement('Text', { style: styles.sectionTitle }, 'Render Intensity Heatmap'),
    heatmapData.map(({ componentName, intensity, renders }) => 
      React.createElement('View', { key: componentName, style: styles.heatmapItem },
        React.createElement('Text', { style: styles.heatmapName }, componentName),
        React.createElement('View', {
          style: [
            styles.intensityBar,
            {
              width: `${intensity * 100}%`,
              backgroundColor: intensity > 0.7 ? '#ff4444' : intensity > 0.4 ? '#ffaa00' : '#44ff44'
            }
          ]
        }),
        React.createElement('Text', { style: styles.intensityText }, renders)
      )
    )
  );

  const renderIssues = () => React.createElement('View', { style: styles.section },
    React.createElement('Text', { style: styles.sectionTitle }, 'Performance Issues'),
    issues.length === 0 ? 
      React.createElement('Text', { style: [styles.metricText, { color: '#44ff44' }] }, 'No issues detected! 🎉') :
      issues.map((issue, index) => 
        React.createElement('View', {
          key: index,
          style: [
            styles.issueItem,
            styles[`issue${issue.severity.charAt(0).toUpperCase() + issue.severity.slice(1)}`]
          ]
        },
          React.createElement('Text', {
            style: [
              styles.issueText,
              styles[`issueText${issue.severity.charAt(0).toUpperCase() + issue.severity.slice(1)}`]
            ]
          },
            React.createElement('Text', { style: { fontWeight: 'bold' } }, `${issue.component}:`),
            ` ${issue.message}`
          )
        )
      )
  );

  if (!visible) {
    return React.createElement('TouchableOpacity', {
      style: styles.fabButton,
      onPress: () => setVisible(true)
    },
      React.createElement('Text', { style: styles.fabText }, '📊')
    );
  }

  return React.createElement('Modal', {
    visible: visible,
    transparent: true,
    animationType: 'slide',
    onRequestClose: () => setVisible(false)
  },
    React.createElement('View', { style: styles.modalOverlay },
      React.createElement('View', { style: styles.modalContent },
        React.createElement('View', { style: styles.header },
          React.createElement('Text', { style: styles.headerTitle }, 'Component Usage Dashboard'),
          React.createElement('TouchableOpacity', {
            style: styles.closeButton,
            onPress: () => setVisible(false)
          },
            React.createElement('Text', { style: styles.closeButtonText }, '✕')
          )
        ),

        React.createElement('View', { style: styles.tabContainer },
          React.createElement('TouchableOpacity', {
            style: [styles.tabButton, activeTab === 'overview' ? styles.activeTab : styles.inactiveTab],
            onPress: () => setActiveTab('overview')
          },
            React.createElement('Text', { style: styles.tabText }, 'Overview')
          ),
          React.createElement('TouchableOpacity', {
            style: [styles.tabButton, activeTab === 'heatmap' ? styles.activeTab : styles.inactiveTab],
            onPress: () => setActiveTab('heatmap')
          },
            React.createElement('Text', { style: styles.tabText }, 'Heatmap')
          ),
          React.createElement('TouchableOpacity', {
            style: [styles.tabButton, activeTab === 'issues' ? styles.activeTab : styles.inactiveTab],
            onPress: () => setActiveTab('issues')
          },
            React.createElement('Text', { style: styles.tabText }, 'Issues')
          )
        ),

        React.createElement('ScrollView', { showsVerticalScrollIndicator: false },
          activeTab === 'overview' && renderOverview(),
          activeTab === 'heatmap' && renderHeatmap(),
          activeTab === 'issues' && renderIssues()
        ),

        React.createElement('View', { style: styles.exportContainer },
          React.createElement('TouchableOpacity', {
            style: [styles.exportButton, styles.exportButtonJSON],
            onPress: () => handleExport('json')
          },
            React.createElement('Text', { style: styles.exportButtonText }, 'Export JSON')
          ),
          React.createElement('TouchableOpacity', {
            style: [styles.exportButton, styles.exportButtonCSV],
            onPress: () => handleExport('csv')
          },
            React.createElement('Text', { style: styles.exportButtonText }, 'Export CSV')
          )
        )
      )
    )
  );
}
