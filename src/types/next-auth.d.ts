import type { DefaultSession } from 'next-auth';
import type { UserRole, VerificationState } from '@/server/models';

declare module 'next-auth' {
  interface Session {
    user: {
      id: string;
      role: UserRole;
      verification: VerificationState;
    } & DefaultSession['user'];
  }

  interface User {
    id: string;
    role: UserRole;
    verification: VerificationState;
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id: string;
    role: UserRole;
    verification: VerificationState;
  }
}
