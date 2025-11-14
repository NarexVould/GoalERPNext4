# Construction ERP System

## Overview

A comprehensive Enterprise Resource Planning (ERP) system designed specifically for construction companies. The system provides integrated management of projects, inventory, purchasing, ready-mix concrete operations, fleet tracking, and human resources. Built with bilingual support (Arabic/English) with full RTL (Right-to-Left) support for Arabic interfaces.

The system is tailored for construction industry workflows including:
- Project and task management with photo documentation and daily reports
- Material inventory and warehouse management
- Purchase order processing and supplier management
- Advanced ready-mix concrete batch and dispatch operations
- GPS-enabled fleet tracking for delivery trucks
- HR management with attendance tracking and payroll processing

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Routing**
- React 18 with TypeScript for type-safe component development
- Wouter for lightweight client-side routing (instead of React Router)
- Component-based architecture with reusable UI elements

**State Management**
- TanStack Query (React Query) for server state management, data fetching, and caching
- React Context API for global state (Language, Theme)
- No Redux or other complex state management - keeps it simple

**UI Component System**
- Shadcn UI component library (Radix UI primitives with Tailwind styling)
- Consistent "New York" style variant across all components
- Custom design tokens defined in Tailwind config for theming

**Internationalization (i18n)**
- Custom implementation (not using i18next library)
- LanguageContext provides translation function and language switching
- Supports Arabic (RTL) and English (LTR) with automatic direction switching
- Translation strings centralized in `/client/src/lib/i18n.ts`

**Styling Approach**
- Tailwind CSS for utility-first styling
- CSS custom properties for theme variables (light/dark mode support)
- Design system follows enterprise construction industry patterns (see design_guidelines.md)
- Professional construction blue color scheme with neutral grays

### Backend Architecture

**Server Framework**
- Express.js with TypeScript for REST API
- Session-based authentication using Passport.js with LocalStrategy
- Session storage using express-session (configured for PostgreSQL with connect-pg-simple)

**API Design Pattern**
- RESTful endpoints organized by resource type
- Centralized route registration in `/server/routes.ts`
- Authentication middleware protects all routes except `/api/auth/*`
- Validation using Zod schemas from shared schema definitions

**Database Layer**
- Drizzle ORM for type-safe database operations
- Schema-first approach with TypeScript types generated from Drizzle schema
- Database abstraction through storage layer (`/server/storage.ts`)
- Migration system using Drizzle Kit

**Business Logic Organization**
- Storage layer handles all database queries (separation of concerns)
- Route handlers validate input and call storage methods
- Shared validation schemas between frontend and backend via `/shared/schema.ts`

### Data Storage Solutions

**Database System**
- PostgreSQL as primary database (Neon serverless or standard PostgreSQL)
- Connection pooling for production deployments
- Fallback detection: Neon for production, standard PostgreSQL for Replit Helium

**Schema Design**
- Comprehensive relational model covering all construction business domains
- Enums for status fields (project_status, task_status, purchase_status, etc.)
- Foreign key relationships maintaining referential integrity
- Key entities:
  - Users (role-based access: admin, project_manager, dispatcher, driver, etc.)
  - Projects → Tasks → Daily Reports → Photos
  - Items → Warehouses → Stock Movements
  - Suppliers → Purchase Orders → Purchase Order Items
  - Trucks → Concrete Orders → Batches → Dispatches
  - Workers → Job Positions → Attendance → Payroll Records

**Data Validation**
- Drizzle-Zod integration generates Zod schemas from database schema
- Insert schemas validate data before database operations
- Type safety from database to API to frontend

### Authentication & Authorization

**Authentication Mechanism**
- Session-based authentication (not JWT)
- Passport.js LocalStrategy with bcrypt password hashing
- Sessions stored server-side with secure cookies
- User serialization/deserialization via Passport

**Authorization Strategy**
- Role-based access control (RBAC) via user.role enum
- Roles: admin, project_manager, inventory_manager, dispatcher, driver, supplier, accountant
- Middleware checks authentication on all non-auth routes
- Future enhancement: permission checks per role (currently relies on role enum only)

**Security Considerations**
- Password hashing with bcryptjs (salt rounds: 10)
- Session secret from environment variable
- Secure cookies in production (HTTPS only)
- Account activation status checked during login

## External Dependencies

### Third-Party Services

**Database Provider**
- Neon PostgreSQL (serverless PostgreSQL)
- Alternative: Standard PostgreSQL via pg library (Replit Helium or other providers)
- Configuration via DATABASE_URL environment variable

**Session Management**
- Express-session for session handling
- Connect-pg-simple for PostgreSQL session storage (production)
- Session data persisted in database for scalability

### External APIs & Integrations

**GPS Tracking**
- GPS log storage designed in schema (`gps_logs` table)
- Real-time location tracking for dispatch/fleet management
- Architecture ready for WebSocket integration (not yet implemented)

**Future Integration Points**
- Excel import/export for HR attendance (XLSX library already included)
- PDF generation for reports (not yet implemented)
- Real-time dispatch notifications (WebSocket infrastructure pending)

### Key NPM Dependencies

**Core Runtime**
- React 18 + React DOM
- Express.js 
- TypeScript (full-stack type safety)

**Database & ORM**
- Drizzle ORM + Drizzle Kit
- @neondatabase/serverless (Neon client)
- pg + @types/pg (PostgreSQL client)
- better-sqlite3 (development fallback option)

**UI & Styling**
- Tailwind CSS + PostCSS + Autoprefixer
- Radix UI primitives (20+ components)
- Lucide React (icon library)
- Class Variance Authority (component variant styling)

**Forms & Validation**
- React Hook Form
- Zod + @hookform/resolvers
- Drizzle-Zod (schema generation)

**Build Tools**
- Vite (frontend build + dev server)
- esbuild (backend bundling)
- tsx (TypeScript execution for Node)

**Authentication**
- Passport.js + passport-local
- bcryptjs (password hashing)
- express-session

**Development Tools**
- @replit/vite-plugin-runtime-error-modal
- @replit/vite-plugin-cartographer (Replit-specific)

### Environment Configuration

**Required Environment Variables**
- `DATABASE_URL`: PostgreSQL connection string (Neon or standard)
- `SESSION_SECRET`: Secret key for session encryption
- `NODE_ENV`: development | production

**Database Setup**
- Drizzle configuration in `drizzle.config.ts`
- Migrations stored in `/migrations` directory
- Schema definition in `/shared/schema.ts`
- Push schema changes: `npm run db:push`