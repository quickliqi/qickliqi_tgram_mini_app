"use client"

import { MapPin, Bed, Bath, Square, ChevronRight } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import type { Deal } from "@/lib/types"

interface DealCardProps {
  deal: Deal
  onClick: () => void
}

const statusColors: Record<string, string> = {
  lead: "bg-muted text-muted-foreground",
  contacted: "bg-chart-4/20 text-chart-4",
  negotiating: "bg-warning/20 text-warning-foreground",
  under_contract: "bg-primary/20 text-primary",
  assigned: "bg-accent/20 text-accent-foreground",
  closed: "bg-success/20 text-success-foreground",
  dead: "bg-destructive/20 text-destructive",
}

const statusLabels: Record<string, string> = {
  lead: "Lead",
  contacted: "Contacted",
  negotiating: "Negotiating",
  under_contract: "Under Contract",
  assigned: "Assigned",
  closed: "Closed",
  dead: "Dead",
}

export function DealCard({ deal, onClick }: DealCardProps) {
  const formatCurrency = (value?: number) => {
    if (!value) return "N/A"
    if (value >= 1000000) return `$${(value / 1000000).toFixed(1)}M`
    if (value >= 1000) return `$${(value / 1000).toFixed(0)}K`
    return `$${value.toFixed(0)}`
  }

  const property = deal.property

  return (
    <Card 
      className="cursor-pointer transition-all hover:shadow-md active:scale-[0.98]"
      onClick={onClick}
    >
      <CardContent className="p-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <Badge 
                variant="secondary" 
                className={`text-[10px] font-medium ${statusColors[deal.status] || statusColors.lead}`}
              >
                {statusLabels[deal.status] || deal.status}
              </Badge>
              {deal.confidence_score && deal.confidence_score >= 70 && (
                <Badge variant="outline" className="text-[10px] border-success text-success">
                  {deal.confidence_score}% match
                </Badge>
              )}
            </div>
            
            {property && (
              <>
                <p className="mt-1.5 text-sm font-medium leading-tight truncate">
                  {property.address}
                </p>
                <div className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                  <MapPin className="h-3 w-3 shrink-0" />
                  <span className="truncate">{property.city}, {property.state} {property.zipcode}</span>
                </div>
                
                <div className="mt-2 flex items-center gap-3 text-xs text-muted-foreground">
                  {property.bedrooms && (
                    <span className="flex items-center gap-1">
                      <Bed className="h-3 w-3" /> {property.bedrooms}
                    </span>
                  )}
                  {property.bathrooms && (
                    <span className="flex items-center gap-1">
                      <Bath className="h-3 w-3" /> {property.bathrooms}
                    </span>
                  )}
                  {property.sqft && (
                    <span className="flex items-center gap-1">
                      <Square className="h-3 w-3" /> {property.sqft.toLocaleString()}
                    </span>
                  )}
                </div>
              </>
            )}
          </div>
          
          <div className="flex flex-col items-end gap-1">
            <span className="text-sm font-semibold text-primary">
              {formatCurrency(deal.assignment_fee)}
            </span>
            <span className="text-[10px] text-muted-foreground">
              Assignment Fee
            </span>
            <ChevronRight className="mt-1 h-4 w-4 text-muted-foreground" />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
