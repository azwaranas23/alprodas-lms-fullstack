import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { verification } from '@/db/schema/auth';
import { eq } from 'drizzle-orm';
import { sendOTPEmail, generateOTP } from '@/lib/email';

export async function POST(request: NextRequest) {
  try {
    const { email } = await request.json();

    if (!email) {
      return NextResponse.json(
        { error: 'Email is required' },
        { status: 400 }
      );
    }

    // Generate OTP
    const otp = generateOTP();
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes

    // Store or update OTP in database
    await db.insert(verification)
      .values({
        identifier: email,
        value: otp,
        expiresAt,
      })
      .onConflictDoUpdate({
        target: verification.identifier,
        set: {
          value: otp,
          expiresAt,
        },
      });

    // Send OTP email
    await sendOTPEmail(email, otp);

    return NextResponse.json({
      message: 'OTP sent successfully',
      expiresIn: 300, // 5 minutes in seconds
    });
  } catch (error) {
    console.error('Send OTP error:', error);
    return NextResponse.json(
      { error: 'Failed to send OTP' },
      { status: 500 }
    );
  }
}