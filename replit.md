# Overview

This is a Hebrew RTL project management application called "מפת דרכים - פרויקטים 2025" (Roadmap - Projects 2025). It's built as a full-stack web application with a React frontend and Express backend, designed specifically for Hebrew-speaking development teams. The application provides advanced project management capabilities with native RTL support, modern UI components, real-time data management features, and comprehensive performance optimizations for handling 1000+ projects with virtual scrolling, caching, and intelligent data management.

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

- **Users table** with authentication fields and profile information
- **Projects table** with status tracking, progress, team members, and date management
- **Tasks table** linked to projects with priority, status, and assignment features
- **UUID primary keys** for all entities
- **JSONB fields** for flexible data like team member arrays
- **Timestamp tracking** for creation and update times

The schema supports:
- User management with optional profile fields
- Project lifecycle management with status progression
- Task assignment and priority management
- Team collaboration features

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

The project uses modern development practices with performance monitoring:

- **TypeScript** for type safety across frontend and backend
- **ESModule** format throughout the codebase
- **Development server** with hot module replacement via Vite
- **Build optimization** with separate client and server builds and bundle analysis
- **Environment-aware** configuration for development vs production
- **Performance Testing**: Dedicated dashboard for testing with large datasets
- **Monitoring Integration**: Real-time performance metrics and alerts