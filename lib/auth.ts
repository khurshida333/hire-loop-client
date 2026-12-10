import { betterAuth } from "better-auth"
import { APIError } from "better-auth/api"
import { MongoClient } from "mongodb"
import { mongodbAdapter } from "@better-auth/mongo-adapter"

const accountRoles = ["seeker", "recruiter", "admin"] as const

type AccountRole = (typeof accountRoles)[number]

function isAccountRole(value: unknown): value is AccountRole {
  return accountRoles.includes(value as AccountRole)
}

const client = new MongoClient(
  `mongodb+srv://${process.env.DB_USERNAME}:${process.env.DB_PASSWORD}@cluster0.11lda7p.mongodb.net/`,
  {}
)
const db = client.db("hireloop_DB")

export const auth = betterAuth({
  database: mongodbAdapter(db, { client }),
  emailAndPassword: {
    enabled: true,
  },
  baseURL:
    process.env.BETTER_AUTH_URL ?? process.env.NEXT_PUBLIC_BETTER_AUTH_URL,
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: true,
        defaultValue: "seeker",
        input: true,
      },
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          if (user.role !== undefined && !isAccountRole(user.role)) {
            throw new APIError("BAD_REQUEST", {
              message: "Invalid account role.",
            })
          }
        },
      },
    },
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    },
  },
})
