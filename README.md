# Smart Inventory & Order Management System

A web application to manage products, stock levels, customer orders, and fulfillment workflows with strong validation and conflict handling.

This repository currently contains the backend service. The README is written as the implementation target for both backend and frontend so development stays aligned with your feature plan.

## Project Objective

Build a complete system where users can:

- Authenticate and access a dashboard
- Manage categories and products
- Create and manage orders
- Enforce stock safety rules
- Maintain a restock queue for low inventory
- Detect and prevent order conflicts
- Track business metrics and recent activity

## Core Features

### 1) Authentication

- User signup and login with Email + Password
- After successful login, user is redirected to Dashboard (frontend behavior)
- Demo Login button with pre-filled credentials (frontend behavior)

Suggested backend capabilities:

- Register endpoint
- Login endpoint returning access and refresh token
- Auth middleware for protected routes

### 2) Product & Category Setup

#### Categories

Users can create categories, for example:

- Electronics
- Grocery
- Clothing

Category fields:

- Name
- CreatedBy (optional for audit)
- Timestamps

#### Products

Users can add products manually with:

- Product Name
- Category
- Price
- Stock Quantity
- Minimum Stock Threshold

Product status values:

- Active
- Out of Stock

### 3) Order Management

Users can:

- Create new orders
- Update order status
- Cancel orders
- View orders by date or status

Each order includes:

- Customer Name
- Multiple product items
- Quantity per product
- Auto-calculated total price

Order status values:

- Pending
- Confirmed
- Shipped
- Delivered
- Cancelled

### 4) Stock Handling Rules

When placing an order:

- Stock is deducted automatically
- If requested quantity exceeds available stock, return warning:
  - Only X items available in stock
- Prevent order confirmation on insufficient stock
- If stock becomes 0, product status is updated to Out of Stock

### 5) Restock Queue (Low Stock Management)

When product stock goes below threshold:

- Product is automatically added to Restock Queue

Queue behavior:

- Sorted by lowest stock first
- Priority levels: High, Medium, Low

Users can:

- Restock item manually by updating stock
- Remove item from queue after restock

### 6) Conflict Detection

During order creation or update:

- Prevent duplicate product entries in same order
- Prevent ordering inactive products

Validation messages should include:

- This product is already added to the order.
- This product is currently unavailable.

### 7) Dashboard

Dashboard should display:

- Total Orders Today
- Pending vs Completed Orders
- Low Stock Items Count
- Revenue Today

Product summary examples:

- iPhone 13 — 3 left (Low Stock)
- T-Shirt — 20 available (OK)

### 8) Activity Log

Track latest 5 to 10 actions, for example:

- 10:15 AM — Order #1023 created by user
- 10:20 AM — Stock updated for iPhone 13
- 10:30 AM — Product Headphone added to Restock Queue
- 11:00 AM — Order #1023 marked as Shipped

## Bonus Features (Optional)

- Search and filter for products and orders
- Pagination for large datasets
- Simple analytics chart (orders or revenue)
- Role-based access: Admin and Manager

## Suggested Data Entities

- User
- Category
- Product
- Order
- OrderItem
- RestockQueueItem
- ActivityLog

## Suggested API Modules

- Auth
- Categories
- Products
- Orders
- Restock Queue
- Dashboard
- Activity Logs

## Current Backend Stack in This Repository

- Node.js
- TypeScript
- Express.js
- Prisma ORM
- MongoDB (configured in Prisma datasource)
- Zod (validation)
- JWT (authentication utility)

## Local Development Setup (Backend)

1. Install dependencies

   npm install

2. Configure environment variables in .env

3. Generate Prisma client

   npm run gen

4. Build project

   npm run build

5. Run in development mode

   npm run dev

6. Start compiled server

   npm run start

## Environment Variables

Define these in .env:

- NODE_ENV
- PORT
- DATABASE_URL
- PASSWORD_SALT
- JWT_SECRET
- EXPIRES_IN
- REFRESH_TOKEN_SECRET
- REFRESH_TOKEN_EXPIRES_IN
- RESET_PASS_TOKEN
- RESET_PASS_TOKEN_EXPIRES_IN
- EMAIL_SENDER_EMAIL
- EMAIL_SENDER_APP_PASS
- BACKEND_URL
- CORS_ORIGIN

## Delivery Requirements

Deployment must include:

- Frontend live URL
- Backend live URL
- Public GitHub repository
- This README with setup and feature documentation

## Submission Details

- Live URL (Frontend): TBD
- Live URL (Backend): TBD
- GitHub Repository: TBD

## Development Checklist

- [ ] Authentication with signup, login, and demo login support
- [ ] Category CRUD
- [ ] Product CRUD with stock threshold and status handling
- [ ] Order creation, status updates, cancellation, and filters
- [ ] Stock deduction and insufficient stock validation
- [ ] Restock queue auto-management with priorities
- [ ] Order conflict detection rules
- [ ] Dashboard metrics and summary cards
- [ ] Activity log tracking (latest 5 to 10)
- [ ] Bonus features (search, pagination, charts, roles)
- [ ] Frontend deployment
- [ ] Backend deployment
