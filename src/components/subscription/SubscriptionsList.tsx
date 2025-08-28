import SubscriptionCard from "./SubscriptionCard"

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

interface SubscriptionsListProps {
  subscriptions: Subscription[]
}

export default function SubscriptionsList({
  subscriptions,
}: SubscriptionsListProps) {
  if (subscriptions.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground text-lg">
          Vous n'avez aucun abonnement pour le moment
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Liste des Abonnements</h2>
        <p className="text-muted-foreground">
          Gérez tous vos abonnements actifs et passés
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {subscriptions.map((subscription) => (
          <SubscriptionCard key={subscription.id} subscription={subscription} />
        ))}
      </div>
    </div>
  )
}
