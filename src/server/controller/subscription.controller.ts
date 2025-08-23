import { returnError } from "@/lib/errorHandling"
import { getUserIdFromSession } from "@/lib/getAuthApiHelper"
import {
  cancelSubscription,
  cancelUserSubscription,
  createSubscription,
  createUserSubscription,
  deleteSubscription,
  getActiveSubscription,
  getSubscriptionsByPlan,
  getSubscriptionsByUser,
  getUserActiveSubscriptions,
  isUserSubscribedToCreator,
  subscribeToCreator,
  updateSubscription,
  upgradeSubscription,
} from "@/server/services/subscription.service"
import type {
  CancelSubscriptionType,
  CancelUserSubscriptionType,
  CreateSubscriptionType,
  CreateUserSubscriptionType,
  DeleteSubscriptionType,
  GetActiveSubscriptionType,
  GetSubscriptionsByPlanType,
  GetSubscriptionsByUserType,
  GetUserActiveSubscriptionsType,
  IsUserSubscribedToCreatorType,
  SubscribeToCreatorType,
  UpdateSubscriptionType,
  UpgradeSubscriptionType,
} from "@/types/controllers/subscription"

import mongoose from "mongoose"

const upgradeSubscriptionController: UpgradeSubscriptionType = async ({
  plan,
  annual,
  referenceId,
  subscriptionId,
  metadata,
  successUrl,
  cancelUrl,
  returnUrl,
  disableRedirect,
  headers,
}) => {
  const res = await upgradeSubscription(
    plan,
    annual,
    referenceId,
    subscriptionId,
    metadata,
    successUrl,
    cancelUrl,
    returnUrl,
    disableRedirect,
    headers,
  )

  return {
    success: true,
    res,
  }
}
const getActiveSubscriptionController: GetActiveSubscriptionType = async ({
  referenceId,
}) => {
  try {
    const subscriptions = await getActiveSubscription(referenceId)

    return {
      success: true,
      subscriptions,
    }
  } catch (error) {
    return returnError(error)
  }
}
const createSubscriptionController: CreateSubscriptionType = async (
  subscriptionData,
) => {
  try {
    const savedSubscription = await createSubscription(subscriptionData)

    return {
      success: true,
      subscription: savedSubscription,
      message: "Abonnement créé avec succès",
    }
  } catch (error) {
    return returnError(error)
  }
}
const cancelSubscriptionController: CancelSubscriptionType = async ({
  subscriptionId,
}) => {
  try {
    const savedSubscription = await cancelSubscription(subscriptionId)

    return {
      success: true,
      subscription: JSON.parse(JSON.stringify(savedSubscription)),
      message: "Abonnement annulé avec succès",
    }
  } catch (error) {
    return returnError(error)
  }
}
const getSubscriptionsByUserController: GetSubscriptionsByUserType = async ({
  referenceId,
}) => {
  try {
    const subscriptions = await getSubscriptionsByUser(referenceId)

    return {
      success: true,
      subscriptions: subscriptions || [],
    }
  } catch (error) {
    return returnError(error)
  }
}
const getSubscriptionsByPlanController: GetSubscriptionsByPlanType = async ({
  planName,
}) => {
  try {
    const subscriptions = await getSubscriptionsByPlan(planName)

    return {
      success: true,
      subscriptions: JSON.parse(JSON.stringify(subscriptions)),
    }
  } catch (error) {
    return returnError(error)
  }
}
const updateSubscriptionController: UpdateSubscriptionType = async ({
  subscriptionId,
  updateData,
}) => {
  try {
    const updatedSubscription = await updateSubscription(
      subscriptionId,
      updateData,
    )

    return {
      success: true,
      subscription: JSON.parse(JSON.stringify(updatedSubscription)),
      message: "Plan mis à jour avec succès",
    }
  } catch (error) {
    return returnError(error)
  }
}
const deleteSubscriptionController: DeleteSubscriptionType = async ({
  subscriptionId,
}) => {
  try {
    const id = new mongoose.Types.ObjectId(subscriptionId)
    await deleteSubscription(id)

    return {
      success: true,
      message: "Plan supprimé avec succès",
    }
  } catch (error) {
    return returnError(error)
  }
}
const getUserActiveSubscriptionsController: GetUserActiveSubscriptionsType =
  async () => {
    try {
      const userId = await getUserIdFromSession()
      const id = new mongoose.Types.ObjectId(userId)
      const subscriptions = await getUserActiveSubscriptions(id)

      return {
        success: true,
        subscriptions,
      }
    } catch (error) {
      return returnError(error)
    }
  }
const createUserSubscriptionController: CreateUserSubscriptionType = async ({
  plan,
}) => {
  try {
    const userId = await getUserIdFromSession()
    const uniqueRef = `${userId}_${Date.now()}`
    const subscription = await createUserSubscription(plan, uniqueRef)

    return {
      success: true,
      subscription,
      message: "Created",
    }
  } catch (error) {
    return returnError(error)
  }
}
const cancelUserSubscriptionController: CancelUserSubscriptionType = async ({
  subscriptionId,
}) => {
  try {
    const id = new mongoose.Types.ObjectId(subscriptionId)
    const subscription = await cancelUserSubscription(id)

    return {
      success: true,
      subscription,
      message: "Canceled",
    }
  } catch (error) {
    return returnError(error)
  }
}
//  Todo: j'ai pas compris la logique, je touche pas
const isUserSubscribedToCreatorController: IsUserSubscribedToCreatorType =
  async ({ creatorId }) => {
    try {
      const userId = await getUserIdFromSession()
      const castedUserId = new mongoose.Types.ObjectId(userId)
      const castedCreatorId = new mongoose.Types.ObjectId(creatorId)
      const { subscription, plan } = await isUserSubscribedToCreator(
        castedCreatorId,
        castedUserId,
      )

      return {
        success: true,
        subscription,
        plan,
      }
    } catch (error) {
      return returnError(error)
    }
  }
const subscribeToCreatorController: SubscribeToCreatorType = async ({
  creatorId,
  planName,
}) => {
  try {
    const userId = await getUserIdFromSession()
    const castedUserId = new mongoose.Types.ObjectId(userId)
    const castedCreatorId = new mongoose.Types.ObjectId(creatorId)
    const { redirectUrl } = await subscribeToCreator(
      castedCreatorId,
      planName,
      castedUserId,
    )

    return {
      success: true,
      redirectUrl: redirectUrl || "",
    }
  } catch (error) {
    return returnError(error)
  }
}

export {
  cancelSubscriptionController as cancelSubscription,
  cancelUserSubscriptionController as cancelUserSubscription,
  createSubscriptionController as createSubscription,
  createUserSubscriptionController as createUserSubscription,
  deleteSubscriptionController as deleteSubscription,
  getActiveSubscriptionController as getActiveSubscription,
  getSubscriptionsByPlanController as getSubscriptionsByPlan,
  getSubscriptionsByUserController as getSubscriptionsByUser,
  getUserActiveSubscriptionsController as getUserActiveSubscriptions,
  isUserSubscribedToCreatorController as isUserSubscribedToCreator,
  subscribeToCreatorController as subscribeToCreator,
  updateSubscriptionController as updateSubscription,
  upgradeSubscriptionController as upgradeSubscription,
}
