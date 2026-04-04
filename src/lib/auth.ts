import NextAuth from "next-auth";
import GitHub from "next-auth/providers/github";
import Google from "next-auth/providers/google";
import { DrizzleAdapter } from "@auth/drizzle-adapter";
import { getDb } from "@/lib/db";
import { users, accounts, sessions, verificationTokens } from "@/lib/db/schema";
import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: "free" | "pro" | "team" | "enterprise";
    } & DefaultSession["user"];
  }

  interface User {
    role?: "free" | "pro" | "team" | "enterprise";
  }
}

const authConfig = {
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
    GitHub({
      clientId: process.env.GITHUB_CLIENT_ID!,
      clientSecret: process.env.GITHUB_CLIENT_SECRET!,
    }),
  ],
  callbacks: {
    session({ session, user }: { session: DefaultSession & { user: { id?: string; role?: string } }; user: { id: string; role?: string } }) {
      if (session.user && user) {
        session.user.id = user.id;
        session.user.role =
          (user.role as "free" | "pro" | "team" | "enterprise") ?? "free";
      }
      return session;
    },
  },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  session: {
    strategy: "database" as const,
  },
  trustHost: true,
};

/**
 * Get the NextAuth instance lazily to avoid build-time DB connection.
 * Each call creates a fresh instance — suitable for serverless.
 */
export function getNextAuth() {
  return NextAuth({
    ...authConfig,
    adapter: DrizzleAdapter(getDb(), {
      usersTable: users,
      accountsTable: accounts,
      sessionsTable: sessions,
      verificationTokensTable: verificationTokens,
    }),
  });
}

/**
 * For use in API routes and middleware that need session data.
 * Returns the session or null.
 */
export async function getSession() {
  try {
    const { auth } = getNextAuth();
    const session = await auth();
    return session;
  } catch {
    return null;
  }
}
