import type React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card"

interface Stat {
  title: string
  value: string | number
  description: string
}

interface SubscriptionsStatsItemProps {
  stat: Stat
}

const SubscriptionsStatsItem: React.FC<SubscriptionsStatsItemProps> = ({
  stat,
}) => (
  <Card>
    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
      <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
    </CardHeader>
    <CardContent>
      <div className="text-2xl font-bold">{stat.value}</div>
      <p className="text-xs text-muted-foreground">{stat.description}</p>
    </CardContent>
  </Card>
)

export default SubscriptionsStatsItem
