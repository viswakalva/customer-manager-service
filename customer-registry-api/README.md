# Customer Manager Service

A full-stack Spring Boot application for managing customer records, featuring a REST API and a browser-based UI.

---

## Tech Stack

| Layer       | Technology                        |
|-------------|-----------------------------------|
| Language    | Java 21                           |
| Framework   | Spring Boot 3.4.4                 |
| Persistence | Spring Data JPA + H2 (in-memory)  |
| Templating  | Thymeleaf + vanilla JS            |
| Validation  | Jakarta Bean Validation           |
| Testing     | JUnit 5, Mockito, Spring MVC Test |
| Build       | Maven 3.9+                        |

---

## Getting Started

### Prerequisites

- Java 21+ JDK on `PATH` (or `JAVA_HOME` set)
- Maven 3.9+ (`mvn`) — or use `./mvnw` if you generate the Maven wrapper

### Run

```bash
mvn spring-boot:run
```

Then open [http://localhost:8080](http://localhost:8080) in your browser.

The H2 console is available at [http://localhost:8080/h2-console](http://localhost:8080/h2-console)  
(JDBC URL: `jdbc:h2:mem:customerdb`, user: `sa`, no password).

### Test

```bash
mvn test
```

---

## API Reference

All endpoints are under `/api/customers`.

### Create a customer

```
POST /api/customers
Content-Type: application/json

{
  "firstName": "Jane",
  "lastName":  "Doe",
  "dateOfBirth": "1990-05-15"
}
```

**Responses**

| Status | Meaning                              |
|--------|--------------------------------------|
| 201    | Created — returns `CustomerResponse` |
| 400    | Validation error (see `fieldErrors`) |

### List all customers

```
GET /api/customers
```

Returns an array of `CustomerResponse`, ordered by creation date descending.

### Get a customer by ID

```
GET /api/customers/{id}
```

| Status | Meaning          |
|--------|------------------|
| 200    | Found            |
| 404    | Not found (RFC 9457 ProblemDetail) |

### CustomerResponse schema

```json
{
  "id":          1,
  "firstName":   "Jane",
  "lastName":    "Doe",
  "dateOfBirth": "1990-05-15",
  "age":         35,
  "createdAt":   "2026-04-10T12:00:00"
}
```

### Error schema (RFC 9457 ProblemDetail)

```json
{
  "type":       "/errors/validation",
  "title":      "Validation Error",
  "status":     400,
  "detail":     "Request validation failed",
  "timestamp":  "2026-04-10T17:00:00Z",
  "fieldErrors": {
    "firstName": "First name is required"
  }
}
```

---

## Project Structure

```
src/
├── main/
│   ├── java/com/example/customermanager/
│   │   ├── CustomerManagerApplication.java   # Entry point
│   │   ├── controller/
│   │   │   ├── CustomerController.java       # REST API
│   │   │   └── UiController.java             # Serves the SPA page
│   │   ├── service/
│   │   │   └── CustomerService.java          # Business logic
│   │   ├── repository/
│   │   │   └── CustomerRepository.java       # Spring Data JPA
│   │   ├── model/
│   │   │   └── Customer.java                 # JPA entity
│   │   ├── dto/
│   │   │   ├── CreateCustomerRequest.java    # Input DTO + validation
│   │   │   └── CustomerResponse.java         # Output DTO
│   │   └── exception/
│   │       ├── CustomerNotFoundException.java
│   │       └── GlobalExceptionHandler.java   # RFC 9457 error responses
│   └── resources/
│       ├── application.properties
│       ├── templates/index.html              # Thymeleaf shell
│       └── static/
│           ├── css/styles.css
│           └── js/app.js                     # Vanilla JS frontend
└── test/
    └── java/com/example/customermanager/
        ├── controller/CustomerControllerTest.java   # Unit (MockMvc)
        ├── service/CustomerServiceTest.java         # Unit (Mockito)
        └── integration/CustomerIntegrationTest.java # Integration (full Spring context)
```

---

## Design Decisions

**Separate DTOs from the entity** — `Customer` is a persistence concern; `CreateCustomerRequest` and `CustomerResponse` are API concerns. This prevents accidentally exposing or mutating internal state.

**RFC 9457 ProblemDetail** — Spring Boot 3 ships this natively. Structured error responses with `fieldErrors` make it easy for clients to render per-field validation messages without bespoke error parsing.

**Age computed on read** — `age` is derived from `dateOfBirth` at response time so it stays accurate without any cron job or stored-computed-column complexity.

**No Lombok** — explicit getters/setters are preferred here because the runtime is Java 25 (where Byte Buddy / annotation processors require extra flags). The verbosity cost is minimal for this model size.

**`@Transactional(readOnly = true)`** on read methods — tells the JPA provider and connection pool that no flush is needed, which can reduce locking overhead.

**Input trimming** — whitespace is stripped from names in the service layer before persistence, preventing "Jane " ≠ "Jane" surprises.

**H2 console enabled** — useful during development. In a real deployment this would be disabled (`spring.h2.console.enabled=false`) or protected behind auth.

---

## Running on Java 25

The project targets Java 21 bytecode (`<java.version>21</java.version>`). If you are running the tests with Java 25 (which ships Byte Buddy class-version support only up to Java 24), the Surefire plugin is pre-configured to pass `-Dnet.bytebuddy.experimental=true` automatically — no manual flag needed.
