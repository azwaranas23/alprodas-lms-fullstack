import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db } from "@/db"; // your drizzle instance
import { account, session, user, verification } from "@/db/schema/auth";
import { eq } from "drizzle-orm";
import { sendOTPEmail, generateOTP } from "@/lib/email";
import { signJWT } from "@/lib/jwt";

export const auth = betterAuth({
    database: drizzleAdapter(db, {
        provider: "pg", // or "mysql", "sqlite"
        schema: {
            user: user,
            account: account,
            session: session,
            verification: verification,
        }
    }),
    emailAndPassword: {
        enabled: true,
        requireEmailVerification: true,
    },
    socialProviders: {
        google: {
            clientId: process.env.GOOGLE_CLIENT_ID!,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
        },
    },
    emailVerification: {
        sendOnSignUp: true,
        expiresIn: 300, // 5 minutes
        sendVerificationEmail: async ({ user, url }) => {
            const otp = generateOTP();
            await sendOTPEmail(user.email, otp);

            // Store OTP in verification table
            await db.insert(verification).values({
                identifier: user.email,
                value: otp,
                expiresAt: new Date(Date.now() + 5 * 60 * 1000), // 5 minutes
            });
        },
    },
    session: {
        expiresIn: 60 * 60 * 24 * 7, // 7 days
        updateAge: 60 * 60 * 24, // 1 day
        cookieCache: {
            enabled: true,
            maxAge: 5 * 60, // 5 minutes
        },
    },
    callbacks: {
        signIn: async ({ user, account }) => {
            // Set default role if not set
            if (!user.role) {
                await db.update(user)
                    .set({ role: 'student' })
                    .where(eq(user.id, user.id));
            }
            return true;
        },
        session: async ({ session, user }) => {
            // Add role to session token
            const token = await signJWT({
                userId: user.id,
                email: user.email,
                role: user.role,
            });

            return {
                ...session,
                token,
                user: {
                    ...session.user,
                    role: user.role,
                },
            };
        },
    },
});