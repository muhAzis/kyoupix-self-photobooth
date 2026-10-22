'use client';

import { SessionProvider } from "next-auth/react";
import type { Session } from "next-auth";

type T_AdminProviders = {
  children: React.ReactNode;
  session?: Session | null;
}

const AdminProviders = ({ children, session }: T_AdminProviders) => {
  return (
    <SessionProvider session={session}>
      {children}
    </SessionProvider>
  );
}

export default AdminProviders;
