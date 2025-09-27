import type { Types } from "mongoose"

export type PopulatedAuthor = {
  _id: Types.ObjectId
  name: string
  image?: string
}

export type PopulatedComment = {
  _id: Types.ObjectId
  text: string
  createdAt: Date
  author: PopulatedAuthor
  likes: Types.ObjectId[]
}
