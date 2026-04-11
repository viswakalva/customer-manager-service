# AI Usage Report

## Tools Used

- **Claude (claude-sonnet-4-6 via Claude Code CLI)** — primary AI assistant throughout this project.

---

## Task Breakdown: AI vs. Manual

| Task | AI | Manual |
|------|----|--------|
| Project scaffolding (pom.xml, directory structure) | AI generated | Reviewed and adjusted Java version, removed Lombok after runtime failure |
| Entity, DTO, Repository design | AI generated first draft | Reviewed field constraints, access modifiers, and JPA annotations |
| Service layer logic | AI generated | Verified transaction boundaries and input trimming behaviour |
| REST controller | AI generated | Checked HTTP status codes (201 vs 200) |
| RFC 9457 error handler | AI generated | Verified ProblemDetail field names match Spring Boot 3 API |
| Thymeleaf template + CSS | AI generated | Reviewed accessibility (label associations, aria), responsive layout |
| JavaScript frontend | AI generated | Reviewed XSS mitigation (`escapeHtml`), error display logic |
| Unit tests (service + controller) | AI generated | Verified mock setup, added whitespace-trim test case |
| Integration tests | AI generated | Checked `@Transactional` rollback behaviour on test class |
| README | AI generated | Added Java 25 note and corrected example JSON |
| Debugging compilation errors | Collaborative | AI identified Lombok annotation processor failure on Java 25; I confirmed the fix (remove Lombok, use explicit code) |
| Debugging Mockito/Byte Buddy failures | Collaborative | AI identified the Java 25 / Byte Buddy version gap and applied `-Dnet.bytebuddy.experimental=true` via Surefire config |

---

## How AI-Generated Code Was Validated

1. **Compilation** — every file was compiled via `mvn clean compile` before accepting it.
2. **Test execution** — `mvn test` was run repeatedly. Initial failures (Lombok processing, Byte Buddy Java 25 incompatibility) were diagnosed and fixed before moving on.
3. **Manual code review** — each class was read in full to check:
   - Security: no raw SQL, no unescaped output in the UI (`escapeHtml` wrapper added), no sensitive data exposed in responses.
   - Correctness: `@Past` on `dateOfBirth` enforces the "must be in the past" rule at both the DTO and entity layers; `age` is computed at read time, not stored.
   - Idiomatic Spring Boot 3 usage: `ProblemDetail`, constructor injection, `@Transactional(readOnly = true)`.
4. **Integration test round-trip** — `CustomerIntegrationTest` exercises the full Spring context including H2, confirming that data persists within a transaction and rolls back cleanly between tests.

---

## Corrections to AI Output

| Issue | What AI Produced | What Was Fixed |
|-------|-----------------|----------------|
| Lombok on Java 25 | `@Slf4j`, `@Getter`, `@RequiredArgsConstructor` annotations | Replaced with explicit fields, constructors, and `LoggerFactory.getLogger()` calls |
| Byte Buddy / Mockito on Java 25 | Tests failing with `IllegalArgumentException: Java 25 (69) is not supported` | Added `<argLine>-Dnet.bytebuddy.experimental=true</argLine>` to Surefire plugin config in pom.xml |
| Lombok in CustomerResponse | `import lombok.Getter` left in after Lombok was removed | Re-wrote the file with explicit getters |
| `pom.xml` empty `<configuration>` | Leftover Lombok exclusion block in the Spring Boot plugin config | Removed the now-empty tag |

---

## Approximate Time Breakdown

| Phase | With AI | Estimated Without AI |
|-------|---------|----------------------|
| Scaffolding & pom.xml | ~5 min | ~20 min |
| Domain model + DTOs | ~5 min | ~20 min |
| Service + repository + controller | ~5 min | ~30 min |
| Exception handling | ~5 min | ~25 min |
| Thymeleaf UI + CSS + JS | ~10 min | ~60 min |
| Tests (unit + integration) | ~10 min | ~60 min |
| Debugging + fixing AI errors | ~15 min | ~10 min (fewer surprises without AI quirks) |
| README + docs | ~5 min | ~20 min |
| **Total** | **~60 min** | **~245 min** |

---

## Impact on Development Process

**Accelerated:** Boilerplate (entity mappings, repository interfaces, Surefire config, CSS reset, JS fetch wrappers) was produced in seconds rather than minutes, allowing focus on the higher-level design and correctness review.

**Required vigilance on:** AI confidently generated Lombok-annotated code without checking whether annotation processing would work on the runtime JDK. The fix (remove Lombok entirely) was simpler and more maintainable — but the failure only surfaced at compile time, not during generation. This is a good example of why AI output must always be verified by actually running it.

**No net time saved on debugging:** The Lombok and Byte Buddy failures added roughly 15 minutes of diagnostic work that a human writing plain Java would not have encountered. The AI's tendency to default to popular libraries (Lombok) without checking runtime compatibility is the main risk to manage.

**Recommended practice:** Use AI for first drafts, always compile and test immediately, and maintain a critical eye on third-party library choices — especially annotation processors and bytecode manipulation libraries that can lag behind JDK versions.
