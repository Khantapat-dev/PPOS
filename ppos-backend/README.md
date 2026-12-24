# PPOS Backend v2.1 — Merchant terminal sessions

Multi-merchant Point of Sale REST API, built with JavaScript (ES modules), Express 5, Prisma 7, PostgreSQL 17, Zod and JWT. No Branch entity. Every physical store is its own merchant.

## Status / ขอบเขต

V2.1 extends the previous backend without rewriting the four existing migrations. Merchant login now establishes a reusable terminal session rather than a single-use challenge. POS modules: categories, products/barcodes, stock adjustments, pending bills with customer/note, cash and manually confirmed QR payments, sales reports, merchant settings, role and user management.

The React frontend has **not** been changed. Its controller adapters, auth store, permissions, cart and customer-display context must be connected to these endpoints. Image URL is stored as a string; file upload/Google Drive integration is not implemented. QR is recorded after a cashier confirms the payment; no bank payment verification, refunds or payment gateway are implemented. Delivery/customer self-service and cross-device customer display are not implemented. There is no public merchant registration, use the provisioning CLI.

## Existing local installation (Mac)

1. Stop your backend dev server with Ctrl+C. Back up the existing project, including your private .env, and optionally export the local DB using:

   ```bash
   docker exec ppos-postgres pg_dump -U ppos -d ppos_db > ppos-backup.sql
   ```

2. Extract the supplied ZIP to a separate folder. Merge its `ppos-backend/` contents into your existing `~/Documents/ppos/ppos-backend/` directory. **Keep your .env, .git and Docker volume**; do not replace the project directory or run a destructive reset. Example:

   ```bash
   unzip ~/Downloads/ppos-backend-v2.1.zip -d ~/Downloads/ppos-backend-v2.1
   rsync -av ~/Downloads/ppos-backend-v2.1/ppos-backend/ ~/Documents/ppos/ppos-backend/
   cd ~/Documents/ppos/ppos-backend
   ```

3. Use Node.js 24 LTS or your existing compatible Node 25. The Prisma config path remains `prisma7.config.ts`.
   
   ```bash
   docker compose up -d
   npm ci
   npm run db:validate
   npm run db:deploy
   npm run db:generate
   npm test
   npm run dev
   ```

   `db:deploy` applies the supplied new migration without regenerating development migrations. Do not run `prisma migrate reset`. If Prisma reports drift or an unexpected checksum error, stop and inspect rather than resetting the database.

4. Open http://localhost:3001/api/health. The existing seed credentials and user IDs remain the same. V2.1 revokes pre-upgrade sessions and unused challenges once; all terminals must sign in again. No accounts or POS data are deleted. The legacy challenge table is retained for history.

## Environment

Use your existing `.env`. A new installation can start with `.env.example`. Set two different strong random JWT secrets (e.g. generate separately using `openssl rand -hex 32`). Never commit the .env file. The included Docker credentials are for local development only.

- DATABASE_URL — PostgreSQL connection string.
- PORT — defaults to 3001.
- FRONTEND_URL — exact allowed browser origins, comma separated if necessary.
- JWT_MERCHANT_SECRET and JWT_USER_SECRET — independent signing keys.
- LOGIN_RATE_LIMIT — login requests per IP per endpoint per 15 minutes, defaults to 60.
- TRUST_PROXY_HOPS — leave unset locally; only configure after checking your host's reverse-proxy topology.
- SEED_MERCHANT_PASSWORD and SEED_USER_PASSWORD — demo seed only. Do not seed public environments with known demo passwords.

Optional: set `SEED_DEMO_PRODUCTS=true` in your local environment and run `npm run db:seed` to seed Coffee and Mini Mart sample goods. It will not overwrite existing products by barcode, but it **does update demo merchant and user passwords/roles** using the seed environment values, so do not rerun against live accounts. Existing products are not migrated automatically from frontend localStorage.

### Create a real merchant

From an authorized server terminal, securely set NEW_MERCHANT_PASSWORD and NEW_ADMIN_PASSWORD, then run:

```bash
npm run merchant:create -- MY-STORE "My Store" admin
```

This creates one merchant, its administrator, and an empty CASHIER role. It does not create a global user account or Branch. Clear temporary password environment variables afterward.

## Architecture

```
src/
  config/prisma.js
  constants/
  middleware/           # JWT, session validation, permissions, login rate limiter
  modules/
    auth/              # merchant terminal session, operator login/logout
    catalog/           # category/product/inventory routes, schemas, services
    orders/            # orders, payments, domain money and stock logic
    reports/           # sales aggregation
    management/        # merchant-scoped user and role management
    settings/          # store settings
  lib/                 # validation, error handling, dates, transaction helper
  app.js
  server.js
prisma/
  schema.prisma
  migrations/
  seed.js
scripts/
tests/
```

All protected requests derive merchantId from verified user session data rather than request bodies. Resource lookups include merchantId; composite database foreign keys also prevent accidental cross-merchant category/product/order/user references. This is application-level tenancy, not PostgreSQL row-level security. Users and roles are not shared between merchants. User management mutations are deliberately restricted to wildcard administrators to prevent delegated privilege escalation.

Amounts are stored in integer satang (e.g. 12.35 THB = 1235) and returned as decimal THB. Order line names, codes and prices are snapshots of products at bill creation. PENDING orders do not reserve stock (preserves the old PPOS behavior); on payment the API checks available stock again. The payment, stock deductions, movement records and status change commit together or roll back together. Direct payment requires a caller-generated request UUID reused for retries. Pending bills can also provide that UUID. Sales reports use paidAt rather than createdAt, and Thailand's UTC+07 business dates.

## Merchant terminal session lifecycle (v2.1)

One successful merchant login establishes a terminal session (a browser/POS context, not a hardware identity). The merchant token is valid for **24 hours** without sliding renewal. A user token is valid for **up to 8 hours**, never beyond the parent merchant session's expiry. Both values are in `src/constants/auth.js`.

1. Call POST /api/auth/merchant/login with merchant code/password; keep the returned merchant token separately from the later user token.
2. Call GET /api/auth/merchant/me with the merchant token to restore the selected merchant when no user is signed in.
3. Call POST /api/auth/user/login with that token, username and password. Lookup is strictly by (merchantId, username). The same username and even the same plaintext password can occur independently in another merchant. There is no global user identity.
4. Send the user token on business APIs. Middleware checks the user session, linked merchant session, both expiration times, active user and merchant, and current role.
5. POST /api/auth/logout with the user token revokes only that user session. Return to User Login and keep the merchant token; another operator can log in without the merchant password again.
6. A successful new user login replaces any still-active user session under the same merchant session (one active operator per terminal). A failed login does not replace the current operator. Separate terminal sessions, even within the same merchant, are unaffected.
7. POST /api/auth/merchant/logout with the merchant token revokes that merchant session and its user sessions. Clear both tokens and return to Merchant Login. If the merchant session expires, do the same client-side; user API requests will be rejected. The old /merchant/cancel endpoint now has merchant logout semantics.

Merchant login example response data:
```json
{"merchant":{"id":"<merchant UUID>","code":"PPOS-COFFEE","name":"PPOS Coffee"},"merchantSession":{"id":"<merchant session UUID>","expiresAt":"<ISO datetime>"},"token":"<merchant JWT>","expiresIn":86400}
```
User login returns merchant, merchantSession, user (including role), session (operator session), token (user JWT), expiresIn. GET /auth/me returns merchant, merchantSession, session and user. No token is returned by either /me endpoint.

The migration adds merchant_sessions, a tenant-scoped foreign key from sessions, a CHECK retaining only revoked legacy sessions without a parent, and a partial unique index enforcing at most one unrevoked user session per terminal. The login transaction locks the merchant-session row before replacing the user; merchant logout updates the same parent row before revoking children. This coordinates simultaneous login/logout. Old challenge history remains but new authentication never consumes challenges.

Frontend has not been changed. When integrating, clear cart and cached user data during logout/operator switching, restore merchant context with /merchant/me after refresh, and keep both credentials safe; storage/persistence across browser restarts is not yet implemented. Session limits are fixed, not automatic refresh. Already-authorized in-flight requests are not guaranteed to be cancelled by a logout.

## API contract

All URLs are under `/api`. Except health and first-step login, send the relevant token as `Authorization: Bearer <token>`. Merchant JWT is accepted only for user login, merchant session status and merchant logout/cancel. A user JWT is required for business endpoints.

Successful business responses: `{"success":true,"data":...}`. Auth preserves the response envelope; the merchant login data now includes merchantSession instead of challenge. Error response: `{"success":false,"message":"...","errors":...}` (errors optional). Product/list endpoints return arrays in data, not raw arrays; frontend controllers should return response.data.data. All IDs are UUID strings.

| Method | Path | Purpose / permission |
|---|---|---|
| GET | /health | Public health |
| POST | /auth/merchant/login | Merchant code/password |
| POST | /auth/user/login | Merchant token; username/password |
| GET | /auth/merchant/me | Verify merchant token and return merchant context |
| POST | /auth/merchant/logout | Close this terminal and revoke its user sessions |
| POST | /auth/merchant/cancel | Alias of merchant logout |
| GET | /auth/me | Current authenticated user |
| POST | /auth/logout | Revoke only current user session, preserve merchant session |
| GET | /categories | PRODUCT_VIEW or CATEGORY_VIEW |
| POST | /categories | CATEGORY_CREATE |
| PATCH | /categories/:id | CATEGORY_UPDATE |
| DELETE | /categories/:id | CATEGORY_DELETE, only unused category |
| GET | /products | PRODUCT_VIEW |
| GET | /products/:id | PRODUCT_VIEW |
| POST | /products | PRODUCT_CREATE |
| PATCH | /products/:id | PRODUCT_UPDATE for fields, PRODUCT_TOGGLE for isActive |
| DELETE | /products/:id | PRODUCT_DELETE; soft deactivate |
| POST | /inventory/adjust | INVENTORY_ADJUST |
| GET | /inventory/movements | INVENTORY_VIEW; backend audit, not a new UI requirement |
| GET | /orders | ORDER_VIEW |
| GET | /orders/:id | ORDER_VIEW |
| POST | /orders | ORDER_CREATE |
| PATCH | /orders/:id/cancel | ORDER_CANCEL; pending only |
| POST | /payments | PAYMENT_CREATE plus ORDER_CREATE for direct sales or ORDER_VIEW for existing bills |
| GET | /reports/sales | REPORT_VIEW |
| GET | /settings | Any authenticated user (POS-readable configuration) |
| PATCH | /settings | SETTINGS_UPDATE |
| GET | /permissions | ROLE_VIEW |
| GET | /roles | ROLE_VIEW |
| POST | /roles | Wildcard admin |
| PATCH | /roles/:id | Wildcard admin |
| DELETE | /roles/:id | Wildcard admin; unused non-admin roles only |
| GET | /users | USER_VIEW |
| POST | /users | Wildcard admin |
| PATCH | /users/:id | Wildcard admin |
| DELETE | /users/:id | Wildcard admin; deactivate, revoke sessions |

All permission names are the backend uppercase codes in `src/constants/permissions.js`. Frontend permission constants need mapping; ADMIN uses "*". USER_CREATE/UPDATE/DELETE and ROLE_CREATE/UPDATE/DELETE remain defined for compatibility but those mutations currently require wildcard admin. Category listing is also available to cashiers who have PRODUCT_VIEW.

### Requests

Category:
```json
{"name":"ตุ๊กตา"}
```

Product (barcode and SKU optional strings, leading zeroes preserved):
```json
{"name":"Teddy Bear","categoryId":"<category UUID>","price":199.00,"barcode":"00123456","stock":20,"image":"","description":"","isActive":true}
```
Update is PATCH; do not send stock in an update. Send only changed fields. Stock changes use an explicit endpoint. Barcode and SKU are unique within the merchant if populated; null values are allowed. Catalog filters: `search`, `categoryId`, `includeInactive=true` (stock-view or product-update permissions), `limit`, `offset`. List defaults to 100, maximum 500; fetch remaining pages by offset. Omit the categoryId filter for all categories (do not send "all"). Convert HTML number-input values to actual numbers before submitting.

Stock adjustment:
```json
{"productId":"<product UUID>","type":"IN","quantity":5,"reason":"Received new stock"}
```
Types IN, OUT, ADJUSTMENT; adjustment quantity is the new stock balance. A movement stores the signed change, before/after stock and operator.

Pending bill:
```json
{"items":[{"productId":"<product UUID>","quantity":2}],"discount":10,"note":"Wholesale, pay on Friday","customer":{"name":"Customer A","phone":"0812345678"},"requestId":"<client request UUID>"}
```

Pay existing bill:
```json
{"orderId":"<order UUID>","method":"CASH","receivedAmount":500}
```

Direct checkout:
```json
{"items":[{"productId":"<product UUID>","quantity":2}],"discount":10,"method":"QR","requestId":"<client request UUID>"}
```
Use `crypto.randomUUID()` once per sale intent in the frontend and keep it until the request result is known. An exact retry returns the original order instead of charging or deducting stock again. Do not generate a new UUID for every network retry. Different payloads on the same UUID are rejected. For existing paid orders, exact payment method/received-amount retry returns original record; incompatible retries are rejected. QR is only a manual POS record, not a real funds check.

Order response includes `id, orderNo, status, cashier, customer, note, subtotal, discount, total, items, payment, createdAt, paidAt, cancelledAt`. List filters: status (PENDING/PAID/CANCELLED), search, startDate/endDate (YYYY-MM-DD), limit/offset. Item response includes productId, name, price, quantity, total and subtotal.

Report: `GET /reports/sales?startDate=2026-12-01&endDate=2026-12-22` (default today; max 366 days or 10,000 orders per request). Returns summary, paymentMethods, dailySales, topProducts and orders. Revenue sums paid totals after discount; topProducts revenue is gross line subtotal before order discount. Frontend PDF/Excel export remains client-side.

Settings PATCH:
```json
{"store":{"name":"PPOS Store","phone":"0812345678","address":"Bangkok"},"inventory":{"lowStockThreshold":5},"receipt":{"paperSize":"80mm","footer":"ขอบคุณ"},"payment":{"promptPayId":"","enableCash":true,"enableQR":true}}
```
Only listed keys are accepted. Settings are merchant-scoped; payment enable flags are enforced at checkout. The frontend's existing settings shape must be mapped when connecting.

Roles: `{"name":"CASHIER","permissions":["PRODUCT_VIEW","ORDER_VIEW","ORDER_CREATE","PAYMENT_CREATE"]}`. User create: `{"username":"cashier01","displayName":"Cashier","roleId":"<role UUID>","password":"<at least 8 chars>","isActive":true}`. Password hashes are never returned. Update password, role, or account disabled state revokes that user's sessions. Current admin cannot deactivate or demote themselves. Role permissions are read fresh from DB on each protected request.

## Testing

```bash
npm test
npm run test:pos
PPOS_TEST_CONCURRENCY=true npm run test:pos
```

Use a disposable/local PostgreSQL database with migrations applied. `test:pos` boots its own HTTP server, creates unique merchant fixtures and removes only those fixtures afterward. Concurrency mode attempts simultaneous checkout of the same last unit. Run with valid JWT secrets in .env.

To run the old auth regression scripts, use demo seed credentials and a development API server on port 3001 (or set TEST_AUTH_URL). Increase LOGIN_RATE_LIMIT locally for regression runs if necessary. Several legacy scripts leave test sessions; only run on a dev database. The new merchant-session suite creates its own isolated merchants/test users and cleans them up. It requires a running development API and migrated database; it does not require the demo seed accounts.

```bash
npm run test:auth
npm run test:merchant-sessions
```

V2.1 validation: Prisma schema format/validate/client generate; migration applied on a fixture containing legacy sessions; 11 unit tests; 70 POS HTTP checks; all seven older auth suites and the new merchant-session suite (51+ HTTP checks and database assertions) reported passing in PGlite (PostgreSQL 17 WASM). Multi-connection PGlite socket tests hit a protocol interleaving error, so the final integration run used a single database connection. Concurrent HTTP requests passed there, but independent PostgreSQL connection/lock behavior still needs to be verified by running the supplied tests on Docker PostgreSQL. No external service was deployed.

## Next milestones

1. Connect React controllers/auth and unify frontend permission values; clear cart, queries and customer display on merchant switch.
2. Test all routes against actual Docker PostgreSQL and verify end-to-end UI, including mobile + barcode + receipts.
3. Deploy PostgreSQL and API after verifying secrets, HTTPS, CORS, persistent database backup/restore, shared rate limiting, tenant isolation and production monitoring.
4. Future work: automated payment verification, product image storage, customer delivery role and customer display across devices, refunds, refresh/session cleanup and more scalable pagination/reporting. The in-memory login limiter is suitable only for a single instance and is not production-grade distributed rate limiting.
