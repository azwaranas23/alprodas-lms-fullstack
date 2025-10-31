import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { verification, user } from '@/db/schema/auth';
import { eq, and, gt } from 'drizzle-orm';
import { signJWT } from '@/lib/jwt';

export async function POST(request: NextRequest) {
  try {
    const { email, otp } = await request.json();

    if (!email || !otp) {
      return NextResponse.json(
        { error: 'Email and OTP are required' },
        { status: 400 }
      );
    }

    // Find valid OTP
    const otpRecord = await db
      .select()
      .from(verification)
      .where(
        and(
          eq(verification.identifier, email),
          eq(verification.value, otp),
          gt(verification.expiresAt, new Date())
        )
      )
      .limit(1);

    if (!otpRecord.length) {
      return NextResponse.json(
        { error: 'Invalid or expired OTP' },
        { status: 400 }
      );
    }

    // Find or create user
    let userRecord = await db
      .select()
      .from(user)
      .where(eq(user.email, email))
      .limit(1);

    if (!userRecord.length) {
      // Create new user with default role
      const [newUser] = await db
        .insert(user)
        .values({
          email,
          name: email.split('@')[0], // Use email prefix as name
          role: 'student',
          emailVerified: true,
        })
        .returning();

      userRecord = [newUser];
    } else {
      // Update email verification status
      await db
        .update(user)
        .set({ emailVerified: true })
        .where(eq(user.id, userRecord[0].id));
    }

    // Clean up used OTP
    await db
      .delete(verification)
      .where(eq(verification.id, otpRecord[0].id));

    // Generate JWT token
    const token = await signJWT({
      userId: userRecord[0].id,
      email: userRecord[0].email,
      role: userRecord[0].role,
    });

    // Set token in cookie
    const response = NextResponse.json({
      message: 'OTP verified successfully',
      user: {
        id: userRecord[0].id,
        email: userRecord[0].email,
        role: userRecord[0].role,
      },
    });

    response.cookies.set('auth-token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7, // 7 days
    });

    return response;
  } catch (error) {
    console.error('Verify OTP error:', error);
    return NextResponse.json(
      { error: 'Failed to verify OTP' },
      { status: 500 }
    );
  }
}