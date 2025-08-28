import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Calendar, Euro, UserCheck } from "lucide-react"
import AvatarUser from "../AvatarUserClient"

interface SubscriptionCardProps {
  subscription: {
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
}

const statusVariants = {
  active: "default",
  trialing: "secondary",
  canceled: "destructive",
  expired: "outline",
  past_due: "destructive",
  unpaid: "destructive",
} as const
const statusLabels = {
  active: "Actif",
  trialing: "Essai gratuit",
  canceled: "Annulé",
  expired: "Expiré",
  past_due: "Paiement en retard",
  unpaid: "Impayé",
}

export default function SubscriptionCard({
  subscription,
}: SubscriptionCardProps) {
  return (
    <Card className="w-full">
      <CardHeader className="pb-4">
        <SubscriptionCardHeader
          creator={subscription.creator}
          plan={subscription.plan}
          status={subscription.status}
        />
      </CardHeader>
      <CardContent className="space-y-3">
        <SubscriptionCardDetails
          plan={subscription.plan}
          seats={subscription.seats}
          periodStart={subscription.periodStart}
          periodEnd={subscription.periodEnd}
          cancelAtPeriodEnd={subscription.cancelAtPeriodEnd}
        />
      </CardContent>
    </Card>
  )
}

// Header subcomponent
function SubscriptionCardHeader({
  creator,
  plan,
  status,
}: {
  creator?: { id: string; name: string; image?: string } | null
  plan: { name: string; description?: string }
  status: string
}) {
  return (
    <>
      {creator && (
        <div className="flex items-center gap-2 text-sm">
          <AvatarUser
            user={{
              id: creator.id,
              name: creator.name,
              image: creator.image,
            }}
          />
          <span>Créateur: {creator.name}</span>
        </div>
      )}
      <div className="flex items-center justify-between">
        <CardTitle className="text-lg font-semibold">{plan.name}</CardTitle>
        <Badge
          variant={
            statusVariants[status as keyof typeof statusVariants] || "outline"
          }
        >
          {statusLabels[status as keyof typeof statusLabels] || status}
        </Badge>
      </div>
      {plan.description && (
        <p className="text-sm text-muted-foreground mt-1">{plan.description}</p>
      )}
    </>
  )
}

// Details subcomponent
function formatDate(date?: Date) {
  if (!date) {
    return "Non défini"
  }

  return new Date(date).toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  })
}

function PriceDetail({ price }: { price?: string }) {
  return (
    <div className="flex items-center gap-2 text-sm">
      <Euro className="h-4 w-4 text-muted-foreground" />
      <span className="font-medium">
        {price ? `${price}€/mois` : "Prix non disponible"}
      </span>
    </div>
  )
}

function SeatsDetail({ seats }: { seats: number }) {
  return (
    <div className="flex items-center gap-2 text-sm">
      <UserCheck className="h-4 w-4 text-muted-foreground" />
      <span>Sièges: {seats}</span>
    </div>
  )
}

function PeriodDetail({ label, date }: { label: string; date?: Date }) {
  if (!date) {
    return null
  }

  return (
    <div className="flex items-center gap-2 text-sm">
      <Calendar className="h-4 w-4 text-muted-foreground" />
      <span>
        {label}: {formatDate(date)}
      </span>
    </div>
  )
}

function CancelNotice({ show }: { show?: boolean }) {
  if (!show) {
    return null
  }

  return (
    <div className="bg-muted p-2 rounded-md border border-border">
      <p className="text-sm text-muted-foreground">
        ⚠️ Sera annulé à la fin de la période
      </p>
    </div>
  )
}

function SubscriptionCardDetails({
  plan,
  seats,
  periodStart,
  periodEnd,
  cancelAtPeriodEnd,
}: {
  plan: { price?: string }
  seats: number
  periodStart?: Date
  periodEnd?: Date
  cancelAtPeriodEnd?: boolean
}) {
  return (
    <>
      <PriceDetail price={plan.price} />
      <SeatsDetail seats={seats} />
      <PeriodDetail label="Début" date={periodStart} />
      <PeriodDetail label="Prochain paiement" date={periodEnd} />
      <CancelNotice show={cancelAtPeriodEnd} />
    </>
  )
}
