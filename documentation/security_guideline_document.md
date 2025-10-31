# Security Guidelines for alprodas-lms-fullstack

This document outlines the security best practices and controls to apply when building, configuring, and deploying the **Alprodas-LMS** e-learning platform. It aligns with core security principles—Security by Design, Least Privilege, Defense in Depth, and Secure Defaults—to ensure a robust, resilient system.

---

## 1. Security by Design & Architecture

- **Threat Modeling**: At the outset, identify the platform’s assets (user data, code execution sandbox, certificates) and model potential threats (XSS, injection, unauthorized access).
- **Secure Defaults**: All new features (courses, quizzes, code runner) must be implemented with secure configurations by default. Explicitly choose the most restrictive option and relax permissions only when justified.
- **Defense in Depth**: Layer controls across the application stack. For example:
  - Network layer: firewall rules limiting inbound ports
  - Transport layer: TLS for all web and API traffic
  - Application layer: input validation, output encoding, RBAC
  - Data layer: database permissions and encryption

---

## 2. Authentication & Role-Based Access Control

1. **Strong Password Policies**
   - Require minimum 12-character passwords with mixed case, numbers, and special characters.
   - Use Argon2 or bcrypt with a unique per-user salt and a high cost factor.
   - Enforce regular password rotation for administrative accounts.

2. **Session Management & JWT Security**
   - Issue unpredictable session tokens; store them in secure, `HttpOnly`, `SameSite=Strict`, `Secure` cookies.
   - If using JWTs, select a strong signing algorithm (e.g., RS256). Always validate `exp`, `iat`, and signature server-side.
   - Implement both idle and absolute session timeouts (e.g., 30 minutes idle, 8 hours absolute).
   - Protect against session fixation by rotating session IDs on privilege changes (sign-in, role elevation).

3. **Multi-Factor Authentication (MFA)**
   - Offer TOTP-based MFA for lecturers and administrators by default.

4. **Role-Based Access Control (RBAC)**
   - Define explicit roles: `student`, `lecturer`, `admin`.
   - Use server-side middleware in Next.js API routes and page layouts to enforce authorization checks.
   - Verify on every request that the JWT or session holds the required permissions (e.g., only lecturers can create or modify courses).

---

## 3. Input Handling & Output Encoding

- **Parameterized Queries**: Always use Drizzle ORM’s built-in query builders. Never interpolate user inputs into raw SQL.
- **Server-Side Validation**:
  - Validate all API inputs with a schema validator (e.g., Zod or Joi) before business logic.
  - Reject or sanitize unexpected fields; enforce length, format, and type constraints.
- **Prevent Cross-Site Scripting (XSS)**:
  - Encode all user-supplied data before rendering in React components.
  - Use React’s default escaping and apply additional context-aware encoding when injecting into HTML attributes.
  - Implement a strict Content Security Policy (CSP) via HTTP headers to limit inline scripts and untrusted sources.
- **Prevent Injection & Command Execution**:
  - Sanitize file names on uploads; disallow path traversal (`../`).
  - Restrict executable code runner to a sandbox (e.g., isolated Docker container with limited privileges).

---

## 4. Data Protection & Privacy

1. **Encryption in Transit & at Rest**
   - Enforce HTTPS (TLS 1.2+) on Vercel and any API endpoints. Redirect all HTTP traffic to HTTPS.
   - Enable database encryption at rest (PostgreSQL TDE or host-level disk encryption).

2. **Secrets Management**
   - Store secrets (DB credentials, JWT signing keys, MFA secrets) in a secure vault (e.g., AWS Secrets Manager, HashiCorp Vault).
   - Avoid hard-coding secrets in code or environment files. Use Vercel’s environment variables or Docker secrets.

3. **Sensitive Data Handling**
   - Classify PII (student names, emails) and access tokens; mask or redact them in logs and error messages.
   - Implement data retention policies aligned with GDPR/CCPA: allow students to delete or export their data.

---

## 5. API & Service Security

- **HTTPS-only**: Configure the Next.js server and API routes to reject non-TLS connections.
- **Rate Limiting & Throttling**:
  - Apply per-IP and per-user rate limits on authentication endpoints, code submission APIs, and quiz attempts to mitigate brute-force and DoS.
- **CORS Policy**:
  - Allow only known origins (e.g., `https://your-lms.example.edu`) for frontend interactions.
  - Block wildcard origins on sensitive endpoints.
- **Proper HTTP Methods**:
  - Use GET only for idempotent data retrieval. Enforce POST/PUT/PATCH/DELETE for state changes; validate the request body accordingly.
- **Minimal Data Exposure**:
  - Return only necessary fields in API responses (e.g., do not expose password hashes or internal identifiers).
- **API Versioning**:
  - Prefix API routes with `/api/v1/` and plan for version upgrades without breaking existing clients.

---

## 6. Web Application Security Hygiene

- **CSRF Protection**:
  - Implement anti-CSRF tokens (Synchronizer Token Pattern) for all state-changing forms and AJAX calls.
- **Security Headers**:
  - `Content-Security-Policy`: restrict scripts, styles, frames.
  - `Strict-Transport-Security`: `max-age=31536000; includeSubDomains; preload`.
  - `X-Content-Type-Options`: `nosniff`.
  - `X-Frame-Options`: `DENY` or CSP `frame-ancestors 'none'` to prevent clickjacking.
  - `Referrer-Policy`: `no-referrer-when-downgrade` or stricter.
- **Secure Cookies**:
  - All cookies set by the app must include `Secure`, `HttpOnly`, and `SameSite=Strict` attributes.
- **Subresource Integrity (SRI)**:
  - For any third-party CDN assets, include integrity hashes to prevent supply-chain tampering.

---

## 7. Infrastructure & Configuration Management

- **Container Security**:
  - Build Docker images from minimal base images (e.g., `node:18-alpine`).
  - Scan images regularly for CVEs using tools like Trivy or Clair.
  - Run containers with non-root users and drop unnecessary Linux capabilities.
- **Server Hardening**:
  - Disable unused ports and services on hosting servers.
  - Rotate credentials and keys on a scheduled cycle.
- **TLS Configuration**:
  - Use strong cipher suites; disable SSLv2/v3 and TLS 1.0/1.1.
- **Disable Debugging in Production**:
  - Ensure Next.js is built in production mode. Turn off stack traces and verbose logs for end users.

---

## 8. Dependency Management

- **Trustworthy Dependencies**:
  - Vet all npm packages (Better Auth, shadcn/ui, Drizzle) for active maintenance and security track record.
- **Lockfile Enforcement**:
  - Commit `package-lock.json` or `yarn.lock` and use `npm ci` to guarantee reproducible builds.
- **Vulnerability Scanning**:
  - Integrate SCA tools (e.g., GitHub Dependabot, Snyk) into the CI pipeline to detect known vulnerabilities.
- **Minimal Footprint**:
  - Remove unused dependencies. Distinguish between `dependencies` and `devDependencies`.

---

## 9. CI/CD & DevOps Security

- **Pipeline Security**:
  - Run linting, unit/integration tests, security scans (SAST/SCA) before deployments.
  - Enforce branch protections and require code review approvals on `main` and `release/*` branches.
- **Secrets in CI**:
  - Store CI secrets in a secure vault; do not echo them in logs.
- **Automated Rollbacks**:
  - Implement health checks and automatic rollback on failed deployments to Vercel.

---

## 10. Monitoring, Logging & Incident Response

- **Centralized Logging**:
  - Log authentication events, code execution results, and errors to a secured logging service. Mask PII.
- **Alerting**:
  - Configure alerts for repeated failed logins, suspicious container behavior, or high error rates.
- **Incident Playbook**:
  - Maintain a documented runbook for responding to security incidents, including key rotation and user notification procedures.

---

By following these guidelines, the Alprodas-LMS team can ensure that the full-stack Next.js application remains secure, resilient, and trustworthy throughout its lifecycle. Regularly revisit and update this document as new threats emerge and the platform evolves.