"use server"
//  dept: if the user wants to move away from ably he can use this
// todo: idk

import Chat from "@/models/Chat"
import { sortParticipants } from "@/services/ChatRoom"
import { Types } from "mongoose"

const MAX_MESSAGES_PER_BUCKET = 100

<<<<<<< HEAD
const sortParticipants = (id1: string, id2: string) => {
  return [id1, id2].sort() as [string, string]
}

export const sendMessage = async (
=======
const sendMessage = async (
>>>>>>> 46a1f20a20f9047da5937a6e5df0fb8b6fe43b87
  senderId: string,
  receiverId: string,
  content: string,
) => {
  if (!senderId || !receiverId || !content) {
    return { error: { message: ["Non autorisé"], code: 401 } }
  }

  const [userA, userB] = sortParticipants(senderId, receiverId)

  const participants = [new Types.ObjectId(userA), new Types.ObjectId(userB)]

  const lastBucket = await Chat.findOne({ participants }).sort({
    bucketNumber: -1,
  })

  // each chat between two users is in a 'bucket'. If the content exceeds 16mb its a big no no in mongodb
  let bucketToUse

  if (!lastBucket || lastBucket.totalMessages >= MAX_MESSAGES_PER_BUCKET) {
    const bucketNumber = lastBucket ? lastBucket.bucketNumber + 1 : 1
    bucketToUse = new Chat({
      participants,
      bucketNumber,
      messages: [],
    })
  } else {
    bucketToUse = lastBucket
  }

  bucketToUse.messages.push({
    sender: new Types.ObjectId(senderId),
    message: content,
    timestamp: new Date(),
  })

  await bucketToUse.save()

  return {
    success: true,
    content: bucketToUse,
    message: "message envoyé avec succès",
  }
}

export const getChatHistory = async (userAId: string, userBId: string) => {
  const [userA, userB] = sortParticipants(userAId, userBId)

  const participants = [new Types.ObjectId(userA), new Types.ObjectId(userB)]

  const buckets = await Chat.find({ participants }).sort({
    bucketNumber: 1,
  })

  const messages = buckets.flatMap((bucket) => bucket.messages)

  return {
    success: true,
    content: messages,
    message: "message envoyé avec succès",
  }
}

// export { getChatHistory, sendMessage }
