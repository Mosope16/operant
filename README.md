# Operant — Asset & Maintenance Management Platform (CMMS)

Operant is a modern multi-tenant Computerized Maintenance Management System (CMMS) and asset management SaaS platform built to help organisations track physical assets, streamline maintenance operations, dispatch technicians, manage spare parts inventory, and gain real-time visibility into equipment reliability.

---

## 🚀 Core Features & Architecture

- **Asset Lifecycle Management**: Complete equipment registry with category trees, physical locations, operational status, warranties, specifications, and full maintenance history.
- **Work Orders & Dispatch**: Interactive Kanban board and visual scheduling calendar for dispatching technicians, prioritizing tasks, and tracking execution.
- **Maintenance Requests**: Employee fault reporting portal with a manager approval workflow to seamlessly convert verified issues into actionable work orders.
- **Preventive Maintenance**: Recurring maintenance schedules (days, weekly, monthly, annual) that automatically forecast and spawn upcoming maintenance tasks before equipment fails.
- **Spare Parts & Inventory**: Parts catalog, real-time quantity on hand, minimum stock thresholds, low-stock warnings, and automatic inventory deduction when parts are consumed on work orders.
- **Visual Planner**: Drag-and-drop weekly dispatch grid for balancing technician workloads and rescheduling maintenance tasks.
- **Reporting & CSV Export Engine**: Real-time breakdown of asset health, work order turnaround, expenditure, and inventory valuations with client-side CSV downloads.
- **Audit Logs & Security**: Tamper-evident activity logs capturing user actions, status transitions, stock movements, and tenant isolation.
- **Multi-Tenant Security**: Strict tenant isolation across all database queries and server actions with Role-Based Access Control (**Admin**, **Manager**, **Technician**, **Requester**).

---

## 🛠 Tech Stack

- **Framework**: [Next.js 16](https://nextjs.org) (App Router, Server Actions, React 19)
- **Styling & UI**: Tailwind CSS v4, Lucide Icons, Radix UI & Base UI primitives
- **ORM & Database**: [Prisma ORM](https://www.prisma.io) with PostgreSQL ([Neon Serverless Postgres](https://neon.tech))
- **Authentication**: Session cookie authentication with multi-tenant membership resolution
- **Reporting & Utilities**: PapaParse (CSV export), date-fns, framer-motion

---

## 📦 Getting Started

### Prerequisites

- Node.js 20+ or 22+
- PostgreSQL database (local or Neon)
- npm, pnpm, or yarn

### 1. Clone the repository

```bash
git clone https://github.com/Mosope16/operant.git
cd operant
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Fill in your database connection string and authentication secrets:

```env
# Database connection string (pooled connection for queries)
DATABASE_URL="postgresql://user:password@ep-example-pooler.us-east-2.aws.neon.tech/neondb?sslmode=require"

# Direct unpooled connection string (for Prisma Migrate)
DATABASE_URL_UNPOOLED="postgresql://user:password@ep-example.us-east-2.aws.neon.tech/neondb?sslmode=require"

# Session secrets (minimum 32 characters)
BETTER_AUTH_SECRET="your-secure-random-cookie-secret-min-32-chars"
BETTER_AUTH_URL="http://localhost:3000"
NEXT_PUBLIC_BETTER_AUTH_URL="http://localhost:3000"
```

### 4. Database Setup & Seeding

Generate the Prisma Client, run migrations, and seed initial test data (organizations, assets, technicians, work orders, inventory):

```bash
npx prisma generate
npx prisma migrate dev --name init
npm run seed
```

### 5. Start the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🧪 Quality Assurance & Scripts

```bash
# Type check TypeScript codebase
npx tsc --noEmit

# Run ESLint linter
npm run lint

# Build for production
npm run build

# Start production server
npm run start
```

---

## 🔒 Security Best Practices

- **Zero Hardcoded Secrets**: Secrets and database credentials must only be provided via environment variables.
- **Multi-Tenant Scoping**: All Prisma queries strictly filter on `tenantId` resolved from the authenticated session context.
- **Role Permissions**: Privileged actions (e.g., approving requests, adding inventory, altering assets) are guarded server-side via `requirePermission`.

---

## 📄 License

Proprietary — All rights reserved.
