# Category Implementation Flow

This document describes how the category module works in the Smart Inventory System backend.

## 1) Create Category

Request flow:

1. `POST /api/v1/categories`
2. Auth middleware verifies the requestor is `ADMIN` or `MANAGER`
3. Validation checks the category name
4. Service trims the name and checks for duplicates
5. Category is created with:
   - `name`
   - `createdById`
   - `isActive: true`
6. Activity log is written for audit tracking

## 2) List Categories

Request flow:

1. `GET /api/v1/categories`
2. Auth middleware verifies the requestor is `ADMIN` or `MANAGER`
3. Query validation parses search, pagination, and optional banned-category visibility
4. Service builds the Prisma filter:
   - search by name if `searchTerm` exists
   - hide banned categories by default
   - include banned categories only when `includeBanned=true`
5. Categories are returned with product counts and pagination metadata

## 3) Update Category Name

Request flow:

1. `PATCH /api/v1/categories/:id`
2. Auth middleware verifies the requestor is `ADMIN` or `MANAGER`
3. Params and body are validated
4. Service loads the category by id
5. Service blocks updates if the category is banned
6. Service checks whether the new name already exists
7. Category name is updated
8. Activity log is written

## 4) Delete Category

Request flow:

1. `DELETE /api/v1/categories/:id`
2. Auth middleware verifies the requestor can delete categories
3. Params are validated
4. Service loads the category and checks product count
5. If the category still has products, delete is blocked
6. If the category has no products, the record is deleted
7. Activity log is written

## 5) Ban Category By Admin

Request flow:

1. `PATCH /api/v1/categories/:id/ban`
2. Auth middleware verifies the requestor is `ADMIN`
3. Params are validated
4. Service loads the category
5. If already banned, the request is rejected
6. Category is soft-banned by setting `isActive = false`
7. Activity log is written

## 6) Category State Rules

- `isActive = true` means the category is usable
- `isActive = false` means the category is banned
- Banned categories do not appear in normal category lists
- Products cannot be created or reassigned into a banned category

## 7) Related Product Rules

Before creating or updating a product:

1. The product service checks whether the category exists
2. The product service checks whether the category is active
3. If the category is banned, product creation or reassignment is blocked

## 8) Suggested Flow Summary

Category lifecycle:

`Create -> List -> Update -> Ban or Delete`

Operational rule:

`Banned category -> hidden from normal use -> blocked in product workflows`
