# Alprodas-LMS Fullstack Backend Structure Document

This document describes the backend setup for the Alprodas-LMS e-learning platform. It’s written in everyday language so that anyone—technical or not—can understand how the backend works, how it’s hosted, and how its various parts fit together.

## 1. Backend Architecture

### Overall Design
- We use Next.js as both frontend and backend via its **API Routes** feature. This keeps everything in one codebase and makes development faster.  
- We follow a layered pattern:
  1. **Routes** handle incoming HTTP requests.  
  2. **Controllers/Handlers** contain the business logic.  
  3. **Services** talk to the database through an ORM.  
  4. **Utilities** provide shared functions (authentication, email, code-sandboxing).

### Frameworks and Libraries
- Next.js (App Router) for pages and API Routes
- Better Auth for sign-in, sign-up, sessions, and roles
- Drizzle ORM for type-safe database access
- TypeScript everywhere to catch errors early

### Scalability, Maintainability, Performance
- **Scalability**: Stateless API Routes scale horizontally on Vercel—new instances spin up automatically as traffic grows.  
- **Maintainability**: Clear separation of concerns (routes vs. services vs. utilities) keeps code organized. TypeScript and Drizzle keep data models consistent.  
- **Performance**: Vercel’s built-in edge network and caching serve responses close to users. Database queries are optimized via indexed columns and Drizzle’s query builder.

## 2. Database Management

### Database Technology
- We use **PostgreSQL**, a reliable SQL database that handles structured data well.  
- **Drizzle ORM** sits on top, giving us:
  - Type-safe queries in TypeScript  
  - Declarative schema definitions  
  - Easy migrations and version control

### Data Structure and Practices
- Data is normalized into tables (users, courses, assignments, submissions, etc.)  
- Sensitive fields (password hashes, API keys) are encrypted or hashed.  
- All database credentials live in environment variables, not in code.  
- Regular automated backups and migrations ensure data safety and evolve the schema over time.

## 3. Database Schema

Below is a human-readable outline of the main tables, followed by SQL `CREATE TABLE` statements.

### Human-Readable Schema
- **users**: accounts for students and lecturers
- **roles**: defines `student` vs. `lecturer`
- **courses**: each course belongs to a lecturer
- **materials**: resources (videos, PDFs) linked to courses
- **assignments**: tasks within courses
- **submissions**: student-submitted code or answers
- **quizzes**: quizzes tied to courses
- **quiz_questions**: individual questions in quizzes
- **user_progress**: tracks each student’s progress
- **gamification_points**: logs points awarded
- **badges**: special achievements
- **user_badges**: which badges each user has earned

### SQL Schema (PostgreSQL)
```sql
CREATE TABLE roles (
  id SERIAL PRIMARY KEY,
  name VARCHAR(50) UNIQUE NOT NULL
);

CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role_id INTEGER NOT NULL REFERENCES roles(id),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE courses (
  id SERIAL PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  lecturer_id INTEGER NOT NULL REFERENCES users(id),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE materials (
  id SERIAL PRIMARY KEY,
  course_id INTEGER NOT NULL REFERENCES courses(id),
  title VARCHAR(255) NOT NULL,
  content_type VARCHAR(50), -- e.g. "video", "pdf"
  url TEXT,
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE assignments (
  id SERIAL PRIMARY KEY,
  course_id INTEGER NOT NULL REFERENCES courses(id),
  title VARCHAR(255) NOT NULL,
  description TEXT,
  due_date TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE submissions (
  id SERIAL PRIMARY KEY,
  assignment_id INTEGER NOT NULL REFERENCES assignments(id),
  student_id INTEGER NOT NULL REFERENCES users(id),
  code TEXT,
  status VARCHAR(50) DEFAULT 'pending', -- pending, running, passed, failed
  result JSONB,
  submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE quizzes (
  id SERIAL PRIMARY KEY,
  course_id INTEGER NOT NULL REFERENCES courses(id),
  title VARCHAR(255) NOT NULL,
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE quiz_questions (
  id SERIAL PRIMARY KEY,
  quiz_id INTEGER NOT NULL REFERENCES quizzes(id),
  question_text TEXT NOT NULL,
  options JSONB,        -- e.g. ["A","B","C","D"]
  correct_answer TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE user_progress (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id),
  course_id INTEGER NOT NULL REFERENCES courses(id),
  progress_percent INTEGER DEFAULT 0,
  last_accessed TIMESTAMP
);

CREATE TABLE gamification_points (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id),
  points INTEGER NOT NULL,
  reason VARCHAR(255),
  recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE badges (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  icon_url TEXT
);

CREATE TABLE user_badges (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id),
  badge_id INTEGER NOT NULL REFERENCES badges(id),
  awarded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## 4. API Design and Endpoints

### Approach
- We follow a **RESTful** style using Next.js API Routes under `/pages/api` or `/app/api`.
- Authentication endpoints are handled by Better Auth’s built-in routes (`/api/auth/[...all]`).

### Key Endpoints
- **Authentication:**
  - `POST /api/auth/sign-up`  
  - `POST /api/auth/sign-in`  
  - `POST /api/auth/sign-out`

- **Courses & Materials:**
  - `GET /api/courses` – list courses  
  - `POST /api/courses` – create (lecturer only)  
  - `GET /api/courses/:id` – course details  
  - `POST /api/courses/:id/materials` – upload materials

- **Assignments & Submissions:**
  - `GET /api/courses/:id/assignments`  
  - `POST /api/courses/:id/assignments` – create  
  - `POST /api/assignments/:id/submit` – student submission

- **Quizzes:**
  - `GET /api/quizzes/:id` – fetch quiz  
  - `POST /api/quizzes/:id/submit` – submit answers

- **Progress & Gamification:**
  - `GET /api/users/:id/progress`  
  - `GET /api/leaderboard` – top students

### Communication Flow
1. Frontend calls an API route (e.g., `/api/assignments/123/submit`).  
2. Route handler authenticates via Better Auth middleware.  
3. Controller validates input, calls a service function.  
4. Service uses Drizzle ORM to read/write data.  
5. Response (JSON) is returned to the frontend.

## 5. Hosting Solutions

### Cloud Provider
- **Vercel** is our primary hosting platform. Why?
  - Native support for Next.js (serverless functions, edge caching)  
  - Global CDN for static assets  
  - Automatic SSL/TLS  
  - Easy Git-based deployments

### Development Environment
- **Docker & Docker Compose** for local dev:
  - Containers for the Next.js app and PostgreSQL database  
  - Consistent environments for all developers  
  - Mirrors production setup closely

### Benefits
- **Reliability**: Vercel self-heals and redeploys on failure.  
- **Scalability**: Instant horizontal scaling of serverless functions.  
- **Cost-Effectiveness**: Pay per usage on Vercel; no idle server costs.

## 6. Infrastructure Components

- **Load Balancer**: Vercel’s edge network automatically balances traffic.  
- **CDN**: Vercel serves static assets (images, CSS, JS) from edge locations worldwide.  
- **Caching**:
  - Serverless function responses can be cached at the edge with `Cache-Control` headers.  
  - Next.js ISR (Incremental Static Regeneration) for infrequently changing pages.
- **Sandboxed Code Execution**:
  - A separate Docker-based service or serverless container runs student code securely against tests.  
  - Communication via message queue or HTTP between API Route and sandbox service.

## 7. Security Measures

- **Authentication & Authorization**:
  - Better Auth manages secure password hashing, session cookies, and JWTs.  
  - Role-Based Access Control (RBAC) ensures only lecturers create courses and only students submit assignments.
- **Data Encryption**:
  - HTTPS/TLS for all traffic.  
  - Database credentials and API keys stored in environment variables or a secrets manager.  
- **Input Validation & Sanitization**:
  - All API inputs are validated server-side to prevent SQL injection and XSS.  
- **Secure Code Execution**:
  - Sandboxed environment with limited permissions for running student code.  
- **Dependency Monitoring**:
  - Regularly audit npm packages for vulnerabilities (e.g., with `npm audit`).

## 8. Monitoring and Maintenance

- **Performance Monitoring**:
  - Vercel Analytics for response times and traffic patterns.  
  - Optional integration with Sentry for error tracking.
- **Logs & Alerts**:
  - Serverless function logs in Vercel dashboard.  
  - Email or Slack alerts for failures in CI/CD or high error rates.
- **Maintenance Strategy**:
  - Automated database backups nightly.  
  - Migrations managed via Drizzle’s migration tooling.  
  - CI/CD pipeline runs tests on every pull request (unit, integration, end-to-end).

## 9. Conclusion and Overall Backend Summary

The Alprodas-LMS backend is built on modern, proven technologies:
- Next.js API Routes and Better Auth for a unified, secure server layer.
- PostgreSQL + Drizzle ORM for reliable, type-safe data storage.
- Vercel and Docker for scalable, consistent hosting.
- Clear separation of concerns, automated testing, and robust monitoring.

This setup aligns perfectly with the platform’s goals: to provide a performant, secure, and maintainable learning environment that can grow as more features are added. Unique aspects—like containerized code evaluation for instant feedback and a full gamification system—make this backend stand out among typical e-learning solutions. With this clear structure in place, developers can confidently build out the rich functionality that the Alprodas-LMS requires.