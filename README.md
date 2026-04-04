# Smart Inventory System Backend

Backend API for an inventory, order, and operations workflow platform. The service manages authentication, users, products, categories, orders, stock safety rules, restock queue automation, analytics, and activity tracking.

This repository contains the backend only. A frontend client (web/mobile) can consume these APIs.

## 1. Project Overview

Smart Inventory System is built to help teams control stock, process orders safely, and make operational decisions from real-time data.

It solves common inventory issues in growing businesses:

- Manual stock updates causing mismatch and overselling
- No low-stock warning process
- Missing traceability of operational actions
- Weak role control for business-critical operations
- Limited visibility into daily performance and revenue

### Brief Description

The backend exposes role-protected REST APIs that:

- Authenticate and manage admins/managers
- Handle product/category lifecycle
- Create and process orders with stock deduction and recovery rules
- Auto-manage a prioritized restock queue
- Generate dashboard and analytics data
- Record key activities for auditability

## 2. Problem Statement

Operations teams often run inventory and orders in spreadsheets or disconnected tools. This creates delay, human error, and business risk.

Without automated stock validation and centralized workflow:

- Orders can be created for unavailable items
- Low-stock products are discovered too late
- Returned/cancelled orders do not consistently restore stock
- Team members cannot quickly identify bottlenecks or KPI trends

## 3. Solution Overview

This backend provides a single source of truth for inventory and fulfillment.

Core solution strategies:

- Strong input validation using Zod schemas
- Role-based route protection with JWT middleware
- Transaction-based order creation/cancellation stock consistency
- Automatic restock queue synchronization based on threshold rules
- Activity logs for transparency and traceability
- Aggregated analytics for admins and operational snapshots for managers

## 4. How the Application Works

### High-Level Operational Flow

1. User creates account (or admin creates manager account)
2. OTP verification and approval flow is completed
3. User logs in and receives access/refresh tokens
4. Authorized user creates categories and products
5. Order is created with stock validation and deduction
6. Restock queue updates automatically when stock drops below threshold
7. Status updates and cancellations maintain stock integrity
8. Dashboard/analytics endpoints expose business insights
9. Activity logs track major events across the system

### System Flow Diagram

```mermaid
flowchart TD
   A[Client App] --> B[Express API]
   B --> C[Auth Middleware JWT + Role]
   C --> D[Module Routes]
   D --> E[Service Layer]
   E --> F[Prisma ORM]
   F --> G[(MongoDB)]

   E --> H[Activity Log]
   E --> I[Restock Queue Sync]
   E --> J[Analytics Aggregation]

   B --> K[Global Error Handler]
```

### Request Lifecycle (Backend)

1. Request enters Express with Helmet, CORS, body parsers
2. Response-time middleware logs performance category
3. Route-level auth verifies token and role when required
4. Controller validates payload and delegates to service
5. Service applies business rules and DB operations (Prisma)
6. Standard response envelope is returned: success, message, meta, data
7. Errors are normalized by global error middleware

## 5. What Problem It Solves for Users

### For Admins

- Control manager accounts and approvals
- Monitor overall performance and growth indicators
- Reduce operational risk with centralized governance

### For Managers/Operations Teams

- Process orders confidently with stock safeguards
- Get early low-stock alerts and prioritized restock tasks
- Track actions and order timeline history
- View daily metrics without manual reporting

### Business Impact

- Fewer stock-related order failures
- Faster order processing decisions
- Improved auditability and accountability
- Better inventory planning through analytics

## 6. Technologies Used

### Core Stack

- Node.js
- TypeScript
- Express 5
- Prisma ORM
- MongoDB

### Security and Validation

- JWT (access + refresh + reset token flows)
- Zod validation
- Helmet
- CORS policy management

### Utilities and Tooling

- bcryptjs for password hashing
- Nodemailer for OTP and account notification emails
- Winston + daily rotate file transports for logging
- TSX for development runtime

## 7. Feature Coverage (Implemented)

### Authentication & User Management

- Signup with OTP email verification
- Login with access/refresh token issuance
- Refresh token endpoint
- Forgot password + OTP + reset token flow
- Demo login and auto-demo-account bootstrap on server start
- Admin user approval, restriction toggle, manager creation, soft-delete
- Profile endpoint for logged-in user

### Category Management

- Create, list (with pagination/search), update, delete
- Category details with product summary
- Admin-only category ban workflow

### Product Management

- Create/list/details/update/deactivate
- Stock restock endpoint
- Category validity checks (blocked if banned)
- Automatic product status transitions (ACTIVE/OUT_OF_STOCK)

### Order Management

- Create order with duplicate-item prevention
- Product availability and stock quantity validation
- Automatic stock deduction on create
- Status updates (including delivered timestamp)
- Cancellation with stock rollback
- Detailed order timeline (from logs + system reconstruction)

### Restock Queue

- Automatic enqueue/dequeue via stock-threshold logic
- Dynamic priority assignment: HIGH/MEDIUM/LOW
- Queue listing with filtering/pagination
- Manual resolve or direct restock from queue item

### Dashboard, Analytics, Activity

- Dashboard summary: orders, revenue, low stock, product snapshot
- Admin analytics dashboard (summary, revenue, fulfillment, performance)
- Manager analytics dashboard (today metrics, low stock, activities)
- Recent activity logs (role-aware visibility)

## 8. API Modules and Base Routes

Base prefix: /api/v1

- /auth
  - signup, login, refresh-token, OTP flows, user admin actions, profile
- /categories
  - category lifecycle and details
- /products
  - product lifecycle, restock, deactivation
- /orders
  - create/list/details/status update/cancel
- /restock-queue
  - queue list, resolve, restock from queue
- /dashboard
  - operational summary
- /analytics
  - admin and manager analytics dashboards
- /activity-logs
  - recent activity feed
- /health
  - service health information

## 9. Data Model Overview

Main Prisma models:

- User
- Category
- Product
- Order
- OrderItem
- RestockQueue
- ActivityLog

Key enums:

- UserRole: ADMIN, MANAGER
- ProductStatus: ACTIVE, OUT_OF_STOCK
- OrderStatus: PENDING, CONFIRMED, SHIPPED, DELIVERED, CANCELLED
- RestockPriority: HIGH, MEDIUM, LOW
- RestockQueueStatus: OPEN, CLOSED

## 10. Project Structure

### Backend Structure (This Repository)

```text
src/
   app/
      middlewares/           # auth, global error handling
      modules/
         user/                # auth + account lifecycle + role management
         category/            # category CRUD + details + ban logic
         product/             # product CRUD + stock operations
         order/               # order lifecycle + stock transaction rules
         restockQueue/        # queue operations + restock orchestration
         dashboard/           # operational dashboard summary
         analytics/           # admin and manager analytics
         activityLog/         # activity feed and log utilities
      routes/                # top-level route registry
   config/                  # environment config mapping
   constants/               # reusable constants (e.g., pagination)
   errors/                  # API error types and Prisma/Zod adapters
   helpers/
      email_sender/          # nodemailer setup
      file_uploader/         # upload/filter helpers (future/optional use)
   interfaces/              # shared type declarations
   lib/                     # prisma client singleton and type helpers
   shared/                  # catchAsync, response formatter, email templates
   utils/                   # jwt, otp, hashing, pagination, logger, swagger stub
   app.ts                   # express app setup
   server.ts                # DB connect, demo bootstrap, server start
prisma/
   schema.prisma            # MongoDB schema + enums + indexes
logs/                      # optional rotated logs (when enabled)
```

### Code Structure by Responsibility

- Route layer
  - Defines endpoint paths and role guards
- Controller layer
  - Parses/validates requests and shapes API responses
- Service layer
  - Contains business rules and database operations
- Utility/shared layer
  - Reusable helpers for tokens, hashing, pagination, logging, email

### Frontend Structure (Companion App Guidance)

This repository does not include frontend source code. For full system implementation, a frontend app should consume these APIs.

Recommended frontend structure:

```text
frontend/
   src/
      app/ or pages/         # route views (login, dashboard, inventory, orders)
      components/            # shared UI components
      modules/
         auth/                # login, signup, OTP, refresh handling
         dashboard/           # KPI cards, charts, summaries
         products/            # product list/forms/restock actions
         categories/          # category management pages
         orders/              # order creation and status workflow
         restockQueue/        # queue operations and alerts
         activity/            # recent actions feed
      services/              # API clients (axios/fetch wrappers)
      store/                 # state management (if used)
      utils/                 # tokens, formatters, guards
```

## 11. Local Development Setup

### Prerequisites

- Node.js 18+
- npm
- MongoDB connection string

### Installation

1. Install dependencies

```bash
npm install
```

2. Create .env file and add required variables (see below)

3. Generate Prisma client

```bash
npm run gen
```

4. Push Prisma schema to database

```bash
npm run push
```

5. Start development server

```bash
npm run dev
```

6. Build for production

```bash
npm run build
```

7. Run compiled server

```bash
npm run start
```

## 12. Environment Variables

Create a .env file with the following values:

- NODE_ENV
- PORT
- DATABASE_URL
- CORS_ORIGIN
- BACKEND_URL
- PASSWORD_SALT

- JWT_SECRET
- EXPIRES_IN
- REFRESH_TOKEN_SECRET
- REFRESH_TOKEN_EXPIRES_IN
- RESET_PASS_TOKEN
- RESET_PASS_TOKEN_EXPIRES_IN

- EMAIL_SENDER_EMAIL
- EMAIL_SENDER_APP_PASS

- DEMO_USER_EMAIL
- DEMO_USER_PASSWORD
- DEMO_ADMIN_EMAIL
- DEMO_ADMIN_PASSWORD

- ENABLE_FILE_LOGGING (optional)
- SERVICE_NAME (optional)

## 13. NPM Scripts

- npm run dev - Start development server with watch mode
- npm run build - Compile TypeScript into dist
- npm run start - Start compiled server
- npm run gen - Generate Prisma client
- npm run push - Push Prisma schema to database

## 14. Deployment Notes

- Vercel config targets dist/server.js
- Build step must run before deployment route target is valid
- In serverless environments, file logging should remain disabled
- Ensure all auth/email/database env vars are configured in deployment settings

## 15. Current Limitations and Next Improvements

- Swagger setup function exists but OpenAPI documentation is not yet implemented
- Automated tests are not currently configured in package scripts
- Frontend codebase is external to this repository

Recommended next steps:

- Add OpenAPI/Swagger documentation
- Add integration and service-level tests
- Add CI checks for lint, typecheck, and test automation

## 16. License

ISC
