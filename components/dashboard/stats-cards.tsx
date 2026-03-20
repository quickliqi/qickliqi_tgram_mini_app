"use client"

import { TrendingUp, DollarSign, Target, Home } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import type { DashboardStats } from "@/lib/types"

interface StatsCardsProps {
  stats: DashboardStats
}

export function StatsCards({ stats }: StatsCardsProps) {
  const formatCurrency = (value: number) => {
    if (value >= 1000000) return `$${(value / 1000000).toFixed(1)}M`
    if (value >= 1000) return `$${(value / 1000).toFixed(0)}K`
    return `$${value.toFixed(0)}`
  }

  const cards = [
    {
      label: "Active Deals",
      value: stats.activeDeals.toString(),
      subtext: `${stats.totalDeals} total`,
      icon: Target,
      color: "text-primary",
      bgColor: "bg-primary/10",
    },
    {
      label: "Revenue",
      value: formatCurrency(stats.totalRevenue),
      subtext: `Avg ${formatCurrency(stats.avgAssignmentFee)}`,
      icon: DollarSign,
      color: "text-success",
      bgColor: "bg-success/10",
    },
    {
      label: "Conversion",
      value: `${stats.conversionRate.toFixed(1)}%`,
      subtext: `${stats.closedDeals} closed`,
      icon: TrendingUp,
      color: "text-accent",
      bgColor: "bg-accent/10",
    },
    {
      label: "Properties",
      value: stats.propertiesScraped.toString(),
      subtext: `${stats.highDistressCount} high distress`,
      icon: Home,
      color: "text-chart-4",
      bgColor: "bg-chart-4/10",
    },
  ]

  return (
    <div className="grid grid-cols-2 gap-3 px-4">
      {cards.map((card) => (
        <Card key={card.label} className="overflow-hidden">
          <CardContent className="p-3">
            <div className="flex items-start justify-between">
              <div className="flex flex-col gap-0.5">
                <span className="text-xs text-muted-foreground">{card.label}</span>
                <span className="text-xl font-bold tracking-tight">{card.value}</span>
                <span className="text-xs text-muted-foreground">{card.subtext}</span>
              </div>
              <div className={`rounded-lg p-2 ${card.bgColor}`}>
                <card.icon className={`h-4 w-4 ${card.color}`} />
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
