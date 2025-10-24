# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.2] - 2025-10-24

### Fixed
- Removed all emojis from package for professional appearance
- Updated dashboard button text from emoji to "Analytics"
- Cleaned up README.md to remove all emoji icons
- Enhanced package for better professional presentation

## [1.0.1] - 2025-10-24

### Fixed
- Fixed webpack compilation issues with React Native imports
- Improved component name auto-detection in useComponentUsage hook
- Enhanced error handling and fallbacks for better stability
- Resolved "Unknown" component naming issues

### Improved
- Enhanced SEO optimization for better NPM discoverability
- Updated package description with performance-focused keywords
- Added comprehensive keywords for better search results
- Improved README with badges and better documentation structure
- Optimized package structure for publishing

### Changed
- Simplified UsageDashboardUniversal to avoid webpack issues
- Removed unnecessary files for cleaner package structure
- Enhanced license format and attribution

## [1.0.0] - 2025-01-27

### Added
- Initial release of react-component-usage-visualizer
- `useComponentUsage` hook for tracking component renders and prop changes
- `UsageDashboard` overlay component with live analytics
- Hook tracking utilities (`useEffectTracker`, `useMemoTracker`, `useStateTracker`)
- Analytics utilities for performance monitoring
- Heatmap visualization for render intensity
- Performance issue detection and warnings
- Export functionality (JSON and CSV formats)
- Comprehensive documentation and examples
- MIT license
