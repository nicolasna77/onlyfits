import { createAccessControl } from "better-auth/plugins/access"

export const statement = {
  project: ["create", "share", "update", "delete", "list"], // <-- Permissions available for created roles
  user: ["create", "update", "delete", "list"], // <-- Permissions available for created roles
} as const

const ac = createAccessControl(statement)

export const user = ac.newRole({
  project: ["create"],
})

export const admin = ac.newRole({
  project: ["create", "update", "delete", "share", "list"],
  user: ["create", "update", "delete", "list"],
})

export const creator = ac.newRole({
  project: ["create"],
})
