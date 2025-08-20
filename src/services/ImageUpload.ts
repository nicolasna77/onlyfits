"use server"

import { put } from "@vercel/blob"
import { getUserIdFromSession } from "@/lib/getAuthApiHelper"
import { errorHandling, returnError } from "@/lib/errorHandling"
import { HTTP_STATUS } from "@/lib/constants/errors/httpStatus"
import dbConnect from "@/lib/dbConnect"
import User from "@/models/User"

export type ImageType = "avatar" | "banner" | "content"

export async function uploadUserImage(
  formData: FormData,
  imageType: ImageType,
): Promise<
  | { success: boolean; url: string; message: string }
  | { error: { message: string; code: number } }
> {
  try {
    const userId = await getUserIdFromSession()
    const file = formData.get("image") as File

    if (!file) {
      return {
        error: {
          message: "Aucun fichier fourni",
          code: HTTP_STATUS.BAD_REQUEST,
        },
      }
    }

    // Validation du fichier
    if (!file.type.startsWith("image/")) {
      return {
        error: {
          message: "Le fichier doit être une image",
          code: HTTP_STATUS.BAD_REQUEST,
        },
      }
    }

    // Limite de taille : 5MB
    const maxSize = 5 * 1024 * 1024

    if (file.size > maxSize) {
      return {
        error: {
          message: "L'image ne peut pas dépasser 5MB",
          code: HTTP_STATUS.BAD_REQUEST,
        },
      }
    }

    const res = await errorHandling(
      "internal.upload",
      async () => {
        await dbConnect()

        // Récupérer l'utilisateur pour obtenir l'ancienne image
        const currentUser = await User.findById(userId)

        if (!currentUser) {
          throw new Error("Utilisateur non trouvé")
        }

        const updateField = imageType === "avatar" ? "image" : "bannerImage"
        // Upload la nouvelle image vers Vercel Blob
        const fileName = `${imageType}-${userId}-${Date.now()}.${file.name.split(".").pop()}`
        const blob = await put(fileName, file, {
          access: "public",
        })
        // Mettre à jour l'URL dans la base de données
        const updatedUser = await User.findByIdAndUpdate(
          userId,
          { [updateField]: blob.url },
          { new: true, runValidators: true },
        )

        if (!updatedUser) {
          throw new Error("Erreur lors de la mise à jour")
        }

        // Si il y avait une ancienne image, on peut optionnellement la supprimer de Vercel Blob
        // Note: Vercel Blob ne fournit pas d'API de suppression gratuite, donc on garde l'ancienne image
        // mais elle ne sera plus référencée dans la base de données

        return {
          success: true,
          url: blob.url,
          message: `${imageType === "avatar" ? "Photo de profil" : "Bannière"} mise à jour avec succès`,
        }
      },
      HTTP_STATUS.INTERNAL_SERVER_ERROR,
    )

    return res
  } catch (error) {
    console.error("Error in uploadUserImage:", error)

    return returnError(error)
  }
}

export async function deleteUserImage(
  imageType: ImageType,
): Promise<
  | { success: boolean; message: string }
  | { error: { message: string; code: number } }
> {
  try {
    const userId = await getUserIdFromSession()
    await dbConnect()

    const res = await errorHandling(
      "badRequest.userID",
      async () => {
        const updateField = imageType === "avatar" ? "image" : "bannerImage"
        const updatedUser = await User.findByIdAndUpdate(
          userId,
          { [updateField]: "" },
          { new: true, runValidators: true },
        )

        if (!updatedUser) {
          throw new Error("Utilisateur non trouvé")
        }

        return {
          success: true,
          message: `${imageType === "avatar" ? "Photo de profil" : "Bannière"} supprimée avec succès`,
        }
      },
      HTTP_STATUS.BAD_REQUEST,
    )

    return res
  } catch (error) {
    console.error("Error in deleteUserImage:", error)

    return returnError(error)
  }
}

export async function uploadContentImage(
  file: File,
): Promise<
  | { success: boolean; url: string; message: string }
  | { error: { message: string; code: number } }
> {
  try {
    const userId = await getUserIdFromSession()

    if (!file) {
      return {
        error: {
          message: "Aucun fichier fourni",
          code: HTTP_STATUS.BAD_REQUEST,
        },
      }
    }

    // Validation du fichier
    if (!file.type.startsWith("image/")) {
      return {
        error: {
          message: "Le fichier doit être une image",
          code: HTTP_STATUS.BAD_REQUEST,
        },
      }
    }

    // Limite de taille : 10MB pour les images de contenu
    const maxSize = 10 * 1024 * 1024

    if (file.size > maxSize) {
      return {
        error: {
          message: "L'image ne peut pas dépasser 10MB",
          code: HTTP_STATUS.BAD_REQUEST,
        },
      }
    }

    const res = await errorHandling(
      "internal.upload",
      async () => {
        // Upload la nouvelle image vers Vercel Blob
        const fileName = `content-${userId}-${Date.now()}.${file.name.split(".").pop()}`
        const blob = await put(fileName, file, {
          access: "public",
        })

        return {
          success: true,
          url: blob.url,
          message: "Image uploadée avec succès",
        }
      },
      HTTP_STATUS.INTERNAL_SERVER_ERROR,
    )

    return res
  } catch (error) {
    console.error("Error in uploadContentImage:", error)

    return returnError(error)
  }
}
