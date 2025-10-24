// Analytics utilities for processing and analyzing component usage data

export function calculateRenderFrequency(usageData) {
  try {
    if (!usageData || typeof usageData !== 'object') {
      console.warn('Invalid usage data provided to calculateRenderFrequency');
      return {};
    }

    const components = Object.keys(usageData);
    const frequencies = {};
    
    components.forEach(componentName => {
      try {
        const data = usageData[componentName];
        if (!data || typeof data !== 'object') {
          console.warn(`Invalid data for component ${componentName}`);
          return;
        }

        const renderCount = typeof data.renders === 'number' ? data.renders : 0;
        const propChanges = typeof data.propChanges === 'number' ? data.propChanges : 0;
        
        frequencies[componentName] = {
          renderCount: Math.max(0, renderCount),
          propChanges: Math.max(0, propChanges),
          renderToPropRatio: propChanges > 0 ? renderCount / propChanges : 0,
          efficiency: propChanges > 0 ? Math.max(0, (renderCount - propChanges) / renderCount) : 1
        };
      } catch (error) {
        console.warn(`Error processing component ${componentName}:`, error);
        frequencies[componentName] = {
          renderCount: 0,
          propChanges: 0,
          renderToPropRatio: 0,
          efficiency: 1
        };
      }
    });
    
    return frequencies;
  } catch (error) {
    console.error('Error in calculateRenderFrequency:', error);
    return {};
  }
}

export function findUnusedComponents(usageData, importedComponents = []) {
  const usedComponents = Object.keys(usageData);
  const unused = importedComponents.filter(component => 
    !usedComponents.includes(component)
  );
  
  return unused;
}

export function generateHeatmapData(usageData) {
  const components = Object.keys(usageData);
  const maxRenders = Math.max(...components.map(name => usageData[name].renders || 0));
  
  return components.map(componentName => {
    const data = usageData[componentName];
    const intensity = maxRenders > 0 ? (data.renders || 0) / maxRenders : 0;
    
    return {
      componentName,
      intensity,
      renders: data.renders || 0,
      propChanges: data.propChanges || 0
    };
  });
}

export function analyzeRenderChain(usageData) {
  const components = Object.keys(usageData);
  const chains = [];
  
  components.forEach(componentName => {
    const data = usageData[componentName];
    const renderReasons = data.renderReasons || [];
    
    renderReasons.forEach((reason, index) => {
      if (index > 0) {
        const prevReason = renderReasons[index - 1];
        chains.push({
          component: componentName,
          trigger: prevReason.reason,
          timestamp: reason.timestamp,
          timeDiff: new Date(reason.timestamp) - new Date(prevReason.timestamp)
        });
      }
    });
  });
  
  return chains;
}

export function getPerformanceMetrics(usageData) {
  try {
    if (!usageData || typeof usageData !== 'object') {
      console.warn('Invalid usage data provided to getPerformanceMetrics');
      return {
        totalComponents: 0,
        totalRenders: 0,
        totalPropChanges: 0,
        averageRendersPerComponent: 0,
        mostRenderedComponent: null,
        leastRenderedComponent: null
      };
    }

    const components = Object.keys(usageData);
    const metrics = {
      totalComponents: components.length,
      totalRenders: 0,
      totalPropChanges: 0,
      averageRendersPerComponent: 0,
      mostRenderedComponent: null,
      leastRenderedComponent: null
    };
    
    let maxRenders = 0;
    let minRenders = Infinity;
    
    components.forEach(componentName => {
      try {
        const data = usageData[componentName];
        if (!data || typeof data !== 'object') {
          return;
        }

        const renders = typeof data.renders === 'number' ? Math.max(0, data.renders) : 0;
        const propChanges = typeof data.propChanges === 'number' ? Math.max(0, data.propChanges) : 0;
        
        metrics.totalRenders += renders;
        metrics.totalPropChanges += propChanges;
        
        if (renders > maxRenders) {
          maxRenders = renders;
          metrics.mostRenderedComponent = componentName;
        }
        
        if (renders < minRenders && renders > 0) {
          minRenders = renders;
          metrics.leastRenderedComponent = componentName;
        }
      } catch (error) {
        console.warn(`Error processing metrics for component ${componentName}:`, error);
      }
    });
    
    metrics.averageRendersPerComponent = components.length > 0 
      ? metrics.totalRenders / components.length 
      : 0;
    
    return metrics;
  } catch (error) {
    console.error('Error in getPerformanceMetrics:', error);
    return {
      totalComponents: 0,
      totalRenders: 0,
      totalPropChanges: 0,
      averageRendersPerComponent: 0,
      mostRenderedComponent: null,
      leastRenderedComponent: null
    };
  }
}

export function exportUsageData(usageData, format = 'json') {
  const data = {
    timestamp: new Date().toISOString(),
    usageData,
    analytics: {
      frequencies: calculateRenderFrequency(usageData),
      heatmap: generateHeatmapData(usageData),
      renderChains: analyzeRenderChain(usageData),
      performance: getPerformanceMetrics(usageData)
    }
  };
  
  if (format === 'json') {
    return JSON.stringify(data, null, 2);
  }
  
  if (format === 'csv') {
    const components = Object.keys(usageData);
    const headers = ['Component', 'Renders', 'Prop Changes', 'Last Render'];
    const rows = components.map(name => [
      name,
      usageData[name].renders || 0,
      usageData[name].propChanges || 0,
      usageData[name].lastRender || 'Never'
    ]);
    
    return [headers, ...rows].map(row => row.join(',')).join('\n');
  }
  
  return data;
}

export function detectPerformanceIssues(usageData) {
  const issues = [];
  const components = Object.keys(usageData);
  
  components.forEach(componentName => {
    const data = usageData[componentName];
    const renders = data.renders || 0;
    const propChanges = data.propChanges || 0;
    
    // High render count
    if (renders > 50) {
      issues.push({
        type: 'high-render-count',
        component: componentName,
        severity: 'warning',
        message: `${componentName} has rendered ${renders} times, which might indicate performance issues.`
      });
    }
    
    // High prop change ratio
    if (propChanges > 0 && renders / propChanges < 0.5) {
      issues.push({
        type: 'inefficient-renders',
        component: componentName,
        severity: 'error',
        message: `${componentName} has a high prop change to render ratio, suggesting unnecessary re-renders.`
      });
    }
    
    // No renders (unused component)
    if (renders === 0) {
      issues.push({
        type: 'unused-component',
        component: componentName,
        severity: 'info',
        message: `${componentName} appears to be unused.`
      });
    }
  });
  
  return issues;
}
