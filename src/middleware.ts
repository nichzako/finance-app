import NextAuth from "next-auth";
import { authConfig } from "@/lib/auth.config";

// Use only Edge-compatible authConfig — no Prisma imports
export default NextAuth(authConfig).auth;

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
