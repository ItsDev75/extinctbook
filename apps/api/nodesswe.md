# Accounts Management API  
**Node.js (NestJS) – Engineering-Grade Backend**

This repository contains the backend API for an **offline-first accounting and ledger application** (Khatabook-style).

The system is designed with **correctness, safety, auditability, and long-term maintainability** as first-class goals.

> In accounting systems, **wrong data is worse than slow data**.

---

## 🎯 Engineering Goals

This API is built to:

- Preserve **financial correctness**
- Support **offline-first clients**
- Enforce **strong domain rules**
- Scale from **single EC2 free-tier** to managed infrastructure
- Be easy to reason about, extend, audit, and refactor safely

---

## 🧠 Core Engineering Principles

### 1️⃣ ACID Compliance (Database Integrity)

All financial operations strictly respect **ACID properties**.

#### Atomicity
- Every financial write runs inside a database transaction
- Partial writes are never allowed

Example transaction:
- Create ledger entry
- Write audit log
- Update sync metadata  
→ **all succeed or all fail**

---

#### Consistency
- Domain constraints are enforced at:
  - Database level (FKs, enums, constraints)
  - Application level (validation, guards)
- Invalid states are impossible to persist

Examples:
- Ledger entry must be `debit` or `credit`
- Amount must be positive
- Every record is scoped to a business

---

#### Isolation
- Concurrent requests cannot corrupt data
- Ledger queries are deterministic
- Transactions are scoped per business

---

#### Durability
- Data is persisted in PostgreSQL
- No financial data lives only in memory
- Backups are mandatory in production

---

## 2️⃣ SOLID Principles (Code Design)

### Single Responsibility Principle (SRP)
- Controllers → HTTP only
- Services → business rules
- ORM / repositories → data access
- Guards → auth & authorization

Each module does **one thing well**.

---

### Open / Closed Principle (OCP)
- Domain rules are extended, not modified
- New features are added via new services/modules
- Accounting logic is not casually changed

---

### Liskov Substitution Principle (LSP)
- Interfaces are respected
- Mocks can safely replace real implementations in tests

---

### Interface Segregation Principle (ISP)
- No “god services”
- Modules depend only on what they use

---

### Dependency Inversion Principle (DIP)
- High-level modules depend on abstractions
- Infrastructure details are isolated
- NestJS dependency injection is used consistently

---

## 🧱 Architectural Style

### Modular Monolith (Intentional Choice)

- Clear module boundaries
- Shared runtime and database
- No internal network calls
- Simple deployment & debugging

This is the **correct architecture** for early-stage SaaS.

---

## 📐 Domain-Driven Design (Pragmatic)

The system is organized around **business domains**, not technical layers.

### Core Domains

- Auth
- Users
- Businesses
- Business Users (roles)
- Parties (customers / suppliers)
- Ledger
- Audit
- Sync

Each domain:
- Owns its data
- Owns its rules
- Exposes behavior through services

---

## 🔒 Multi-Tenancy Model

- Tenant = **Business**
- Every domain table includes `business_id`
- Every request is validated against:
  - authenticated user
  - authorized business
  - assigned role

❌ Cross-business access is impossible by design.

---

## 💰 Financial Safety Rules (NON-NEGOTIABLE)

### Immutable Ledger
- Ledger entries are **never updated**
- Corrections are done by:
  - creating a new entry
  - soft-deleting the old one
- Guarantees:
  - auditability
  - historical correctness

---

### No Stored Balances
- Running balances are **never stored**
- Balances are computed from:
  - opening balance
  - ledger entries

This prevents silent data corruption.

---

## 🔄 Offline-First Design

The API assumes clients may be offline for long periods.

### Sync Principles
- Every table includes `updated_at` and `deleted_at`
- Clients sync using `last_sync_at`
- Server returns:
  - new records
  - updated records
  - soft-deleted records

Conflict strategy (MVP):
- **Last write wins**
- Designed to evolve later

---

## 🔐 Authentication & Authorization

### Authentication
- JWT-based (access + refresh tokens)
- Stateless API
- Guard-based validation

---

### Authorization
- Role-based access control:
  - owner
  - accountant
  - staff
- Business-scoped authorization enforced globally
- Authorization failures are explicit and logged

---

## 📜 Auditability

Every critical mutation:
- Is written to `audit_logs`
- Includes:
  - actor
  - entity
  - action
  - before & after state (JSON)
  - timestamp

This enables debugging, compliance, and trust.

---

## 📂 Project Structure

apps/api/
├── src/
│ ├── auth/
│ ├── users/
│ ├── businesses/
│ ├── business-users/
│ ├── parties/
│ ├── ledger/
│ ├── audit/
│ ├── sync/
│ ├── common/
│ └── main.ts
├── prisma/
│ ├── schema.prisma
│ └── migrations/
└── README.md


---

## 🧪 Error Handling Strategy

- All errors are explicit
- No silent failures
- Domain errors ≠ system errors
- Meaningful HTTP status codes

Examples:
- 401 → unauthenticated
- 403 → unauthorized
- 422 → domain rule violation
- 500 → unexpected system error

---

## ⚠️ What This API Deliberately Avoids

- ❌ Microservices
- ❌ Distributed transactions
- ❌ Eventual consistency for money
- ❌ Fancy abstractions without value
- ❌ Premature optimization

**Simplicity is a feature.**

---

## 📈 Scalability Philosophy

- Vertical scaling first
- Horizontal scaling later
- Database optimization before caching
- Indexes before queues
- Correctness before performance

---

## 🧭 Engineering Ethos

> Build software that future engineers can trust  
> even when you are not around to explain it.

This codebase prioritizes:
- Clarity over cleverness
- Safety over speed
- Explicitness over magic

---

## 🧪 Testing Strategy (MANDATORY)

Testing is a **first-class requirement**.

> In financial systems, **untested code is broken code**.

---

### 🎯 Testing Goals

- Enforce business rules
- Prevent ledger corruption
- Guarantee authorization
- Preserve tenant isolation
- Enable safe refactoring

---

### 🧱 Test Types

#### 1️⃣ Unit Tests (Primary)
- Test services in isolation
- No real DB
- No HTTP server
- Fast and deterministic

Every **service method must have unit tests**.

---

#### 2️⃣ Controller Tests
- Request validation
- Authorization guards
- Correct HTTP responses

Business logic is **never tested in controllers**.

---

#### 3️⃣ Integration Tests (Later)
- Real PostgreSQL
- Transaction validation
- ACID guarantees

---

### 🛠 Testing Stack

- Jest
- @nestjs/testing
- ts-jest

---

### 📂 Test Structure

Tests mirror source structure exactly.

**Rule:**  
> If a file contains logic, it must have a `.spec.ts` file.

---

### 🔐 Authorization Test Rules

Every API must test:
- Authorized access
- Unauthorized access
- Cross-business access attempts

---

### 💰 Ledger-Specific Test Rules (CRITICAL)

Ledger tests must verify:
- Debit / credit enforcement
- Positive amounts only
- Immutability
- Soft deletes
- Correct balance calculation

---

### 🔄 ACID Testing

- Atomicity: ledger + audit succeed or rollback
- Consistency: invalid states rejected
- Isolation: concurrent requests safe
- Durability: data persists after restart

---

### 🧪 Example Unit Test

```ts
describe('LedgerService', () => {
  it('creates a debit entry', async () => {
    const entry = await service.createEntry({
      businessId,
      partyId,
      entryType: 'debit',
      amount: 5000,
      createdBy: userId,
    });

    expect(entry.amount).toBe(5000);
    expect(entry.entryType).toBe('debit');
  });

  it('rejects negative amounts', async () => {
    await expect(
      service.createEntry({
        businessId,
        partyId,
        entryType: 'credit',
        amount: -100,
        createdBy: userId,
      })
    ).rejects.toThrow();
  });
});
