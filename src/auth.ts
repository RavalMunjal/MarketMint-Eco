import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import bcrypt from "bcrypt";
import { connectToDatabase } from "@/lib/mongodb";
import User from "@/models/User";
import { loginSchema } from "@/lib/validations/auth.validation";
import type { UserRole } from "@/types";

export const isGoogleAuthConfigured = Boolean(
  process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET
);

export const { handlers, auth, signIn, signOut } = NextAuth({
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  providers: [
    Google({
      clientId: process.env.AUTH_GOOGLE_ID ?? "",
      clientSecret: process.env.AUTH_GOOGLE_SECRET ?? "",
    }),
    Credentials({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const parsed = loginSchema.safeParse(credentials);
        if (!parsed.success) {
          return null;
        }

        const normalizedEmail = parsed.data.email.toLowerCase().trim();

        await connectToDatabase();
        const user = await User.findOne({ email: normalizedEmail }).select(
          "+password"
        );

        if (!user || !user.password) {
          return null;
        }

        const isPasswordValid = await bcrypt.compare(
          parsed.data.password,
          user.password
        );

        if (!isPasswordValid) {
          return null;
        }

        return {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          image: user.image || "",
          role: user.role,
        };
      },
    }),
  ],
  callbacks: {
    async signIn({ user, account, profile }) {
      if (account?.provider !== "google") {
        return true;
      }

      if (!isGoogleAuthConfigured) {
        return false;
      }

      const email = user.email?.toLowerCase().trim();
      const emailVerified = Boolean(
        (profile as { email_verified?: boolean } | undefined)?.email_verified
      );

      if (!email || !emailVerified) {
        return false;
      }

      await connectToDatabase();
      const existingUser = await User.findOne({ email }).select("+password");

      // Prevent unsafe automatic linking if an account already uses a password
      if (existingUser && existingUser.password) {
        return "/login?error=OAuthAccountNotLinked";
      }

      if (existingUser) {
        existingUser.name = user.name || existingUser.name;
        if (user.image) {
          existingUser.image = user.image;
        }
        await existingUser.save();
        return true;
      }

      await User.create({
        name: user.name || "MarketMint Customer",
        email,
        image: user.image || "",
        role: "USER",
      });

      return true;
    },

    async jwt({ token, user, account }) {
      if (user) {
        if (account?.provider === "google" && user.email) {
          await connectToDatabase();
          const dbUser = await User.findOne({
            email: user.email.toLowerCase().trim(),
          }).select("_id role");
          if (dbUser) {
            token.id = dbUser._id.toString();
            token.role = dbUser.role;
          }
        } else {
          token.id = user.id;
          token.role = (user.role as UserRole) || "USER";
        }
      }

      return token;
    },

    async session({ session, token }) {
      if (session.user) {
        session.user.id = (token.id as string) || "";
        session.user.role = (token.role as UserRole) || "USER";
      }
      return session;
    },
  },
});
