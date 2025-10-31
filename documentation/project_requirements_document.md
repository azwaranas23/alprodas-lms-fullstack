# Project Requirements Document: Alprodas-LMS Fullstack

## 1. Project Overview

Alprodas-LMS is an online learning platform designed for Basic Algorithms and Programming students and lecturers at the State University of Makassar. It provides a secure, interactive environment where students can browse course materials, write and submit code directly in the browser, take quizzes, and track their progress. Lecturers can create and manage courses, upload materials (PDFs, videos, text), build quizzes, and review student submissions—all within one integrated system.

The platform addresses the need for a centralized, user-friendly system that supports both teaching and hands-on coding practice without requiring students to install local development environments. Key objectives include: strong role-based access control (students vs. lecturers), real-time code execution feedback, an engaging gamification layer (points, badges, leaderboards), and an easy-to-extend, maintainable codebase. Success criteria are clear: students complete assignments faster, lecturers spend less time on manual grading, and overall engagement (measured by login frequency and quiz completion rates) improves by at least 30% in the first semester.

## 2. In-Scope vs. Out-of-Scope

**In-Scope (Version 1.0):**
- Secure Sign-Up/Sign-In with role selection (student or lecturer)
- Protected dashboards for students (materials, assignments, progress) and lecturers (course/assignment management)
- Course catalog & material viewer (text, PDF, video)
- Embedded code editor (Monaco Editor) with sandboxed execution & instant test feedback
- Quiz creation, taking, and auto grading (multiple choice and coding questions)
- Gamification engine: points, badges, and leaderboard display
- Responsive UI with light/dark mode support
- PostgreSQL database with Drizzle ORM schema and migrations
- Dockerized development setup & deployment instructions for Vercel

**Out-of-Scope (Later Phases):**
- Digital certificate generation (PDF certificates)
- Advanced analytics dashboard for lecturers
- Peer-to-peer discussion forums or chat
- Mobile-specific app (React Native/SwiftUI)
- Offline mode or local caching
- Third-party payment integration or subscription billing

## 3. User Flow

When a new user lands on the site, they can choose to sign up as a student or lecturer by providing their email, password, and basic profile info. Once signed up and signed in, students are redirected to their personalized dashboard, which shows enrolled courses, upcoming assignments, total points, and badges earned. They click on a course tile to view organized modules: course description, material pages (text, PDFs, videos), assignment links, and quizzes.

A student opens an assignment, types their solution into the embedded code editor, and hits **Submit**. The code is sent to a secure, sandbox service that runs predefined test cases. Within seconds, the student sees pass/fail results and feedback inline, and their points update accordingly. On the lecturer side, after logging in, they land on a dashboard listing courses they manage. They can click **Create Course** or **Edit Assignment**, fill out forms for titles, upload materials, configure quizzes, and publish changes. Lecturers also see submission lists and can manually override grades or add comments.

## 4. Core Features

- **Authentication & RBAC**: Sign-up/sign-in, password hashing, session management, two roles (student, lecturer), protected routes
- **Dashboard (Student/Lecturer)**: Overview of progress, points, upcoming tasks; navigation sidebar for courses, assignments, quizzes
- **Course & Material Management**: CRUD APIs for courses, lessons, media uploads, ordering modules
- **Embedded Code Editor**: Monaco Editor integrated in assignment pages, syntax highlighting, run/submit buttons
- **Sandboxed Code Execution**: Backend service (Docker containers) that compiles/runs code against test suites, returns results via API
- **Quiz Engine**: Create multiple-choice and code-based questions, time limits, auto-grading logic
- **Gamification Module**: Award points and badges on events (submit assignment, pass quiz), maintain leaderboard
- **Responsive UI & Theming**: Tailwind CSS + shadcn/ui, light/dark mode via next-themes, mobile-friendly layouts
- **Data Layer & ORM**: Drizzle ORM for PostgreSQL schemas (users, courses, assignments, submissions, quizzes, gamification)
- **Containerization & Deployment**: Docker Compose for local dev, production build optimized for Vercel

## 5. Tech Stack & Tools

- **Frontend Framework**: Next.js (App Router) with React and TypeScript
- **UI**: Tailwind CSS, shadcn/ui component library, next-themes for dark mode
- **Authentication**: Better Auth library (email/password, sessions)
- **Database**: PostgreSQL managed via Drizzle ORM (TypeScript-first schema definitions)
- **Backend**: Next.js API Routes for core logic; separate Docker-based sandbox service for running student code
- **Containers**: Docker & Docker Compose for local environment
- **Deployment**: Vercel (Next.js support)
- **Developer Tools**: ESLint, Prettier, Husky for pre-commit hooks
- **Testing (Future)**: Playwright or Cypress for end-to-end tests, Jest for unit/integration tests

## 6. Non-Functional Requirements

- **Performance**: Initial page load <1s on a standard broadband connection; code execution feedback delivered in <5s
- **Scalability**: Support at least 1,000 concurrent users; database optimized with indexes and pagination
- **Security**: OWASP Top 10 compliance, HTTPS everywhere, session cookies secured (HttpOnly, Secure), role-based route guards
- **Accessibility**: WCAG 2.1 AA standards, keyboard navigation, ARIA labels on dynamic components
- **Reliability**: 99.5% uptime, automated backups of database daily
- **Maintainability**: Type-safe codebase (TypeScript), clear folder structure, strict linting and formatting rules

## 7. Constraints & Assumptions

- **Docker Requirement**: Developers must have Docker and Docker Compose installed
- **Sandbox Service**: Assumes infrastructure to spin up short-lived containers for code execution; may require elevated privileges or cloud functions
- **Better Auth Availability**: Depends on library support for role extensions
- **Hosting**: Vercel is assumed for production; any other platform must support Next.js and Docker images
- **Pricing**: Open-source or educational licensing for all dependencies
- **Assumption**: Students have modern browsers (Chrome, Firefox, Safari) with JavaScript enabled

## 8. Known Issues & Potential Pitfalls

- **Sandbox Security**: Running untrusted code carries security risks. Mitigation: use minimal-privilege containers, resource limits (CPU/RAM), timeouts.
- **Database Migrations**: Drizzle’s migration tooling is newer than Prisma’s; ensure versioned migrations and backups before schema changes.
- **Role Enforcement**: Misconfigured RBAC could leak lecturer APIs to students. Mitigation: write end-to-end tests for access control.
- **Docker on Windows/Mac**: Path and file-watching differences can cause volume-mount issues. Mitigation: document common fixes and provide environment scripts.
- **Performance Bottleneck**: Simultaneous code executions could overwhelm the host. Mitigation: queue requests, limit concurrent jobs, consider horizontal scaling.

---

This PRD lays down a clear, unambiguous blueprint for building the first version of Alprodas-LMS. Subsequent documents (detailed tech stack, frontend guidelines, backend structure, etc.) can reference this as the single source of truth for features, flows, and constraints.