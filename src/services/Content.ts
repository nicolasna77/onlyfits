"use server"

import dbConnect from "@/lib/dbConnect"
import { Content, Contents } from "@/models/Content"
import User, { Users } from "@/models/User"
import { auth } from "@/lib/auth"
import { headers } from "next/headers"
import { Types } from "mongoose"

const getContent = async (
  filter: string[] | "all",
  limit: number,
  offset: number = 0,
  creator: string = "null",
) => {
  await dbConnect()

  const query: Record<string, unknown> = {}

  if (creator !== "null") {
    query.creator = creator
  }

  if (filter !== "all") {
    if (Array.isArray(filter)) {
      if (filter.length > 0) {
        query.type = { $in: filter }
      }
    } else {
      query.type = filter
    }
  }

  const session = await auth.api.getSession({
    headers: await headers(),
  })

  const total = await Content.countDocuments(query)
  const postsQuery = Content.find(query).skip(offset).limit(limit)

  let posts: Contents[] | (Contents[] & { user: Users })
  if (creator === "null") {
    posts = await postsQuery.populate({
      path: "creator",
      model: User,
    })
  } else {
    posts = await postsQuery
  }

  const isFinite = total < limit
  if (session) {
    const creatorId = session?.user.id

    const isLiked = (likes: Types.ObjectId[]) => {
      return likes.some((like) => like.toString() === creatorId) ? true : false
    }
    const postsBuild = posts

    posts = postsBuild.map((e) => {
      return Object.assign(e, { userLiked: isLiked(e.likes) })
    })
  }

  return { posts: JSON.stringify(posts), isFinite }
}

const getLikes: (contentId: string) => Promise<{
  number_of_likes: number
  userLiked: boolean
}> = async (contentId: string) => {
  await dbConnect()
  const content = await Content.findById(contentId).populate("likes")
  const session = await auth.api.getSession({
    headers: await headers(),
  })
  if (!session)
    return { number_of_likes: content.number_of_likes, userLiked: false }
  const creatorId = session.user.id
  const userLiked = content.likes.some(
    (like: { _id: Types.ObjectId }) => like._id.toString() === creatorId,
  )
  return { number_of_likes: content.number_of_likes, userLiked }
}

const addLike: (
  contentId: string,
) => Promise<
  | { likes: number; action: "liked" | "unliked" }
  | { error: { message: string[]; code: number } }
> = async (contentId: string) => {
  try {
    // Validation de l'authentification
    const session = await auth.api.getSession({
      headers: await headers(),
    })
    if (!session) {
      return { error: { message: ["Non autorisé"], code: 401 } }
    }

    // Validation du contentId
    if (!contentId || !Types.ObjectId.isValid(contentId)) {
      return { error: { message: ["ID de contenu invalide"], code: 400 } }
    }

    const userId = session.user.id
    if (!Types.ObjectId.isValid(userId)) {
      return { error: { message: ["ID utilisateur invalide"], code: 400 } }
    }

    await dbConnect()

    // Vérifier que le contenu existe
    const content = await Content.findById(contentId)
    if (!content) {
      return { error: { message: ["Contenu introuvable"], code: 404 } }
    }

    // Convertir l'userId en ObjectId pour la comparaison
    const userObjectId = new Types.ObjectId(userId)

    // Vérifier si l'utilisateur a déjà liké ce contenu
    const hasLiked = content.likes.some(
      (like: Types.ObjectId) => like.toString() === userId,
    )

    let updatedContent
    let action: "liked" | "unliked"

    if (hasLiked) {
      // Retirer le like (opération atomique)
      updatedContent = await Content.findByIdAndUpdate(
        contentId,
        {
          $pull: { likes: userObjectId },
          $inc: { number_of_likes: -1 },
        },
        { new: true },
      )
      action = "unliked"
    } else {
      // Ajouter le like (opération atomique)
      updatedContent = await Content.findByIdAndUpdate(
        contentId,
        {
          $addToSet: { likes: userObjectId }, // $addToSet évite les doublons
          $inc: { number_of_likes: 1 },
        },
        { new: true },
      )
      action = "liked"
    }

    if (!updatedContent) {
      return {
        error: { message: ["Erreur lors de la mise à jour"], code: 500 },
      }
    }

    return {
      likes: updatedContent.number_of_likes,
      action,
    }
  } catch (error) {
    console.error("Erreur dans addLike:", error)

    // Gestion spécifique des erreurs MongoDB
    if (error instanceof Error) {
      if (error.name === "CastError") {
        return { error: { message: ["ID invalide"], code: 400 } }
      }
      if (error.name === "ValidationError") {
        return { error: { message: ["Données invalides"], code: 400 } }
      }
    }

    return { error: { message: ["Erreur interne du serveur"], code: 500 } }
  }
}

export { getContent, getLikes, addLike }
