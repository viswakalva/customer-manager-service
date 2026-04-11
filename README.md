# Customer Registry — Take-Home Technical Test

A full-stack customer management application built as a monorepo.  
**Backend:** Spring Boot 3 REST API with H2 in-memory persistence  
**Frontend:** React 18 + TypeScript SPA with live search and inline editing

---

## Repository Structure

```
customer-registry/
├── customer-registry-api/   # Spring Boot 3 backend (Java 21)
└── customer-registry-ui/    # React 18 + TypeScript frontend (Vite)
```

Each app has its own README with full detail:

- [`customer-registry-api/README.md`](./customer-registry-api/README.md)
- [`customer-registry-ui/README.md`](./customer-registry-ui/README.md)

---

## Tech Stack

| Concern        | Choice                                              |
|----------------|-----------------------------------------------------|
| Language       | Java 21                                             |
| Backend        | Spring Boot 3.4.4                                   |
| Persistence    | Spring Data JPA + H2 (in-memory) + Flyway           |
| Audit trail    | Hibernate Envers                                    |
| IDs            | ULID (collision-resistant, lexicographically sortable) |
| Validation     | Jakarta Bean Validation + RFC 9457 ProblemDetail    |
| Testing        | JUnit 5, Mockito, Spring MVC Test                   |
| Frontend       | React 18, TypeScript, Vite, Tailwind CSS v4         |
| Data fetching  | TanStack Query (React Query v5)                     |
| Routing        | React Router v6                                     |
| Build tool     | Maven 3.9+ (backend), pnpm 9 (frontend)             |

---

## Prerequisites

| Tool      | Version    |
|-----------|------------|
| Java JDK  | 21+        |
| Maven     | 3.9+       |
| Node.js   | 22+        |
| pnpm      | 9+         |

---

## Running the Full Stack

### 1. Start the backend

```bash
cd customer-registry-api
mvn spring-boot:run
```

The API starts on **http://localhost:8085**.  
H2 console: **http://localhost:8085/h2-console** (JDBC URL: `jdbc:h2:mem:customerdb`, user: `sa`, no password)

### 2. Start the frontend

```bash
cd customer-registry-ui
pnpm install
pnpm dev
```

The UI starts on **http://localhost:5173** and proxies `/api` requests to the backend automatically.

### Running backend only (standalone UI included)

The backend also ships a lightweight Thymeleaf + vanilla JS UI at **http://localhost:8085** — no Node required. This was the initial UI before the React app was built.

---

## API Reference

Base path: `/api/v1/customers`

| Method   | Path                     | Description                         |
|----------|--------------------------|-------------------------------------|
| `POST`   | `/`                      | Create a customer                   |
| `GET`    | `/`                      | List all customers                  |
| `GET`    | `/{id}`                  | Get a customer by ULID              |
| `PATCH`  | `/{id}`                  | Update a customer's fields          |
| `GET`    | `/{id}/history`          | Full audit history (Envers)         |

### Create customer — request body

```json
{
  "firstName":   "Jane",
  "lastName":    "Doe",
  "dateOfBirth": "1990-05-15"
}
```

### Customer response

```json
{
  "id":          "01HVXXXXXXXXXXXXXXXXXXXXXXXX",
  "firstName":   "Jane",
  "lastName":    "Doe",
  "dateOfBirth": "1990-05-15",
  "age":         35,
  "createdAt":   "2026-04-11T12:00:00"
}
```

### Error response (RFC 9457 ProblemDetail)

```json
{
  "type":        "/errors/validation",
  "title":       "Validation Error",
  "status":      400,
  "detail":      "Request validation failed",
  "timestamp":   "2026-04-11T12:00:00Z",
  "fieldErrors": {
    "firstName": "First name is required"
  }
}
```

---

## Running Tests

```bash
cd customer-registry-api
mvn test
```

Covers unit tests (service, controller with MockMvc) and full integration tests against a live Spring context with H2.

---

## Key Design Decisions

**ULID IDs instead of auto-increment integers**  
ULIDs are URL-safe, time-ordered, and avoid exposing sequential record counts to clients — a small but meaningful production-quality detail.

**Flyway for schema management**  
Versioned SQL migrations (`V1`, `V2`, `V3`) give a reproducible, auditable schema history rather than relying on `hibernate.ddl-auto=create`.

**Hibernate Envers for audit trail**  
Every mutation to a customer record is tracked in a separate audit table, providing a full revision history via `GET /{id}/history` with zero application-layer plumbing.

**RFC 9457 ProblemDetail error responses**  
Spring Boot 3 ships this natively. Structured errors with a `fieldErrors` map let the UI render per-field validation messages without custom parsing.

**Separate DTOs from JPA entity**  
`CreateCustomerRequest`, `UpdateCustomerRequest`, and `CustomerResponse` are API contracts; `Customer` is a persistence concern. Keeping them separate prevents accidental exposure of internal fields and makes validation explicit.

**Age computed on read**  
`age` is derived from `dateOfBirth` at response serialisation time, so it is always accurate without a cron job or stored computed column.

**TanStack Query for server state**  
React Query manages all caching, background refetching, and loading/error states on the frontend, keeping components clean and free of manual `useEffect` fetch patterns.

**Debounced live search**  
The search input uses a 300 ms debounce with a dual strategy: if the term matches a ULID it fetches by ID directly; otherwise it filters the full customer list client-side — keeping API calls minimal.

**Inline field editing on the profile page**  
Fields can be edited in-place with optimistic UI feedback, using `PATCH` to send only changed fields rather than a full `PUT` replacement.

---

## Submission

To create the git bundle for submission:

```bash
git bundle create customer-registry.bundle --all
```
