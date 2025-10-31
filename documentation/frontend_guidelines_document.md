# Frontend Guideline Document

This document outlines how the frontend of the Alprodas-LMS platform is structured, styled, and maintained. It’s written in plain language so anyone can pick it up and understand how to work with the code, regardless of their technical background.

## 1. Frontend Architecture

### Overview
- **Next.js (App Router)**: We use Next.js to build pages, handle routing, and serve React components. It gives us server-side rendering (SSR), static site generation (SSG), and API routes all in one framework.  
- **React & TypeScript**: All UI components are built with React. TypeScript ensures we catch errors early and maintain consistency as the code grows.  
- **Tailwind CSS & shadcn/ui**: We style components with utility-first Tailwind CSS. The shadcn/ui library provides a set of pre-built, accessible UI components that we can drop in and customize.  
- **next-themes**: Controls our light and dark mode switches, making it easy for users to pick their preferred theme.  
- **Better Auth**: Manages sign-in, sign-up, and session management for students and lecturers.  
- **Docker for Local Development**: The entire stack (frontend, database, and backend) runs in containers. This guarantees everyone on the team has the same setup.  
- **Vercel for Deployment**: We deploy the site to Vercel, taking advantage of its tight integration with Next.js for fast, reliable hosting.

### How This Supports Scalability, Maintainability, and Performance
1. **Scalability**: Next.js makes it easy to add new pages and features. TypeScript and Drizzle ORM (used on the backend) ensure data models stay consistent as the app grows.  
2. **Maintainability**: A clear folder structure (`/app`, `/components`, `/lib`, `/db`) separates concerns. Utility-first CSS keeps styles predictable and easy to adjust.  
3. **Performance**: Next.js automatically splits code and optimizes images. We use lazy loading for heavy components (like the code editor) and purge unused CSS in production builds.

## 2. Design Principles

1. **Usability**:  
   - Clean layouts highlight the most important actions (e.g., "Submit Assignment").  
   - Informative feedback messages guide users through each step.  
2. **Accessibility**:  
   - We use semantic HTML (buttons, headings, lists) and proper ARIA attributes.  
   - shadcn/ui components come with built-in focus states and keyboard navigation.  
   - We run periodic audits (e.g., axe) to catch accessibility issues.  
3. **Responsiveness**:  
   - Tailwind’s mobile-first breakpoints ensure the app looks good on phones, tablets, and desktops.  
   - Flexible grid and utility classes let us adapt layouts quickly.

## 3. Styling and Theming

### Styling Approach
- We follow a **utility-first** methodology with **Tailwind CSS**. This means most styling happens through small, composable classes (e.g., `p-4`, `bg-indigo-500`, `text-center`).  
- **shadcn/ui** supplies a set of styled components (buttons, modals, forms) that adhere to our design system.

### Theming
- **Light and Dark Modes**: Controlled by **next-themes**. Users can toggle themes, and we store their choice in local storage.  
- **Consistent Look and Feel**: Color, spacing, and typography are all defined in `tailwind.config.js` so components stay uniform.

### Visual Style
- Overall style: **Modern Flat Design** with subtle shadows and rounded corners.  
- We avoid overly skeuomorphic or heavy glassmorphism effects to keep the interface clean.

### Color Palette
- Primary (Indigo): #4F46E5  
- Secondary (Teal): #14B8A6  
- Accent (Yellow): #FACC15  
- Neutral Light: #F3F4F6  
- Neutral Dark: #1F2937  
- Success (Green): #10B981  
- Error (Red): #EF4444

### Typography
- **Font Family**: Inter (sans-serif) – clean, highly readable, and pairs well with modern UI.  
- Base font size: 16px. We use responsive text sizes (e.g., `text-sm`, `text-base`, `text-lg`).

## 4. Component Structure

### Organization
- `/components/atoms`: Basic building blocks (buttons, inputs, icons).  
- `/components/molecules`: Combinations of atoms (forms, cards).  
- `/components/organisms`: Complex sections (navbar, footer, dashboard widgets).  
- `/components/domain`: LMS-specific pieces (CodeEditor, QuizModule, LeaderboardWidget, CertificateViewer).

### Reusability
- Each component has its own folder with a `.tsx` file for logic and an optional `.test.tsx` for tests.  
- Styling is mostly handled via Tailwind classes or by passing props into shadcn/ui components.  
- Prop interfaces in TypeScript ensure components receive only the data they need.

## 5. State Management

### Local UI State
- **useState** for small, self-contained interactions (e.g., form inputs, modals).  
- **useContext** for cross-cutting concerns like theme switching or toast notifications.

### Server Data
- We fetch data via Next.js’s **Server Components** or **React Server Actions** when possible.  
- For client-side data that updates frequently (e.g., live progress, leaderboards), we recommend **SWR** or **React Query** to handle caching and revalidation.

### Authentication State
- Managed by **Better Auth** and exposed to components via a React context or Next.js middleware.  
- Protected pages check session status before rendering.

## 6. Routing and Navigation

- **Next.js App Router** with file-based routes in the `/app` directory:  
  • `/(auth)/sign-in` & `/(auth)/sign-up`  
  • `/(protected)/dashboard`  
  • Dynamic course pages: `/dashboard/courses/[courseId]/assignments/[assignmentId]`  
- **Linking**: Use `next/link` for navigation to ensure client-side transitions.  
- **Route Protection**: Next.js Middleware checks Better Auth sessions and redirects unauthorized users to `/sign-in`.

## 7. Performance Optimization

1. **Code Splitting & Lazy Loading**:  
   - Next.js automatically splits JavaScript by route.  
   - Heavy components (like the Monaco-based CodeEditor) are loaded with `next/dynamic`.  
2. **CSS Purge**: Tailwind removes unused classes in production, keeping CSS bundles small.  
3. **Image Optimization**: Use `next/image` for responsive, lazy-loaded images with automatic format selection.  
4. **Server-Side Rendering & Static Generation**:  
   - Use SSG for public pages (course catalog).  
   - Use SSR or Incremental Static Regeneration (ISR) for user-specific dashboards and real-time data.

## 8. Testing and Quality Assurance

### Unit and Integration Tests
- **Jest** + **React Testing Library**: Test components, hooks, and utility functions.  
- **API Route Tests**: Hit Next.js API endpoints with a test database (SQLite in memory) and verify responses.

### End-to-End (E2E) Tests
- **Playwright** or **Cypress**: Automate key user flows—sign-in, submit assignment, view leaderboard, complete a quiz.

### Linting and Formatting
- **ESLint** (with `eslint-config-next`) enforces code standards.  
- **Prettier** keeps formatting consistent.  
- **Husky** + **lint-staged** run checks before commits.

### Accessibility Audits
- Use **axe-core** or Lighthouse CI to catch accessibility issues in PR pipelines.

## 9. Conclusion and Overall Frontend Summary

These guidelines form the foundation for building, extending, and maintaining the Alprodas-LMS frontend. By using Next.js, React, TypeScript, and Tailwind CSS, we ensure a modern, fast, and accessible experience. Component-driven development, clear folder organization, and consistent styling help teams collaborate efficiently. State management with a mix of React patterns and SWR keeps data fresh and interactions smooth. Finally, thorough testing and performance optimizations guarantee reliability as we scale the platform.

With these practices in place, any developer—new or experienced—can confidently contribute to the Alprodas-LMS, knowing the application will stay consistent, performant, and user-friendly.