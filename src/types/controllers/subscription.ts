import type { auth } from "@/lib/auth"
import type { HTTP_STATUS } from "@/lib/constants/errors/httpStatus"
import type { Plans } from "@/models/Plan"
import type { Subscriptions } from "@/models/Subscription"

export type ErrorResultType = {
  error: {
    message: string
    code: (typeof HTTP_STATUS)[keyof typeof HTTP_STATUS]
  }
}

type ActiveSubscription = Awaited<
  ReturnType<typeof auth.api.listActiveSubscriptions>
>
type UpgradeSubscription = Awaited<
  ReturnType<typeof auth.api.upgradeSubscription>
>

export type UpgradeSubscriptionType = (args: {
  plan: string
  annual: boolean
  referenceId: string
  subscriptionId: string
  metadata: Record<string, string>
  successUrl: string
  cancelUrl: string
  returnUrl: string
  disableRedirect: boolean
  headers: Headers
}) => Promise<
  | {
      success: boolean
      res: UpgradeSubscription
    }
  | ErrorResultType
>

export type GetActiveSubscriptionType = (args: {
  referenceId: string
}) => Promise<
  | {
      success: boolean
      subscriptions: ActiveSubscription
    }
  | ErrorResultType
>

export type CreateSubscriptionType = (args: {
  plan: string
  referenceId: string
  stripeCustomerId?: string
  stripeSubscriptionId?: string
  status?:
    | "active"
    | "canceled"
    | "trialing"
    | "past_due"
    | "incomplete"
    | "unpaid"
  periodStart?: Date
  periodEnd?: Date
  cancelAtPeriodEnd?: boolean
  seats?: number
  trialStart?: Date
  trialEnd?: Date
}) => Promise<
  | {
      success: boolean
      subscription: Subscriptions
      message: string
    }
  | ErrorResultType
>

export type CancelSubscriptionType = (args: {
  subscriptionId: string
}) => Promise<
  | {
      success: boolean
      subscription: Subscriptions
      message: string
    }
  | ErrorResultType
>

export type GetSubscriptionsByUserType = (args: {
  referenceId: string
}) => Promise<
  | {
      success: boolean
      subscriptions: ActiveSubscription
    }
  | ErrorResultType
>

export type GetSubscriptionsByPlanType = (args: {
  planName: string
}) => Promise<
  | {
      success: boolean
      subscriptions: ActiveSubscription
    }
  | ErrorResultType
>

export type UpdateSubscriptionType = (args: {
  subscriptionId: string
  updateData: Partial<{
    status: string
    seats: number
    metadata: Record<string, string>
  }>
}) => Promise<
  | {
      success: boolean
      subscription: Subscriptions
      message: string
    }
  | ErrorResultType
>

export type DeleteSubscriptionType = (args: {
  subscriptionId: string
}) => Promise<
  | {
      success: boolean
      message: string
    }
  | ErrorResultType
>

export type GetUserActiveSubscriptionsType = () => Promise<
  | {
      success: boolean
      subscriptions: ActiveSubscription
    }
  | ErrorResultType
>

export type CreateUserSubscriptionType = (args: { plan: string }) => Promise<
  | {
      success: boolean
      subscription: Subscriptions
      message: string
    }
  | ErrorResultType
>

export type CancelUserSubscriptionType = (args: {
  subscriptionId: string
}) => Promise<
  | {
      success: boolean
      subscription: Subscriptions
      message: string
    }
  | ErrorResultType
>

export type IsUserSubscribedToCreatorType = (args: {
  creatorId: string
}) => Promise<
  | {
      success: boolean
      isSubscribed: boolean
      subscription: Subscriptions | null
      plan: Plans | null
    }
  | ErrorResultType
>

export type SubscribeToCreatorType = (args: {
  creatorId: string
  planName: string
}) => Promise<
  | {
      success: boolean
      redirectUrl?: string
    }
  | ErrorResultType
>
