import SubscriptionsStatsItem from "./SubscriptionsStatsItem"

interface Subscription {
  status: string
  plan: {
    price?: string
  }
}

interface SubscriptionsStatsProps {
  subscriptions: Subscription[]
}

export default function SubscriptionsStats({
  subscriptions,
}: SubscriptionsStatsProps) {
  const activeCount = subscriptions.filter(
    (sub) => sub.status === "active" || sub.status === "trialing",
  ).length
  const canceledCount = subscriptions.filter(
    (sub) => sub.status === "canceled",
  ).length
  const totalMonthlySpend = subscriptions
    .filter((sub) => sub.status === "active" || sub.status === "trialing")
    .reduce((total, sub) => {
      const price = parseFloat(sub.plan.price || "0")

      return total + price
    }, 0)
  const stats = [
    {
      title: "Abonnements Actifs",
      value: activeCount,
      description: `abonnement${activeCount !== 1 ? "s" : ""} en cours`,
    },
    {
      title: "Abonnements Annulés",
      value: canceledCount,
      description: ` abonnement${canceledCount !== 1 ? "s" : ""} annulé${canceledCount !== 1 ? "s" : ""}`,
    },
    {
      title: "Total Mensuel",
      value: `${totalMonthlySpend.toFixed(2)}€`,
      description: "Coût total par mois",
    },
    {
      title: "Total Abonnements",
      value: subscriptions.length,
      description: "Tous statuts confondus",
    },
  ]

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat, index) => (
        <SubscriptionsStatsItem key={index} stat={stat} />
      ))}
    </div>
  )
}
