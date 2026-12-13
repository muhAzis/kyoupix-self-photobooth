import { prisma } from "@/lib/prisma";
import NextAuth, { NextAuthOptions } from "next-auth"
import CredentialsProvider from "next-auth/providers/credentials"
import bcrypt from "bcrypt";

export const authOptions: NextAuthOptions = {
  secret: process.env.NEXTAUTH_SECRET,
  pages: {
    signIn: "/login",
  },
  providers: [
    CredentialsProvider({
    name: "Credentials",
    credentials: {
      email: { label: "Email", type: "text" },
      password: { label: "Password", type: "password" }
    },
    async authorize(credentials) {
      const user = await prisma.user.findUnique({
        where: {
          email: credentials?.email
        }
      });
      
      if (!user) {
        throw new Error("Invalid email or password");
      };
      
      if (!user.isPasswordSet || !user.passwordHash) {
        throw new Error("User not activated. Please check your email to activate your account.");
      };
      
      const passwordMatch = await bcrypt.compare(
        credentials?.password || "",
        user.passwordHash
      );
      
      if (!passwordMatch) {
        throw new Error("Invalid email or password");
      };

      if (user.status === "SUSPENDED") {
        throw new Error("Account has been suspended. Please contact the administrator.");
      } else if (user.status === "INVITED") {
        throw new Error("Account is not activated. Please check your email to activate your account.");
      }
      
      if (user.deletedAt) {
        throw new Error("Account has been deleted. Please contact the administrator.");
      }

      return {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      };
    }
  })
  ],
  session: {
    strategy: "jwt",
    maxAge: (60 * 60 * 12) * 1
  },
  jwt: {
    maxAge: (60 * 60 * 12) * 1
  },
  callbacks: {
    async jwt({ token, user }: { token: any, user: any }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
      }
      return token;
    },
    async session({ session, token }: { session: any, token: any }) {
      if (session.user) {
        session.user.id = token.id;
        session.user.role = token.role;
      }
      return session;
    }
  }
}
const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };