import type { Users } from "@/models/User"
import type { DurationType } from "@/types/api"

export type UpdateType = Partial<Users>

export type BanType = {
  reason: string
  duration: DurationType
}

export type FormUserType = UpdateType | BanType
