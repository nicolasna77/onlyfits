import { getAllUserSubscriptions } from "@/services/Subscription"
import SubscriptionsStats from "@/components/subscription/SubscriptionsStats"
import SubscriptionsList from "@/components/subscription/SubscriptionsList"
import { Badge } from "@/components/ui/badge"
import { CreditCard } from "lucide-react"

interface Subscription {
  id: string
  planName: string
  status: string
  periodStart?: Date
  periodEnd?: Date
  stripeSubscriptionId?: string
  cancelAtPeriodEnd?: boolean
  seats: number
  createdAt?: Date
  plan: {
    id?: string
    name: string
    price?: string
    description?: string
    creatorId?: string
  }
  creator?: {
    id: string
    name: string
    image?: string
  } | null
}

export default async function SubscriptionSettingsPage() {
  const result = await getAllUserSubscriptions()
  const rawSubscriptions =
    result.success && result.subscriptions ? result.subscriptions : []
  const subscriptions: Subscription[] = rawSubscriptions.map((sub) => ({
    id: sub.id,
    planName: sub.planName,
    status: sub.status,
    periodStart: sub.periodStart,
    periodEnd: sub.periodEnd,
    stripeSubscriptionId: sub.stripeSubscriptionId,
    cancelAtPeriodEnd: sub.cancelAtPeriodEnd,
    seats: sub.seats,
    createdAt: sub.createdAt,
    plan: {
      id: sub.plan.id,
      name: sub.plan.name,
      price: sub.plan.price,
      description: sub.plan.description,
      creatorId: sub.plan.creatorId,
    },
    creator: sub.creator,
  }))
  const activeCount = subscriptions.filter(
    (sub) => sub.status === "active" || sub.status === "trialing",
  ).length

  return (
    <div className="container mx-auto px-4 py-8 space-y-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary/10 rounded-lg">
            <CreditCard className="h-6 w-6 text-primary" />
          </div>
          <div>
            <div className="text-2xl">Mes Abonnements</div>
            <p className="text-muted-foreground">
              {subscriptions.length > 0
                ? `Gérez vos ${subscriptions.length} abonnement${subscriptions.length !== 1 ? "s" : ""}`
                : "Aucun abonnement trouvé"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {activeCount > 0 && (
            <Badge variant="secondary" className="px-3 py-1">
              {activeCount} actif{activeCount !== 1 ? "s" : ""}
            </Badge>
          )}
        </div>
      </div>

      <SubscriptionsStats subscriptions={subscriptions} />
      <SubscriptionsList subscriptions={subscriptions} />
    </div>
  )
}
