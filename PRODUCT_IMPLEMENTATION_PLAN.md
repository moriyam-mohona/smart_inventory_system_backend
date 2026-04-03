# Product Implementation Plan

This plan defines how to implement and evolve the Product module in Smart Inventory System with clear phases, ownership boundaries, and validation rules.

## 1. Goal

Build a reliable Product API that supports:

1. Product creation and updates
2. Inventory-aware status transitions
3. Category-safe assignment rules
4. Restock workflow integration
5. Search, filtering, and pagination
6. Audit logging for product events

## 2. Scope

### In Scope

1. Product CRUD-related operations already present in backend flow:
   - Create product
   - List products
   - Update product
   - Restock product
2. Category and stock consistency checks
3. Restock queue sync after stock or threshold changes
4. Activity logs for product lifecycle changes

### Out of Scope (for this phase)

1. Product image upload and CDN support
2. Bulk CSV import/export
3. Multi-warehouse inventory
4. Pricing history timeline

## 3. Current API Endpoints

1. `GET /api/v1/products`
2. `POST /api/v1/products`
3. `PATCH /api/v1/products/:id`
4. `PATCH /api/v1/products/:id/restock`

Access control:

1. `ADMIN` and `MANAGER` can access all current product endpoints

## 4. Data Model and Rules

Product fields:

1. `name`
2. `categoryId`
3. `price`
4. `stockQuantity`
5. `minStockThreshold`
6. `status` (`ACTIVE` or `OUT_OF_STOCK`)
7. `isActive`
8. `sku`
9. `createdById`

Business rules:

1. Category must exist before creating or moving a product
2. Product cannot be created under a banned category
3. Product cannot be reassigned to a banned category
4. If stock becomes `0` or below, status must be `OUT_OF_STOCK`
5. On restock above `0`, status should become `ACTIVE`
6. Every stock/threshold update must synchronize restock queue state

## 5. Phase-by-Phase Plan

## Phase 1: Stabilize Core Product Flows

Deliverables:

1. Keep create/list/update/restock endpoints stable and documented
2. Ensure all validation is centralized in product validation schema
3. Ensure all service checks return clear API errors
4. Confirm pagination and sorting defaults are consistent

Acceptance criteria:

1. All product endpoints compile and run successfully
2. Invalid IDs, invalid category IDs, and invalid values fail with clear messages
3. List endpoint returns `meta` and `data`

## Phase 2: Strengthen Inventory and Status Logic

Deliverables:

1. Explicit status transition rules documented and tested
2. Update flow ensures status and stock are always aligned
3. Restock flow logs previous and current stock in activity metadata

Acceptance criteria:

1. No product can remain `ACTIVE` with stock `0`
2. Restock updates queue behavior consistently
3. Product status changes create audit logs

## Phase 3: Product Details and Management Extensions

Deliverables:

1. Add `GET /api/v1/products/:id` for full product details
2. Add optional soft-delete/deactivate endpoint for product lifecycle control
3. Add product-level summary fields for low-stock visibility

Acceptance criteria:

1. Details endpoint returns category + creator + key inventory indicators
2. Deactivated products are hidden from order creation logic
3. API contract remains backward compatible for existing clients

## Phase 4: Operational Quality

Deliverables:

1. Add integration tests for create/update/restock error paths
2. Add route-level API documentation examples
3. Add monitoring checklist for stock update anomalies

Acceptance criteria:

1. Test coverage includes success + failure paths
2. Common operational failures are detectable from logs
3. Rollout checklist and rollback steps are documented

## 6. Validation Plan

Validation rules to keep/enforce:

1. `name` minimum and maximum length
2. `price > 0`
3. `stockQuantity >= 0`
4. `minStockThreshold >= 1`
5. `categoryId` and route `id` must be valid ObjectId format
6. Enum values only for `status`

## 7. Error Handling Plan

Standardized failures:

1. `404` for missing product/category
2. `400` for banned category assignments and invalid inventory transitions
3. `409` for uniqueness conflicts (example: duplicate SKU if enforced)
4. Validation errors from schema parser should return field-level messages

## 8. Activity Logging Plan

Events to record:

1. Product created
2. Product updated
3. Product status changed
4. Stock updated (with previous/current stock metadata)

Log requirements:

1. Include actor user id
2. Include product id
3. Include meaningful message text for admin audit

## 9. Test Matrix (Minimum)

1. Create product with valid payload
2. Create product in banned category should fail
3. Update product with new category and valid stock
4. Update product to banned category should fail
5. Restock to zero sets `OUT_OF_STOCK`
6. Restock above zero sets `ACTIVE`
7. Product list filter by status
8. Product list filter by categoryId
9. Search by name and SKU
10. Pagination returns consistent meta

## 10. Rollout Checklist

1. Run schema checks and type build
2. Validate endpoint behavior in API testing collection
3. Verify restock queue sync effects after updates
4. Verify activity logs for all product mutation endpoints
5. Deploy to staging and run smoke test
6. Deploy to production with monitoring enabled

## 11. Next Recommended Product APIs

1. `GET /api/v1/products/:id`
2. `PATCH /api/v1/products/:id/status`
3. `DELETE /api/v1/products/:id` (soft delete preferred)
4. `GET /api/v1/products/low-stock`