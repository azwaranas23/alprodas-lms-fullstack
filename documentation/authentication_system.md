# Authentication System Documentation

## Overview

The Alprodas-LMS platform features a comprehensive authentication system with multiple authentication methods and role-based access control (RBAC).

## Features

### Authentication Methods
1. **Email & Password** - Traditional authentication with secure password handling
2. **Email OTP** - One-time password sent via email for passwordless login
3. **Google OAuth** - Social login using Google accounts

### User Roles
- **Student** - Default role for learners
- **Lecturer** - Educators who can create courses and manage content
- **Admin** - System administrators with full access

### Security Features
- JWT-based session management
- Role-based access control (RBAC)
- Middleware protection for routes
- Email verification
- Secure password hashing
- OTP expiration (5 minutes)

## Setup

### Environment Variables

Add these to your `.env` file:

```bash
# Database
DATABASE_URL=postgresql://postgres:postgres@localhost:5433/postgres

# Authentication
BETTER_AUTH_SECRET=your_secret_key_here
BETTER_AUTH_URL=http://localhost:3000
NEXT_PUBLIC_BETTER_AUTH_URL=http://localhost:3000

# Google OAuth
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret

# Email Configuration (for OTP)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASSWORD=your_app_password
EMAIL_FROM=noreply@alprodas-lms.com

# JWT Secret
JWT_SECRET=your_jwt_secret_key_here
```

### Database Schema

The system uses the following main tables:

- `user` - User accounts with role information
- `session` - Active user sessions
- `account` - OAuth provider accounts
- `verification` - Email verification and OTP codes

## API Endpoints

### Authentication
- `POST /api/auth/sign-up` - Create new account
- `POST /api/auth/sign-in` - Login with email/password
- `POST /api/auth/send-otp` - Send OTP code
- `POST /api/auth/verify-otp` - Verify OTP code
- `GET /api/auth/me` - Get current user info
- `POST /api/auth/sign-out` - Logout

### Google OAuth
- `GET /api/auth/google` - Initiate Google OAuth
- `GET /api/auth/callback/google` - OAuth callback

## Usage Examples

### Client-side Authentication

```typescript
import { useAuth, useRequireLecturer } from '@/hooks/use-auth';

// Basic auth usage
function MyComponent() {
  const { user, isAuthenticated, signOut } = useAuth();

  if (!isAuthenticated) {
    return <p>Please sign in</p>;
  }

  return <p>Welcome, {user?.email}!</p>;
}

// Require specific role
function LecturerPanel() {
  const auth = useRequireLecturer(); // Requires lecturer or admin role

  return <div>Lecturer content</div>;
}
```

### Server-side Route Protection

```typescript
import { withAuth, requireLecturer } from '@/lib/rbac';

// API route with authentication
export async function GET(request: NextRequest) {
  const authResult = await withAuth(request);

  if (authResult instanceof NextResponse) {
    return authResult; // Error response
  }

  const { user } = authResult;
  // Process authenticated request
}

// Require specific role
export async function POST(request: NextRequest) {
  const authResult = await requireLecturer()(request);

  if (authResult instanceof NextResponse) {
    return authResult; // Error response
  }

  // Process lecturer-only request
}
```

### Component-based Protection

```typescript
import { ProtectedRoute, LecturerRoute } from '@/components/protected-route';

// Protect any component
function Dashboard() {
  return (
    <ProtectedRoute>
      <DashboardContent />
    </ProtectedRoute>
  );
}

// Require specific role
function CourseCreator() {
  return (
    <LecturerRoute>
      <CourseCreationForm />
    </LecturerRoute>
  );
}
```

## Middleware

The middleware automatically protects routes based on URL patterns:

- `/dashboard/lecturer/*` - Requires lecturer or admin role
- `/dashboard/admin/*` - Requires admin role
- All other `/dashboard/*` routes require authentication

## Email Templates

The system includes responsive email templates for:

- OTP verification codes
- Welcome emails for new users

## Security Considerations

1. **JWT Tokens** - Stored in HTTP-only cookies
2. **Password Security** - Minimum 8 characters with complexity requirements
3. **OTP Expiration** - Codes expire after 5 minutes
4. **Rate Limiting** - Consider implementing rate limiting for OTP requests
5. **HTTPS** - Always use HTTPS in production

## Development

To test the authentication system:

1. Set up your `.env` file with the required variables
2. Run `npm run dev` to start the development server
3. Navigate to `/sign-up` to create an account
4. Test different authentication methods
5. Verify role-based access controls

## Troubleshooting

### Common Issues

1. **Google OAuth not working** - Ensure redirect URLs are configured in Google Console
2. **Email not sending** - Check SMTP credentials and network connectivity
3. **JWT token issues** - Verify JWT_SECRET is set and consistent
4. **Database connection** - Ensure DATABASE_URL is correct and database is running

### Debug Mode

Enable debug logging by setting `DEBUG=better-auth:*` in your environment.

## Next Steps

1. Implement rate limiting for authentication endpoints
2. Add password reset functionality
3. Implement audit logging for security events
4. Add two-factor authentication options
5. Create user impersonation for admin support