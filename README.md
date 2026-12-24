# PPOS — Point of Sale System

PPOS is a full-stack, multi-tenant Point of Sale (POS) application designed for small retail businesses.

The system supports merchant registration, employee authentication, role-based access control, inventory management, order processing, simulated payments, sales reporting, and a dedicated customer-facing display.

## Live Demo

- Frontend: https://ppos-henna.vercel.app
- API Health: https://ppos-backend-8ajo.onrender.com/api/health

## Features

### Point of Sale

- Product search and category filtering
- Barcode scanner support using keyboard input
- Shopping cart and discount management
- Cash payment and automatic change calculation
- Simulated QR payment
- Save unpaid orders with customer information and notes
- Order cancellation and receipt printing

### Merchant Management

- Merchant registration
- Independent data management for each merchant
- Two-step merchant and employee authentication
- Employee account management
- Custom roles and permissions
- Store and receipt configuration

### Inventory Management

- Product and category management
- Product image upload via Cloudinary
- Barcode identification
- Stock adjustment
- Low-stock notifications
- Automatic stock deduction after successful payment
- Stock movement tracking

### Sales Reports

- Sales summary and daily revenue
- Date range filtering
- Payment method breakdown
- Best-selling products
- Excel and PDF export

### Customer Display

- Dedicated customer-facing screen
- Real-time cart and payment synchronization
- Chrome Manifest V3 extension
- Secondary monitor detection and fullscreen support
- BroadcastChannel-based communication

### User Experience

- Responsive desktop, tablet, and mobile layouts
- Mobile cart bottom sheet
- Permission-based navigation
- SweetAlert2 notifications and confirmations
- Loading, empty, and error states

## Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | React, JavaScript, Tailwind CSS, Vite |
| State Management | Zustand, TanStack Query |
| Backend | Node.js, Express.js |
| Database | PostgreSQL |
| ORM | Prisma |
| Authentication | JWT, bcryptjs, database-backed sessions |
| Image Storage | Cloudinary |
| Data Visualization | Recharts |
| Report Export | ExcelJS, jsPDF |
| Development Infrastructure | Docker Compose |
| Browser Extension | Chrome Manifest V3 |
| Deployment | Vercel, Render, Neon |

## System Architecture

```mermaid
flowchart TD
    A[React Frontend - Vercel]
    B[Express REST API - Render]
    C[Prisma ORM]
    D[(PostgreSQL - Neon)]
    E[Cloudinary]
    F[Customer Display]

    A <-->|REST API| B
    B --> C
    C --> D
    B --> E
    A <-->|BroadcastChannel| F
```

## Repository Structure

```text
PPOS/
├── ppos/
│   ├── src/
│   │   ├── components/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── hooks/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── stores/
│   │   └── utils/
│   └── extension/
│
└── ppos-backend/
    ├── prisma/
    │   ├── migrations/
    │   └── schema.prisma
    ├── scripts/
    ├── src/
    │   ├── config/
    │   ├── middleware/
    │   └── modules/
    └── tests/
```

## Multi-Tenant Architecture

Each merchant represents an independent business.

Users, roles, products, categories, orders, payments,
and inventory records are associated with a merchant.

Merchant-specific authorization is enforced on the backend
to prevent unauthorized access to another merchant's data.

The same email address can belong to multiple merchants,
with independent user accounts and roles.

## Authentication Flow

```mermaid
flowchart TD
    A[Merchant Login]
    B[Merchant Session]
    C[Employee Login]
    D[User Session]
    E[Permission Validation]
    F[POS Dashboard]

    A --> B
    B --> C
    C --> D
    D --> E
    E --> F
```

The application uses two-step authentication.

1. Authenticate the merchant.
2. Establish a merchant session.
3. Authenticate an employee within that merchant.
4. Establish an employee session.
5. Validate permissions before accessing protected resources.

Employees can log out and switch shifts without
requiring the merchant to log in again.

## Order and Inventory Workflow

```mermaid
flowchart TD
    A[Select Products]
    B[Calculate Order Total]
    C{Payment Now?}
    D[Pending Order]
    E[Payment Validation]
    F[Atomic Transaction]
    G[Deduct Stock]
    H[Paid Order]
    I[Receipt]

    A --> B
    B --> C
    C -->|No| D
    C -->|Yes| E
    D -->|Pay Later| E
    E --> F
    F --> G
    G --> H
    H --> I
```

Business rules include:

- Order totals are calculated on the server.
- Pending orders do not deduct inventory.
- Stock availability is validated before payment.
- Payment and inventory updates are transactional.
- Concurrent checkout requests are handled to prevent overselling.
- Monetary calculations use integer satang to reduce precision errors.
- Sales reports include paid orders.

## Getting Started

### Prerequisites

- Node.js 24+
- npm
- Docker and Docker Compose
- Cloudinary account for image uploads

### 1. Clone the Repository

```bash
git clone https://github.com/Khantapat-dev/PPOS.git

cd PPOS
```

### 2. Backend

```bash
cd ppos-backend

npm ci

cp .env.example .env

docker compose up -d
```

Configure the environment variables in `.env`.

Use the local PostgreSQL connection string and generate
two distinct JWT secrets.

Do not commit environment files or credentials.

```bash
npm run db:generate

npm run db:deploy

npm run dev
```

Backend URL:

```text
http://localhost:3001
```

### 3. Frontend

Open another terminal.

```bash
cd ppos

npm ci

cp .env.example .env
```

Configure:

```env
VITE_API_BASE_URL=http://localhost:3001/api
```

Start the application:

```bash
npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

Register a merchant to start using the system.

### 4. Customer Display Extension

1. Open `chrome://extensions`.
2. Enable Developer Mode.
3. Select Load unpacked.
4. Select the `ppos/extension` directory.
5. Open PPOS and click the extension icon.

## Testing

Backend tests cover:

- Order validation
- Monetary calculations
- Merchant isolation
- Authentication and session validation
- Role-based authorization
- Concurrent checkout
- Stock availability and inventory updates

```bash
cd ppos-backend

npm test
```

Integration tests:

```bash
npm run test:auth

node scripts/test-email-auth.js

PPOS_TEST_CONCURRENCY=true npm run test:pos
```

Integration tests require an appropriately configured,
seeded local test database and a running backend.
Do not run them against the production database.

Frontend validation:

```bash
cd ppos

npm run lint

npm run build
```

## Deployment

| Service | Platform |
|---|---|
| Frontend | Vercel |
| Backend API | Render |
| PostgreSQL | Neon |
| Product Images | Cloudinary |

Database schema changes are managed through
version-controlled Prisma migrations.

## Known Limitations

- QR payment is simulated and does not process real transactions.
- Customer display synchronization requires the same browser
  profile and website origin.
- Free-tier hosting may experience cold starts.
- Additional security hardening, monitoring, and backup strategies
  are required before commercial production use.
- Delivery and customer storefront features are not implemented.

## Project Purpose

PPOS was developed as a personal portfolio project to demonstrate
full-stack development, REST API design, database modeling,
authentication, authorization, transactional business logic,
responsive user interfaces, and cloud deployment.

## Author

**Khantapat Tungtanapanid**

Full Stack Developer

GitHub: https://github.com/Khantapat-dev