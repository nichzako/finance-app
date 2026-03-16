import type { NextAuthConfig } from "next-auth";

// Edge-compatible config — NO Prisma, NO Node.js modules
// Used by middleware for session checking only
export const authConfig: NextAuthConfig = {
  pages: {
    signIn: "/login",
  },
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const isAuthRoute =
        nextUrl.pathname === "/login" ||
        nextUrl.pathname === "/register";

      if (isAuthRoute) {
        // Redirect logged-in users away from auth pages
        if (isLoggedIn) {
          return Response.redirect(new URL("/dashboard", nextUrl));
        }
        return true;
      }

      // Protect all other routes
      if (!isLoggedIn) {
        const loginUrl = new URL("/login", nextUrl);
        loginUrl.searchParams.set("callbackUrl", nextUrl.pathname);
        return Response.redirect(loginUrl);
      }

      return true;
    },
  },
  providers: [], // Providers added in auth.ts
};
