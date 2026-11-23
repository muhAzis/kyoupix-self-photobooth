import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { UserRole } from "@/generated/prisma/client";

export type AuthSessionUser = {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  tenantId?: string | null;
};

export async function requireAuth(allowedRoles?: UserRole[]) {
  const session = await getServerSession(authOptions);

  if (!session || !session.user) {
    throw new Error("UNAUTHORIZED: Expired session or not logged in.");
  }

  const user = session.user as AuthSessionUser;

  if (allowedRoles && allowedRoles.length > 0) {
    if (!["SUPERADMIN", ...allowedRoles].includes(user.role)) {
      throw new Error("FORBIDDEN: You don't have permission to do this action.");
    }
  }

  return user;
}