# AI Usage Report

## Tools Used

- **Claude (claude-sonnet-4-6 via Claude Code CLI)** — sole AI assistant throughout this project, used for both the backend and frontend.

---

## Task Breakdown: AI vs. Manual

### Backend (`customer-registry-api`)

| Task | AI | Manual |
|------|----|--------|
| Project scaffolding (`pom.xml`, directory structure) | AI generated | Reviewed and adjusted Java version; removed Lombok after annotation-processor failure |
| Entity, DTO, and Repository design | AI generated first draft | Reviewed field constraints, access modifiers, and JPA annotations |
| Service layer (create, read, update, input trimming) | AI generated | Verified transaction boundaries and trim behaviour |
| REST controller and HTTP status codes | AI generated | Checked 201 vs 200 usage; ensured PATCH semantics were correct |
| RFC 9457 `ProblemDetail` error handler | AI generated | Verified field names match Spring Boot 3's native API |
| Flyway migrations (V1–V3, including ULID migration) | AI generated | Reviewed SQL correctness; confirmed ULID column type for H2 |
| Hibernate Envers audit setup + `CustomerAuditService` | AI generated | Reviewed revision entity structure and history endpoint response shape |
| ULID ID generation | AI generated | Verified the chosen library integrates cleanly with H2 and JPA |
| Thymeleaf template + vanilla JS UI (initial UI) | AI generated | Reviewed accessibility (label associations, ARIA), XSS mitigation (`escapeHtml`) |
| Unit tests (service + controller) | AI generated | Verified mock setup, added whitespace-trim edge case |
| Integration tests | AI generated | Checked `@Transactional` rollback behaviour on test class |
| `application.properties` / profile config | AI generated | Adjusted port to 8085; reviewed logging pattern and H2 settings |
| Backend README | AI generated | Added Java 25 note; corrected example JSON to match actual API path |
| Debugging Lombok / Java 25 failure | Collaborative | AI identified annotation-processor failure; I confirmed fix (remove Lombok entirely) |
| Debugging Mockito / Byte Buddy failure | Collaborative | AI identified Java 25 / Byte Buddy gap; applied `-Dnet.bytebuddy.experimental=true` via Surefire |

### Frontend (`customer-registry-ui`)

| Task | AI | Manual |
|------|----|--------|
| Vite + React + TypeScript scaffold | AI generated | Reviewed `vite.config.ts` proxy config; confirmed port alignment with backend |
| Tailwind CSS v4 integration | AI generated | Reviewed `@tailwindcss/vite` plugin setup and custom theme tokens |
| TanStack Query setup and custom hooks (`useCustomers`) | AI generated | Verified query key design and stale-time defaults |
| React Router v6 routing structure | AI generated | Reviewed route definitions and navigation flow |
| `customerService.ts` — fetch wrapper | AI generated | Reviewed error propagation and 404 handling; confirmed request headers |
| TypeScript type definitions (`Customer`, `CreateCustomerPayload`, `UpdateCustomerPayload`) | AI generated | Reviewed optional fields for PATCH; confirmed alignment with backend DTOs |
| `SearchPage` — debounced search with ID / name dual strategy | AI generated | Verified debounce timing; reviewed client-side filter logic for correctness |
| `CreateCustomerPage` + form validation | AI generated | Reviewed field validation rules (past date enforcement, name constraints) |
| `CustomerProfilePage` — inline editing with optimistic feedback | AI generated | Reviewed PATCH payload construction (partial update, only changed fields) |
| UI component library (Button, Input, Card, Badge, Skeleton, DatePicker) | AI generated | Reviewed accessibility and keyboard navigation |
| `Dockerfile` and `nginx.conf.template` for production deployment | AI generated | Reviewed nginx SPA fallback config (`try_files`) and port templating |
| Frontend README | AI generated | Updated to reflect actual app capabilities |

---

## How AI-Generated Code Was Validated

1. **Compilation gates** — every backend change was followed by `mvn clean compile`; every frontend change was confirmed to pass `tsc --noEmit` (via `pnpm build`).
2. **Test execution** — `mvn test` was run repeatedly. Initial failures (Lombok, Byte Buddy) were diagnosed and fixed before moving forward.
3. **Manual code review** — each file was read in full to check:
   - **Security:** no raw SQL; no unescaped output in the vanilla JS UI (`escapeHtml` wrapper); no sensitive data in API responses.
   - **Correctness:** `@Past` on `dateOfBirth` enforces the business rule at both DTO and entity layers; `age` is computed at read time, not stored.
   - **Idiomatic usage:** constructor injection, `@Transactional(readOnly = true)` on reads, RFC 9457 `ProblemDetail`, React Query for server state rather than manual `useEffect` fetch patterns.
4. **End-to-end smoke test** — ran both apps concurrently and exercised the full user journey: create a customer → search by name and by ID → view profile → edit fields inline → verify audit history endpoint.
5. **Integration test round-trip** — `CustomerIntegrationTest` exercises the full Spring context with H2, confirming data persists within a transaction and rolls back cleanly between tests.

---

## Corrections to AI Output

| Issue | What AI Produced | What Was Fixed |
|-------|-----------------|----------------|
| Lombok on Java 25 | `@Slf4j`, `@Getter`, `@RequiredArgsConstructor` throughout the backend | Replaced with explicit fields, constructors, and `LoggerFactory.getLogger()` calls |
| Byte Buddy / Mockito incompatibility on Java 25 | Tests failing with `IllegalArgumentException: Java 25 (69) is not supported` | Added `<argLine>-Dnet.bytebuddy.experimental=true</argLine>` to Surefire plugin config in `pom.xml` |
| Leftover Lombok import after refactor | `import lombok.Getter` remaining in `CustomerResponse` | Re-wrote file with explicit getters |
| Empty `<configuration>` block in `pom.xml` | Leftover Lombok exclusion block after removal | Removed the orphaned tag |
| Incorrect API base path in backend README | Documented as `/api/customers` | Corrected to match actual controller mapping `/api/v1/customers` |

---

## Approximate Time Breakdown

| Phase | With AI | Estimated Without AI |
|-------|---------|----------------------|
| Backend scaffolding + `pom.xml` | ~5 min | ~20 min |
| Domain model, DTOs, repository | ~5 min | ~20 min |
| Service + controller + exception handling | ~10 min | ~45 min |
| Flyway migrations + ULID setup | ~5 min | ~20 min |
| Hibernate Envers audit | ~5 min | ~30 min |
| Thymeleaf / vanilla JS UI (initial) | ~10 min | ~60 min |
| Backend tests (unit + integration) | ~10 min | ~60 min |
| Debugging AI-introduced errors | ~15 min | ~5 min (fewer surprises) |
| React app scaffold + routing | ~10 min | ~30 min |
| Frontend pages + components | ~20 min | ~90 min |
| Tailwind + custom theme | ~5 min | ~20 min |
| TanStack Query hooks + service layer | ~5 min | ~25 min |
| Dockerfiles + nginx config | ~5 min | ~20 min |
| README + AI_USAGE.md | ~10 min | ~30 min |
| **Total** | **~120 min** | **~475 min** |

---

## Impact on Development Process

**Accelerated significantly:** Boilerplate that would otherwise dominate the 3–4 hour window — Flyway migrations, Envers configuration, RFC 9457 error handlers, TanStack Query hooks, Tailwind component scaffolding, nginx SPA config — was produced in seconds. This freed time to focus on design decisions, correctness review, and end-to-end testing.

**Required active vigilance on library compatibility:** AI defaulted to popular libraries (Lombok, standard Mockito versions) without checking whether they were compatible with the runtime JDK. Both failures only surfaced at compile/test time, not during generation. This is the primary risk: AI produces plausible-looking code that compiles against one JDK version but fails at runtime on another. The mitigation is simple but non-negotiable — always run the code immediately after generation.

**No net time saved on debugging:** The Lombok and Byte Buddy failures added ~15 minutes of diagnostic work that would not have occurred writing plain Java from the start. The fixes (remove Lombok entirely, add a Surefire flag) were straightforward once identified, but the lesson is clear: AI's tendency to reach for annotation processors and bytecode manipulation libraries without checking runtime compatibility is a consistent blind spot to manage.

**Recommended practice:** Use AI for first drafts of every layer; compile and test immediately after each file is accepted; read every generated file before committing; and treat third-party library choices — especially those involving annotation processing or bytecode manipulation — as requiring explicit verification rather than acceptance by default.
