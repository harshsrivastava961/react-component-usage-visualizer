import { useEffect, useRef, useMemo } from "react";

// Global store for usage data
let usageData = {};
let hookActivity = {};
let renderReasons = {};

// Track component renders and prop changes
export function useComponentUsage(componentName = null) {
  const renderCount = useRef(0);
  const propChangeCount = useRef(0);

  // Auto-detect component name if not provided
  const getComponentName = () => {
    if (componentName && typeof componentName === 'string' && componentName.trim()) {
      return componentName.trim();
    }
    
    // Try to get component name from React DevTools or stack trace
    try {
      const error = new Error();
      const stack = error.stack;
      if (stack) {
        // Look for function names in the stack trace
        const matches = stack.match(/at\s+(\w+)\s+\(/g);
        if (matches && matches.length > 0) {
          const functionName = matches[0].replace(/at\s+/, '').replace(/\s+\(/, '');
          if (functionName && functionName !== 'useComponentUsage') {
            return functionName;
          }
        }
      }
    } catch (e) {
      // Fallback if stack trace parsing fails
    }
    
    // Final fallback
    return "AnonymousComponent";
  };

  const safeComponentName = getComponentName();

  // Initialize component data if not exists
  try {
    if (!usageData[safeComponentName]) {
      usageData[safeComponentName] = {
        renders: 0,
        propChanges: 0,
        hookTriggers: [],
        lastRender: null,
        renderReasons: []
      };
    }
  } catch (error) {
    console.warn('Error initializing component data:', error);
  }

  // Track render - this runs on every render
  useEffect(() => {
    try {
      renderCount.current++;
      usageData[safeComponentName].renders = renderCount.current;
      usageData[safeComponentName].lastRender = new Date().toISOString();
      
      // Determine render reason
      const reason = determineRenderReason(safeComponentName, null);
      usageData[safeComponentName].renderReasons.push({
        timestamp: new Date().toISOString(),
        reason: reason
      });
    } catch (error) {
      console.warn('Error tracking render:', error);
    }
  });

  // Track hook activity
  const trackHookActivity = (hookName, dependencies) => {
    if (!hookActivity[safeComponentName]) {
      hookActivity[safeComponentName] = [];
    }
    
    hookActivity[safeComponentName].push({
      hookName,
      dependencies,
      timestamp: new Date().toISOString()
    });
    
    usageData[safeComponentName].hookTriggers = hookActivity[safeComponentName];
  };

  // Memoized analytics data
  const analytics = useMemo(() => ({
    componentName,
    renderCount: renderCount.current,
    propChangeCount: propChangeCount.current,
    hookTriggers: usageData[safeComponentName]?.hookTriggers || [],
    lastRender: usageData[safeComponentName]?.lastRender,
    renderReasons: usageData[safeComponentName]?.renderReasons || []
  }), [componentName, renderCount.current, propChangeCount.current]);

  return {
    analytics,
    trackHookActivity,
    getUsageData: () => usageData,
    getHookActivity: () => hookActivity
  };
}

// Determine why a component rendered
function determineRenderReason(componentName, prevProps) {
  if (!prevProps) return "initial-render";
  
  // This is a simplified version - in a real implementation,
  // you'd compare props, context, state changes, etc.
  return "prop-change";
}

// Hook for tracking specific hook usage
export function useHookTracker(hookName, dependencies = [], componentName = null) {
  const { trackHookActivity } = useComponentUsage(componentName);
  
  useEffect(() => {
    trackHookActivity(hookName, dependencies);
  }, dependencies);
}

// Hook for tracking useEffect specifically
export function useEffectTracker(dependencies = [], componentName = null) {
  useHookTracker("useEffect", dependencies, componentName);
}

// Hook for tracking useMemo specifically
export function useMemoTracker(dependencies = [], componentName = null) {
  useHookTracker("useMemo", dependencies, componentName);
}

// Hook for tracking useState specifically
export function useStateTracker(componentName = null) {
  useHookTracker("useState", [], componentName);
}

// Get all usage data
export function getGlobalUsageData() {
  return {
    components: usageData,
    hooks: hookActivity,
    renderReasons
  };
}

// Utility function to get a better component name
export function getComponentName(component) {
  if (!component) return "AnonymousComponent";
  
  // If it's a React component, try to get its displayName or name
  if (component.displayName) {
    return component.displayName;
  }
  
  if (component.name) {
    return component.name;
  }
  
  // If it's a string, use it directly
  if (typeof component === 'string') {
    return component;
  }
  
  return "AnonymousComponent";
}

// Clear usage data (useful for testing)
export function clearUsageData() {
  usageData = {};
  hookActivity = {};
  renderReasons = {};
}
