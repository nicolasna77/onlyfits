"use server"

import dbConnect from "@/lib/dbConnect"
import Follow from "@/models/Follow"
import User from "@/models/User"
import { auth } from "@/lib/auth"
import { headers } from "next/headers"

export async function followUser(userIdToFollow: string) {
  try {
    await dbConnect()
    
    const session = await auth.api.getSession({
      headers: await headers(),
    })

    if (!session?.user?.id) {
      return { success: false, error: "Non authentifié" }
    }

    const followerId = session.user.id
    
    // Vérifier que l'utilisateur à suivre existe
    const userToFollow = await User.findById(userIdToFollow)
    if (!userToFollow) {
      return { success: false, error: "Utilisateur non trouvé" }
    }

    // Vérifier qu'on ne suit pas déjà cet utilisateur
    const existingFollow = await Follow.findOne({
      follower: followerId,
      following: userIdToFollow,
    })

    if (existingFollow) {
      return { success: false, error: "Vous suivez déjà cet utilisateur" }
    }

    // Créer la relation de suivi
    await Follow.create({
      follower: followerId,
      following: userIdToFollow,
    })

    return { success: true, message: "Utilisateur suivi avec succès" }
  } catch (error) {
    console.error("Erreur lors du suivi:", error)
    return { success: false, error: "Erreur interne du serveur" }
  }
}

export async function unfollowUser(userIdToUnfollow: string) {
  try {
    await dbConnect()
    
    const session = await auth.api.getSession({
      headers: await headers(),
    })

    if (!session?.user?.id) {
      return { success: false, error: "Non authentifié" }
    }

    const followerId = session.user.id

    // Supprimer la relation de suivi
    const result = await Follow.findOneAndDelete({
      follower: followerId,
      following: userIdToUnfollow,
    })

    if (!result) {
      return { success: false, error: "Vous ne suivez pas cet utilisateur" }
    }

    return { success: true, message: "Utilisateur non suivi avec succès" }
  } catch (error) {
    console.error("Erreur lors de l'arrêt du suivi:", error)
    return { success: false, error: "Erreur interne du serveur" }
  }
}

export async function isFollowing(userIdToCheck: string) {
  try {
    await dbConnect()
    
    const session = await auth.api.getSession({
      headers: await headers(),
    })

    if (!session?.user?.id) {
      return { success: false, isFollowing: false }
    }

    const followerId = session.user.id

    const existingFollow = await Follow.findOne({
      follower: followerId,
      following: userIdToCheck,
    })

    return { 
      success: true, 
      isFollowing: !!existingFollow 
    }
  } catch (error) {
    console.error("Erreur lors de la vérification du suivi:", error)
    return { success: false, isFollowing: false }
  }
}

export async function getFollowersCount(userId: string) {
  try {
    await dbConnect()
    
    const count = await Follow.countDocuments({ following: userId })
    return { success: true, count }
  } catch (error) {
    console.error("Erreur lors du comptage des followers:", error)
    return { success: false, count: 0 }
  }
}

export async function getFollowingCount(userId: string) {
  try {
    await dbConnect()
    
    const count = await Follow.countDocuments({ follower: userId })
    return { success: true, count }
  } catch (error) {
    console.error("Erreur lors du comptage des following:", error)
    return { success: false, count: 0 }
  }
}