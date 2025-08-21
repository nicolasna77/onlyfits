// "use server"

// import { auth } from "@/lib/auth"
// import { HTTP_STATUS } from "@/lib/constants/errors/httpStatus"
// import dbConnect from "@/lib/dbConnect"
// import { errorHandling, returnError } from "@/lib/errorHandling"
// import { getUserIdFromSession } from "@/lib/getAuthApiHelper"
// import { getContentApiHelper } from "@/lib/getContentApiHelper"
// import { Content, type Contents } from "@/models/Content"
// import User, { type Users } from "@/models/User"
// import { Types } from "mongoose"
// import { headers } from "next/headers"

// const getContent = async (
//   filter: string = "recent",
//   limit: number = 50,
//   offset: number = 0,
//   creator: string = "null",
// ) => {
//   await dbConnect()

//   const query: Record<string, unknown> = {}

//   if (creator !== "null") {
//     query.creator = creator
//   }

//   const session = await auth.api.getSession({
//     headers: await headers(),
//   })
//   const total = await Content.countDocuments(query)

//   // Définir le tri en fonction du filtre
//   let sortCriteria: { [key: string]: 1 | -1 } = { createdAt: -1 }

//   switch (filter) {
//     case "recent":
//       sortCriteria = { createdAt: -1 }

//       break

//     case "oldest":
//       sortCriteria = { createdAt: 1 }

//       break

//     case "popular":
//       sortCriteria = {
//         number_of_likes: -1,
//         number_of_comments: -1,
//         createdAt: -1,
//       }

//       break

//     case "most_liked":
//       sortCriteria = { number_of_likes: -1, createdAt: -1 }

//       break

//     case "most_commented":
//       sortCriteria = { number_of_comments: -1, createdAt: -1 }

//       break

//     default:
//       sortCriteria = { createdAt: -1 }
//   }

//   const postsQuery = Content.find(query)
//     .sort(sortCriteria)
//     .skip(offset)
//     .limit(limit)
//   const posts: Contents[] | (Contents[] & { user: Users }) =
//     creator === "null"
//       ? await postsQuery
//           .populate({
//             path: "creator",
//             model: User,
//           })
//           .populate({
//             path: "commentsSubset.author",
//             select: "name image",
//           })
//       : await postsQuery.populate({
//           path: "commentsSubset.author",
//           select: "name image",
//         })
//   const isFinite = total < limit
//   // Always map posts to add userLiked property
//   const postsWithUserLiked = posts.map((e) => {
//     if (!session) {
//       return { ...e.toObject(), userLiked: false }
//     }

//     const creatorId = session?.user.id
//     const isLiked = (likes: Types.ObjectId[]) =>
//       likes.some((like) => like.toString() === creatorId)

//     return { ...e.toObject(), userLiked: isLiked(e.likes) }
//   })

//   return { posts: JSON.stringify(postsWithUserLiked), isFinite }
// }
// const getLikes: (contentId: string) => Promise<{
//   number_of_likes: number
//   userLiked: boolean
// }> = async (contentId: string) => {
//   await dbConnect()
//   const content = await Content.findById(contentId).populate("likes")
//   const session = await auth.api.getSession({
//     headers: await headers(),
//   })

//   if (!session) {
//     return { number_of_likes: content.number_of_likes, userLiked: false }
//   }

//   const creatorId = session.user.id
//   const userLiked = content.likes.some(
//     (like: { _id: Types.ObjectId }) => like._id.toString() === creatorId,
//   )

//   return { number_of_likes: content.number_of_likes, userLiked }
// }
// const addLike = async (
//   contentId: string,
// ): Promise<
//   | { likes: number; action: "liked" | "unliked" }
//   | {
//       error: {
//         message: string
//         code: (typeof HTTP_STATUS)[keyof typeof HTTP_STATUS]
//       }
//     }
//   | null
// > => {
//   try {
//     const userId = await getUserIdFromSession()
//     await dbConnect()
//     const content = await getContentApiHelper(contentId)
//     const userObjectId = new Types.ObjectId(userId)
//     // Vérifier si l'utilisateur a déjà liké ce contenu
//     const hasLiked = content.likes.some(
//       (like: Types.ObjectId) => like.toString() === userId,
//     )

//     return await errorHandling(
//       "internal.update",
//       async () => {
//         const { updateQuery, action } = hasLiked
//           ? {
//               updateQuery: {
//                 $pull: { likes: userObjectId },
//                 $inc: { number_of_likes: -1 },
//               },
//               action: "unliked" as const,
//             }
//           : {
//               updateQuery: {
//                 $addToSet: { likes: userObjectId }, // $addToSet évite les doublons
//                 $inc: { number_of_likes: 1 },
//               },
//               action: "liked" as const,
//             }
//         const updatedContent = await Content.findByIdAndUpdate(
//           contentId,
//           updateQuery,
//           { new: true },
//         )

//         if (!updatedContent) {
//           return null
//         }

//         return { likes: updatedContent.number_of_likes, action }
//       },
//       HTTP_STATUS.INTERNAL_SERVER_ERROR,
//     )
//   } catch (error) {
//     return returnError(error)
//   }
// }
// const addContent = async (data: {
//   description: string
//   isPublic: boolean
//   program_id?: string
// }) => {
//   try {
//     // Validation de l'authentification

//     const userId = await getUserIdFromSession()

//     await dbConnect()

//     // Créer le nouveau contenu
//     const newContent = new Content({
//       creator: new Types.ObjectId(userId),
//       description: data.description?.trim() || undefined,
//     })
//     const savedContent = await errorHandling(
//       "internal.create",
//       async () => await newContent.save(),
//       HTTP_STATUS.BAD_REQUEST,
//     )
//     // Populer le créateur pour retourner les données complètes
//     const populatedContent = await errorHandling(
//       "internal.create",
//       async () =>
//         await Content.findById(savedContent._id).populate({
//           path: "creator",
//           model: User,
//         }),
//       HTTP_STATUS.BAD_REQUEST,
//     )
//     const res = JSON.parse(JSON.stringify(populatedContent))

//     return {
//       success: true,
//       content: res,
//       message: "Contenu créé avec succès",
//     }
//   } catch (error) {
//     return returnError(error)
//   }
// }
// const updateContent = async (contentId: string, description: string) => {
//   try {
//     const userId = await getUserIdFromSession()
//     await dbConnect()

//     const content = await Content.findById(contentId)

//     if (!content) {
//       return returnError(new Error("Contenu non trouvé"))
//     }

//     // Vérifier que l'utilisateur est le créateur du contenu
//     if (content.creator.toString() !== userId) {
//       return returnError(new Error("Non autorisé à modifier ce contenu"))
//     }

//     const updatedContent = await errorHandling(
//       "internal.update",
//       async () =>
//         await Content.findByIdAndUpdate(
//           contentId,
//           { description: description.trim() },
//           { new: true },
//         ).populate({
//           path: "creator",
//           model: User,
//         }),
//       HTTP_STATUS.INTERNAL_SERVER_ERROR,
//     )

//     return {
//       success: true,
//       message: "Contenu mis à jour avec succès",
//       content: JSON.parse(JSON.stringify(updatedContent)),
//     }
//   } catch (error) {
//     return returnError(error)
//   }
// }
// const deleteContent = async (contentId: string) => {
//   try {
//     const userId = await getUserIdFromSession()
//     await dbConnect()

//     const content = await Content.findById(contentId)

//     if (!content) {
//       return returnError(new Error("Contenu non trouvé"))
//     }

//     // Vérifier que l'utilisateur est le créateur du contenu
//     if (content.creator.toString() !== userId) {
//       return returnError(new Error("Non autorisé à supprimer ce contenu"))
//     }

//     await errorHandling(
//       "internal.delete",
//       async () => await Content.findByIdAndDelete(contentId),
//       HTTP_STATUS.INTERNAL_SERVER_ERROR,
//     )

//     return { success: true, message: "Contenu supprimé avec succès" }
//   } catch (error) {
//     return returnError(error)
//   }
// }

// export {
//   addContent,
//   addLike,
//   deleteContent,
//   getContent,
//   getLikes,
//   updateContent,
// }
