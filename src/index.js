// Main exports for react-component-usage-visualizer

// Core hooks
export { 
  useComponentUsage,
  useHookTracker,
  useEffectTracker,
  useMemoTracker,
  useStateTracker,
  getGlobalUsageData,
  clearUsageData
} from './hooks/useComponentUsage';

// Dashboard components (platform-aware)
export { UsageDashboardUniversal as UsageDashboard } from './overlay/UsageDashboardUniversal.js';
export { UsageDashboard as UsageDashboardWeb } from './overlay/UsageDashboard.js';
export { UsageDashboardRN as UsageDashboardRN } from './overlay/UsageDashboardRN.js';

// Analytics utilities
export {
  calculateRenderFrequency,
  findUnusedComponents,
  generateHeatmapData,
  analyzeRenderChain,
  getPerformanceMetrics,
  exportUsageData,
  detectPerformanceIssues
} from './utils/analytics';

// Platform utilities
export {
  isReactNative,
  isWeb,
  getPlatform,
  createPlatformStyles,
  createPlatformComponent,
  getExportMethod,
  getStorageMethod
} from './utils/platform';
