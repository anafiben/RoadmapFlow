# Overview

This is a Hebrew RTL project management application called "מפת דרכים - פרויקטים 2025" (Roadmap - Projects 2025). It's built as a full-stack web application with a React frontend and Express backend, designed specifically for Hebrew-speaking development teams. The application provides advanced project management capabilities with native RTL support, modern UI components, real-time data management features, comprehensive performance optimizations for handling 1000+ projects with virtual scrolling, caching, intelligent data management, enterprise-grade security features including authentication, authorization, audit logging, security monitoring, and now comprehensive collaboration features including real-time updates, user presence tracking, project sharing with permissions, export shareable links, change history logging, version comparison, bulk operations, and team workspaces.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture

The frontend uses a modern React-based stack with TypeScript and follows a component-driven architecture with advanced performance optimizations:

- **React 18** with TypeScript for type safety and modern React features
- **Vite** as the build tool and development server for fast development and optimized builds
- **TanStack Query** for server state management, caching, and synchronization
- **Wouter** as a lightweight client-side router
- **Zustand** for local state management with a centralized store pattern
- **Tailwind CSS** with custom RTL configurations for styling
- **Radix UI** components through shadcn/ui for accessible, customizable UI primitives

**Performance Features:**
- **React Window** for virtual scrolling of large project lists (1000+ items)
- **Web Workers** for heavy computations (filtering, searching, sorting)
- **IndexedDB** integration for client-side data persistence and caching
- **Lazy loading** with React.lazy and Suspense for code splitting
- **Request caching** and deduplication for optimal network usage
- **Performance monitoring** with real-time FPS, memory, and operation tracking
- **Intersection Observer** for efficient lazy loading of components

The frontend is structured with:
- `/pages` for route components including performance dashboard
- `/components/ui` for reusable UI components
- `/components/common` and `/components/roadmap` for feature-specific components
- `/components/performance` for virtualized lists, monitoring, and optimization components
- `/hooks` for custom React hooks including caching and performance utilities
- `/store` for Zustand state management
- `/utils` for utility functions including performance measurement tools
- `/styles` for custom CSS including RTL-specific styles
- `/workers` for Web Worker implementations
- `/db` for IndexedDB schema and management

## Backend Architecture

The backend follows a minimal Express.js architecture with TypeScript:

- **Express.js** server with middleware for JSON parsing and request logging
- **Modular routing** system with centralized route registration
- **Storage abstraction layer** with an interface-based approach allowing for different storage implementations
- **Memory storage** as the default implementation with plans for database integration
- **Development/production environment** handling with Vite integration for development

The backend structure includes:
- `/server/index.ts` as the main server entry point
- `/server/routes.ts` for API route definitions
- `/server/storage.ts` for data persistence abstraction
- `/server/vite.ts` for development server integration

## Database Design

The application uses Drizzle ORM with PostgreSQL:

- **Users table** with authentication fields, profile information, and security features
- **Projects table** with status tracking, progress, team members, and date management
- **Tasks table** linked to projects with priority, status, and assignment features
- **Audit logs table** for tracking all user actions and system events
- **Security events table** for monitoring suspicious activities and security incidents
- **Sessions table** for secure session management with PostgreSQL storage
- **UUID primary keys** for all entities
- **JSONB fields** for flexible data like team member arrays and event details
- **Timestamp tracking** for creation and update times
- **Security fields** for failed login attempts, account locking, and role-based access

The schema supports:
- User management with role-based permissions (admin, user, viewer)
- Project lifecycle management with ownership and access controls
- Task assignment and priority management with user permissions
- Team collaboration features with security boundaries
- Comprehensive audit trail for compliance and monitoring
- Security event tracking for threat detection and response

## RTL and Internationalization

The application is specifically designed for Hebrew RTL layout:

- **HTML direction** set to RTL at the document level
- **Custom RTL utility classes** for consistent right-to-left styling
- **Hebrew font support** with Rubik and Heebo font families
- **RTL-aware component layouts** with proper text alignment and spacing
- **Utility functions** for Hebrew status text translations and color mappings

## Component Architecture

The UI follows a layered component approach:

- **Base UI components** from Radix UI with Tailwind styling
- **Feature-specific components** for project management functionality
- **Layout components** for consistent page structure
- **Custom hooks** for data fetching and state management
- **Utility components** for common patterns like cards, forms, and navigation

## Performance Architecture

The application is optimized for handling large datasets (1000+ projects) through multiple optimization layers:

**Client-Side Performance:**
- **Virtual Scrolling**: React Window implementation for rendering only visible items
- **Pagination**: Server-side and client-side pagination with configurable page sizes
- **Lazy Loading**: Progressive component loading with Intersection Observer
- **Bundle Splitting**: Route-based and component-based code splitting
- **Memory Management**: LRU cache implementation with automatic cleanup
- **Request Optimization**: Debouncing, throttling, and deduplication

**Data Management:**
- **IndexedDB Storage**: Client-side database for offline capabilities and large data caching
- **Multi-layer Caching**: Memory cache → Query cache → IndexedDB cache hierarchy
- **Background Sync**: Intelligent data synchronization with conflict resolution
- **Performance Monitoring**: Real-time metrics collection and analysis

**Web Workers:**
- **Project Processing**: Filtering, searching, and sorting operations moved to background threads
- **Batch Processing**: Efficient handling of large data operations
- **Cache Management**: Background cache cleanup and optimization

## Development Workflow

The project uses modern development practices with performance monitoring and security:

- **TypeScript** for type safety across frontend and backend
- **ESModule** format throughout the codebase
- **Development server** with hot module replacement via Vite
- **Build optimization** with separate client and server builds and bundle analysis
- **Environment-aware** configuration for development vs production
- **Performance Testing**: Dedicated dashboard for testing with large datasets
- **Monitoring Integration**: Real-time performance metrics and alerts
- **Security Testing**: Comprehensive security dashboard for monitoring threats
- **Authentication Flow**: Replit Auth integration with session management
- **Authorization System**: Role-based permissions with route-level protection

## Security Architecture

The application implements enterprise-grade security features:

**Authentication & Authorization:**
- **Replit Auth Integration**: Secure OpenID Connect authentication
- **Role-Based Access Control**: Admin, User, and Viewer roles with specific permissions
- **Session Management**: Secure session storage with PostgreSQL and automatic timeout
- **Permission System**: Fine-grained permissions for read, write, delete, and admin operations

**Security Monitoring:**
- **Audit Logging**: Comprehensive tracking of all user actions and system events
- **Security Events**: Real-time monitoring of suspicious activities and threats
- **Security Dashboard**: Admin interface for monitoring security status and events
- **Session Timeout**: Automatic session expiration with warning system

**Input Security:**
- **Input Sanitization**: Server-side and client-side XSS prevention with DOMPurify
- **SQL Injection Protection**: Parameterized queries with Drizzle ORM
- **Rate Limiting**: IP-based rate limiting for API endpoints
- **CSRF Protection**: Secure headers and origin validation

**Data Protection:**
- **Secure Headers**: Helmet.js for security headers including CSP
- **Data Validation**: Zod schema validation for all API inputs
- **Error Handling**: Safe error messages that don't leak sensitive information
- **Account Security**: Failed login attempt tracking and account locking

## Testing Architecture

The application includes comprehensive automated testing infrastructure:

**Testing Framework:**
- **Vitest**: Modern testing framework with jsdom environment
- **React Testing Library**: Component testing with user-centric approach
- **Jest DOM**: Additional matchers for DOM element testing
- **TypeScript Support**: Full type safety in test files

**Test Categories:**
- **Unit Tests**: Store actions, utility functions, validation logic
- **Component Tests**: UI component behavior and rendering
- **Integration Tests**: Feature workflows and user interactions
- **Edge Case Tests**: Boundary conditions and error scenarios
- **Bilingual Tests**: Hebrew/English language switching functionality
- **Performance Tests**: Large dataset handling and optimization validation

**Test Coverage:**
- **Store Management**: Project CRUD operations, filters, language/theme switching
- **Date Utilities**: Hebrew/English date formatting, validation, edge cases
- **Validation Functions**: Data sanitization, special character handling, JSON import
- **Language Utilities**: RTL/LTR detection, Hebrew text validation, mixed content
- **Accessibility Testing**: WCAG compliance, keyboard navigation, screen reader support
- **Security Testing**: Input validation, XSS prevention, data sanitization

**Test Data Management:**
- **Mock Data**: Realistic project data with Hebrew/English content
- **Edge Cases**: Extreme values, corrupted data, invalid inputs
- **Test Utilities**: Helper functions for common test scenarios
- **Data TestIDs**: Strategic test identifiers for reliable element selection