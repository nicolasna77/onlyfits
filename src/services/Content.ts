"use server"

import { auth } from "@/lib/auth"
import { HTTP_STATUS } from "@/lib/constants/errors/httpStatus"
import dbConnect from "@/lib/dbConnect"
import { Content, type Contents } from "@/models/Content"
import User, { type Users } from "@/models/User"
import { Types } from "mongoose"
import { headers } from "next/headers"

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
      return {
        error: { message: ["Non autorisé"], code: HTTP_STATUS.UNAUTHORIZED },
      }
    }

    // Validation du contentId
    if (!contentId || !Types.ObjectId.isValid(contentId)) {
      return {
        error: {
          message: ["ID de contenu invalide"],
          code: HTTP_STATUS.BAD_REQUEST,
        },
      }
    }

    const userId = session.user.id
    if (!Types.ObjectId.isValid(userId)) {
      return {
        error: {
          message: ["ID utilisateur invalide"],
          code: HTTP_STATUS.BAD_REQUEST,
        },
      }
    }

    await dbConnect()

    // Vérifier que le contenu existe
    const content = await Content.findById(contentId)
    if (!content) {
      return {
        error: {
          message: ["Contenu introuvable"],
          code: HTTP_STATUS.NOT_FOUND,
        },
      }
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
        error: {
          message: ["Erreur lors de la mise à jour"],
          code: HTTP_STATUS.INTERNAL_SERVER_ERROR,
        },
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
        return {
          error: { message: ["ID invalide"], code: HTTP_STATUS.BAD_REQUEST },
        }
      }
      if (error.name === "ValidationError") {
        return {
          error: {
            message: ["Données invalides"],
            code: HTTP_STATUS.BAD_REQUEST,
          },
        }
      }
    }

    return {
      error: {
        message: ["Erreur interne du serveur"],
        code: HTTP_STATUS.INTERNAL_SERVER_ERROR,
      },
    }
  }
}

const addContent = async (data: {
  title: string
  description?: string
  type: "text" | "video" | "image" | "pdf"
  url: string
  thumbnail?: string
  isPublic: boolean
  program_id?: string
}) => {
  try {
    // Validation de l'authentification
    const session = await auth.api.getSession({
      headers: await headers(),
    })
    if (!session) {
      return {
        error: { message: ["Non autorisé"], code: HTTP_STATUS.UNAUTHORIZED },
      }
    }

    // Validation des données
    if (!data.title?.trim()) {
      return {
        error: {
          message: ["Le titre est requis"],
          code: HTTP_STATUS.BAD_REQUEST,
        },
      }
    }
    if (!data.url?.trim()) {
      return {
        error: {
          message: ["L'URL est requise"],
          code: HTTP_STATUS.BAD_REQUEST,
        },
      }
    }
    if (!["text", "video", "image", "pdf"].includes(data.type)) {
      return {
        error: {
          message: ["Type de contenu invalide"],
          code: HTTP_STATUS.BAD_REQUEST,
        },
      }
    }

    // Validation du program_id s'il est fourni
    if (data.program_id && !Types.ObjectId.isValid(data.program_id)) {
      return {
        error: {
          message: ["ID de programme invalide"],
          code: HTTP_STATUS.BAD_REQUEST,
        },
      }
    }

    await dbConnect()

    // Créer le nouveau contenu
    const newContent = new Content({
      creator: new Types.ObjectId(session.user.id),
      title: data.title.trim(),
      description: data.description?.trim() || undefined,
      type: data.type,
      url: data.url.trim(),
      thumbnail: data.thumbnail?.trim() || undefined,
      isPublic: data.isPublic,
      program_id: data.program_id
        ? new Types.ObjectId(data.program_id)
        : undefined,
      commentsSubset: [],
      commentsOverflow: [],
      number_of_comments: 0,
      number_of_likes: 0,
      likes: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    })

    const savedContent = await newContent.save()

    // Populer le créateur pour retourner les données complètes
    const populatedContent = await Content.findById(savedContent._id).populate({
      path: "creator",
      model: User,
    })

    return {
      success: true,
      content: populatedContent,
      message: "Contenu créé avec succès",
    }
  } catch (error) {
    console.error("Erreur dans addContent:", error)

    // Gestion spécifique des erreurs MongoDB
    if (error instanceof Error) {
      if (error.name === "ValidationError") {
        return {
          error: {
            message: ["Données invalides"],
            code: HTTP_STATUS.BAD_REQUEST,
          },
        }
      }
      if (error.name === "CastError") {
        return {
          error: {
            message: ["Format de données invalide"],
            code: HTTP_STATUS.BAD_REQUEST,
          },
        }
      }
    }

    return {
      error: {
        message: ["Erreur interne du serveur"],
        code: HTTP_STATUS.INTERNAL_SERVER_ERROR,
      },
    }
  }
}

export { addContent, addLike, getContent, getLikes }
