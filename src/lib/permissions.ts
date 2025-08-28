import { createAccessControl } from "better-auth/plugins/access"

export const statement = {
  project: ["create", "share", "update", "delete", "list"], // <-- Permissions available for created roles
  user: ["create", "update", "delete", "list", "ban"], // <-- Permissions available for created roles
} as const

export const ac = createAccessControl(statement)

export const USER = ac.newRole({
  project: ["create"],
})

export const ADMIN = ac.newRole({
  project: ["create", "update", "delete", "share", "list"],
  user: ["create", "update", "delete", "list", "ban"],
})

export const CREATOR = ac.newRole({
  project: ["create"],
})
