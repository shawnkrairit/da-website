import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import prisma from "./prisma";

/**
 * Sign-in for the back office (/admin). Only people the firm adds can sign in: nobody can make their own account.
 * An admin adds people on the Team page (or with scripts/desk-user.ts) and hands over a temporary password.
 * A session lasts a working day. Repeated wrong passwords are slowed down, also on localhost.
 */
export const auth = betterAuth({
    database: prismaAdapter(prisma, {
        provider: "postgresql",
    }),
    // the back office does not use these, and a colleague must not rename themselves, change their sign-in email or
    // delete their own account: an admin does that on the Team page (the server's own calls are not affected)
    disabledPaths: ['/update-user', '/change-email', '/delete-user'],
    emailAndPassword: {
        enabled: true,
        disableSignUp: true,
        minPasswordLength: 12,
    },
    session: {
        expiresIn: 60 * 60 * 12,
        updateAge: 60 * 60,
    },
    // someone turned off on the Team page cannot sign in, even with the right password
    databaseHooks: {
        session: {
            create: {
                before: async session => {
                    const u = await prisma.user.findUnique({ where: { id: session.userId }, select: { active: true } })
                    if (!u?.active) return false
                },
                after: async session => {
                    await prisma.user.update({ where: { id: session.userId }, data: { lastSignInAt: new Date() } })
                },
            },
        },
    },
    rateLimit: {
        enabled: true,
        window: 60,
        max: 30,
        customRules: { "/sign-in/email": { window: 60, max: 5 } },
    },
});
