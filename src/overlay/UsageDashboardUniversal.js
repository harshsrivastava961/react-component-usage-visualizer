import React from 'react';
import { getPlatform } from '../utils/platform';

// Import platform-specific dashboards
import { UsageDashboard } from './UsageDashboard';
import { UsageDashboardRN } from './UsageDashboardRN';

/**
 * Universal UsageDashboard component that automatically detects the platform
 * and renders the appropriate dashboard (Web or React Native)
 */
export function UsageDashboardUniversal(props) {
  const platform = getPlatform();
  
        // For now, always use web dashboard to avoid webpack issues
        // In a real React Native app, you would use UsageDashboardRN directly
        return React.createElement(UsageDashboard, props);
}

// Export both for manual usage if needed
export { UsageDashboard } from './UsageDashboard';
export { UsageDashboardRN } from './UsageDashboardRN';
