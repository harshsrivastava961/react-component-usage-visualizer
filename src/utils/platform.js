// Platform detection utilities for React.js and React Native

// Detect if we're running in React Native
export function isReactNative() {
  try {
    // Check for React Native specific globals
    return typeof navigator !== 'undefined' && 
           navigator.product === 'ReactNative';
  } catch (e) {
    console.warn('Error detecting React Native environment:', e);
    return false;
  }
}

// Detect if we're running in a web browser
export function isWeb() {
  try {
    return typeof window !== 'undefined' && 
           typeof document !== 'undefined' && 
           !isReactNative();
  } catch (e) {
    console.warn('Error detecting web environment:', e);
    return false;
  }
}

// Get the current platform
export function getPlatform() {
  try {
    if (isReactNative()) {
      return 'react-native';
    } else if (isWeb()) {
      return 'web';
    } else {
      return 'unknown';
    }
  } catch (e) {
    console.warn('Error detecting platform:', e);
    return 'unknown';
  }
}

// Platform-specific style utilities
export function createPlatformStyles(webStyles, rnStyles) {
  const platform = getPlatform();
  
  if (platform === 'react-native') {
    return rnStyles;
  } else {
    return webStyles;
  }
}

// Platform-specific component creation
export function createPlatformComponent(Component, props, children) {
  const platform = getPlatform();
  
  if (platform === 'react-native') {
    // For React Native, we need to handle components differently
    return { Component, props, children };
  } else {
    // For web, we can use React.createElement
    return { Component, props, children };
  }
}

// Platform-specific export utilities
export function getExportMethod() {
  const platform = getPlatform();
  
  if (platform === 'react-native') {
    // React Native doesn't have Blob/URL.createObjectURL
    return 'console'; // Log to console instead
  } else {
    return 'download'; // Download file
  }
}

// Platform-specific storage
export function getStorageMethod() {
  const platform = getPlatform();
  
  if (platform === 'react-native') {
    // Use AsyncStorage or similar
    return 'async-storage';
  } else {
    // Use localStorage
    return 'local-storage';
  }
}
