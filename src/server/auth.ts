import type { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import bcrypt from 'bcryptjs';
import { connectToDatabase } from './db';
import { User, type UserRole } from './models';

/** Where each role lands after signing in. */
export const HOME_FOR_ROLE: Record<UserRole, string> = {
  creator: '/creator',
  investor: '/investor',
  partner: '/partnerships',
  admin: '/admin',
};

export const authOptions: NextAuthOptions = {
  session: {
    strategy: 'jwt',
    // The sign-in screen offers "keep me signed in for 30 days".
    maxAge: 30 * 24 * 60 * 60,
  },
  pages: {
    signIn: '/signin',
    error: '/signin',
  },
  providers: [
    CredentialsProvider({
      name: 'Email and password',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        const email = credentials?.email?.trim().toLowerCase();
        const password = credentials?.password;
        if (!email || !password) return null;

        await connectToDatabase();
        const user = await User.findOne({ email }).select('+passwordHash').lean();

        // Compare even when there is no user, so a missing account and a wrong
        // password take the same time and cannot be told apart by timing.
        const hash = user?.passwordHash ?? '$2a$12$invalidinvalidinvalidinvalidinvalidinvalidinvalidinv';
        const matches = await bcrypt.compare(password, hash);

        if (!user || !matches || !user.active) return null;

        await User.updateOne({ _id: user._id }, { $set: { lastSignInAt: new Date() } });

        return {
          id: String(user._id),
          email: user.email,
          name: user.name,
          role: user.role as UserRole,
          verification: user.verification,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.verification = user.verification;
      }
      // The settings screen updates the name without a round trip to sign-in.
      if (trigger === 'update' && session?.name) token.name = session.name;
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id;
        session.user.role = token.role;
        session.user.verification = token.verification;
      }
      return session;
    },
  },
};
