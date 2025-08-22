import type { Types } from "mongoose"

export type UserDto = {
  userId: Types.ObjectId
  name: string
  bio: string
  profession: string
  profileImage: File | null
  bannerImage: File | null
}
