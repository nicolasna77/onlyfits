import { HTTP_STATUS } from "@/lib/constants/errors/httpStatus"
import { errorHandling } from "@/lib/errorHandling"
import Subscription from "@/models/Subscription"

const getSubscriptionApiHelper = async (subscriptionId: string) => {
  // cast (todo: fix type partout cette fonction est utilisé)
  const mongoSubscriptionId = new (await import("mongoose")).Types.ObjectId(
    subscriptionId,
  )

  const subscription = await errorHandling(
    "notFound.content",
    async () => await Subscription.findById(mongoSubscriptionId),
    HTTP_STATUS.NOT_FOUND,
  )

  return subscription
}
export { getSubscriptionApiHelper }
