import { NextAuthOptions, getServerSession } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import { PrismaAdapter } from '@next-auth/prisma-adapter';
import bcrypt from 'bcryptjs';
import { db } from '@/lib/db';
import { rateLimit } from '@/lib/ratelimit';
import { UserRole } from '@prisma/client';

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(db),
  session: { strategy: 'jwt', maxAge: 30 * 24 * 60 * 60 }, // 30 days
  pages: {
    signIn: '/login',
    error: '/login',
  },
  providers: [
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email:    { label: 'Email',    type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials, req) {
        if (!credentials?.email || !credentials?.password) return null;

        // 10 login attempts per IP per 15 minutes (brute-force protection)
        const forwarded = (req?.headers as any)?.['x-forwarded-for'];
        const ip = (Array.isArray(forwarded) ? forwarded[0] : forwarded)?.split(',')[0]?.trim() ?? 'unknown';
        const rl = await rateLimit(`login:${ip}`, 10, 900);
        if (!rl.success) return null; // NextAuth converts null to CredentialsSignin error

        const user = await db.user.findUnique({
          where: { email: credentials.email.toLowerCase() },
        });
        if (!user || !user.password || !user.isActive) return null;

        const isValid = await bcrypt.compare(credentials.password, user.password);
        if (!isValid) return null;

        await db.user.update({
          where: { id: user.id },
          data: { lastLoginAt: new Date() },
        });

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          image: user.image,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id   = user.id;
        token.role = (user as any).role;
      }
      return token;
    },
    async session({ session, token }) {
      if (token) {
        session.user.id   = token.id as string;
        session.user.role = token.role as UserRole;
      }
      return session;
    },
  },
};

// Server-side helpers
export const getSession = () => getServerSession(authOptions);

export async function requireAuth() {
  const session = await getSession();
  if (!session?.user) throw new Error('Unauthorized');
  return session;
}

export async function requireAdmin() {
  const session = await requireAuth();
  if (!['ADMIN', 'SUPER_ADMIN'].includes(session.user.role as string)) {
    throw new Error('Forbidden');
  }
  return session;
}

export async function getClientFromSession() {
  const session = await requireAuth();
  const client = await db.client.findUnique({
    where: { userId: session.user.id },
    include: {
      subscription: true,
      website: true,
    },
  });
  if (!client) throw new Error('Client not found');
  return { session, client };
}
