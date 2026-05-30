import NextAuth, { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import connectToDatabase from "@/lib/db";
import User from "@/models/User";

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID || "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
    }),
  ],
  session: {
    strategy: "jwt",
  },
  callbacks: {
    async signIn({ user, account, profile }) {
      if (account?.provider === "google") {
        try {
          await connectToDatabase();
          
          // Check if user already exists
          let existingUser = await User.findOne({ email: user.email });
          
          if (existingUser) {
            // If the user was a "Pending Caregiver", update their name from Google
            if (existingUser.name === "Pending Caregiver" || !existingUser.name) {
              existingUser.name = user.name;
              await existingUser.save();
            }
          } else {
            // Create a brand new user if they don't exist and weren't invited
            existingUser = await User.create({
              name: user.name,
              email: user.email,
              role: "Patient", // Default for direct signups
            });
          }
          
          // Attach MongoDB user ID to the session user object
          (user as any).id = existingUser._id.toString();
          (user as any).role = existingUser.role;
          
          return true;
        } catch (error) {
          console.error("Error saving user to DB during sign in:", error);
          return false;
        }
      }
      return true;
    },
    async jwt({ token, user }) {
      if (user) {
        token.id = (user as any).id;
        token.role = (user as any).role;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).id = token.id as string;
        (session.user as any).role = token.role as string;
      }
      return session;
    },
  },
  pages: {
    signIn: "/login",
  },
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
