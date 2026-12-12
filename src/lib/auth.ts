import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { admin } from "better-auth/plugins";
import { db } from "./db";
import * as authSchema from "./auth-schema";

export const auth = betterAuth({
  database: drizzleAdapter(db, { provider: "pg", schema: authSchema }),
  emailAndPassword: {
    enabled: true,
  },
  plugins: [admin()],
  baseURL: {
    allowedHosts: ["*"],
    fallback: process.env.BETTER_AUTH_URL,
  },
  trustedOrigins: ["*"],
  advanced: {
    defaultCookieAttributes:
      process.env.NODE_ENV === "production"
        ? undefined
        : { sameSite: "none", secure: true, partitioned: true },
  },
});
