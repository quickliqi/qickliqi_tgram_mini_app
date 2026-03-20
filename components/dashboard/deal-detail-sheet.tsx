"use client"

import { MapPin, Bed, Bath, Square, Calendar, DollarSign, User, Phone, Mail, TrendingUp, AlertTriangle } from "lucide-react"
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Progress } from "@/components/ui/progress"
import type { Deal, BuyerMatch } from "@/lib/types"

interface DealDetailSheetProps {
  deal: Deal | null
  buyerMatches: BuyerMatch[]
  open: boolean
  onOpenChange: (open: boolean) => void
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

export function DealDetailSheet({ deal, buyerMatches, open, onOpenChange }: DealDetailSheetProps) {
  if (!deal) return null

  const formatCurrency = (value?: number) => {
    if (!value) return "N/A"
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value)
  }

  const formatDate = (date?: string) => {
    if (!date) return "N/A"
    return new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  }

  const property = deal.property
  const seller = deal.seller

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="h-[85vh] rounded-t-xl overflow-auto">
        <SheetHeader className="text-left">
          <div className="flex items-center gap-2 mb-1">
            <Badge className={statusColors[deal.status]}>
              {deal.status.replace('_', ' ').toUpperCase()}
            </Badge>
            <Badge variant="outline">{deal.deal_type.replace('_', ' ')}</Badge>
          </div>
          <SheetTitle className="text-lg">
            {property?.address || 'Property Details'}
          </SheetTitle>
          {property && (
            <p className="text-sm text-muted-foreground flex items-center gap-1">
              <MapPin className="h-3 w-3" />
              {property.city}, {property.state} {property.zipcode}
            </p>
          )}
        </SheetHeader>

        <div className="mt-6 flex flex-col gap-6">
          {/* Property Details */}
          {property && (
            <section>
              <h3 className="text-sm font-semibold mb-3">Property Details</h3>
              <div className="grid grid-cols-3 gap-3">
                <div className="flex flex-col items-center rounded-lg bg-muted/50 p-3">
                  <Bed className="h-4 w-4 text-muted-foreground mb-1" />
                  <span className="text-sm font-medium">{property.bedrooms || '-'}</span>
                  <span className="text-[10px] text-muted-foreground">Beds</span>
                </div>
                <div className="flex flex-col items-center rounded-lg bg-muted/50 p-3">
                  <Bath className="h-4 w-4 text-muted-foreground mb-1" />
                  <span className="text-sm font-medium">{property.bathrooms || '-'}</span>
                  <span className="text-[10px] text-muted-foreground">Baths</span>
                </div>
                <div className="flex flex-col items-center rounded-lg bg-muted/50 p-3">
                  <Square className="h-4 w-4 text-muted-foreground mb-1" />
                  <span className="text-sm font-medium">{property.sqft?.toLocaleString() || '-'}</span>
                  <span className="text-[10px] text-muted-foreground">Sq Ft</span>
                </div>
              </div>

              {/* Distress Indicators */}
              {property.distress_score && property.distress_score > 0 && (
                <div className="mt-3 rounded-lg border p-3">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-medium flex items-center gap-1">
                      <AlertTriangle className="h-3 w-3 text-warning" />
                      Distress Score
                    </span>
                    <span className="text-sm font-bold text-primary">{property.distress_score}/100</span>
                  </div>
                  <Progress value={property.distress_score} className="h-2" />
                  <div className="flex flex-wrap gap-1 mt-2">
                    {property.tax_delinquent && <Badge variant="outline" className="text-[10px]">Tax Delinquent</Badge>}
                    {property.vacancy_flag && <Badge variant="outline" className="text-[10px]">Vacant</Badge>}
                    {property.probate_flag && <Badge variant="outline" className="text-[10px]">Probate</Badge>}
                    {property.foreclosure_status && property.foreclosure_status !== 'none' && (
                      <Badge variant="outline" className="text-[10px]">Foreclosure</Badge>
                    )}
                  </div>
                </div>
              )}
            </section>
          )}

          <Separator />

          {/* Deal Financials */}
          <section>
            <h3 className="text-sm font-semibold mb-3 flex items-center gap-1">
              <DollarSign className="h-4 w-4" />
              Deal Financials
            </h3>
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-lg bg-muted/50 p-3">
                <span className="text-[10px] text-muted-foreground">Contract Price</span>
                <p className="text-sm font-medium">{formatCurrency(deal.contract_price)}</p>
              </div>
              <div className="rounded-lg bg-primary/10 p-3">
                <span className="text-[10px] text-muted-foreground">Assignment Fee</span>
                <p className="text-sm font-bold text-primary">{formatCurrency(deal.assignment_fee)}</p>
              </div>
              <div className="rounded-lg bg-muted/50 p-3">
                <span className="text-[10px] text-muted-foreground">ARV</span>
                <p className="text-sm font-medium">{formatCurrency(deal.arv)}</p>
              </div>
              <div className="rounded-lg bg-muted/50 p-3">
                <span className="text-[10px] text-muted-foreground">MAO</span>
                <p className="text-sm font-medium">{formatCurrency(deal.mao)}</p>
              </div>
            </div>
          </section>

          <Separator />

          {/* Seller Info */}
          {seller && (
            <section>
              <h3 className="text-sm font-semibold mb-3 flex items-center gap-1">
                <User className="h-4 w-4" />
                Seller Contact
              </h3>
              <div className="rounded-lg border p-3">
                <p className="font-medium">{seller.first_name} {seller.last_name}</p>
                {seller.motivation_level && (
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-xs text-muted-foreground">Motivation:</span>
                    <Progress value={seller.motivation_level * 10} className="h-1.5 flex-1" />
                    <span className="text-xs font-medium">{seller.motivation_level}/10</span>
                  </div>
                )}
                <div className="flex gap-2 mt-3">
                  {seller.phone && (
                    <Button size="sm" variant="outline" className="flex-1 gap-1">
                      <Phone className="h-3 w-3" />
                      Call
                    </Button>
                  )}
                  {seller.email && (
                    <Button size="sm" variant="outline" className="flex-1 gap-1">
                      <Mail className="h-3 w-3" />
                      Email
                    </Button>
                  )}
                </div>
              </div>
            </section>
          )}

          {/* Top Buyer Matches */}
          {buyerMatches.length > 0 && (
            <>
              <Separator />
              <section>
                <h3 className="text-sm font-semibold mb-3 flex items-center gap-1">
                  <TrendingUp className="h-4 w-4" />
                  Top Buyer Matches
                </h3>
                <div className="flex flex-col gap-2">
                  {buyerMatches.slice(0, 3).map(match => (
                    <div key={match.id} className="flex items-center justify-between rounded-lg border p-3">
                      <div>
                        <p className="text-sm font-medium">{match.buyer?.company_name || match.buyer?.contact_name}</p>
                        <p className="text-xs text-muted-foreground">{match.buyer?.contact_name}</p>
                      </div>
                      <div className="text-right">
                        <Badge variant={match.confidence_score && match.confidence_score >= 70 ? "default" : "secondary"}>
                          {match.confidence_score}%
                        </Badge>
                        {match.buyer?.close_rate && (
                          <p className="text-[10px] text-muted-foreground mt-1">
                            {match.buyer.close_rate}% close rate
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </>
          )}

          {/* Timeline */}
          <Separator />
          <section>
            <h3 className="text-sm font-semibold mb-3 flex items-center gap-1">
              <Calendar className="h-4 w-4" />
              Timeline
            </h3>
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-lg bg-muted/50 p-3">
                <span className="text-[10px] text-muted-foreground">Contract Date</span>
                <p className="text-xs font-medium">{formatDate(deal.contract_date)}</p>
              </div>
              <div className="rounded-lg bg-muted/50 p-3">
                <span className="text-[10px] text-muted-foreground">Inspection</span>
                <p className="text-xs font-medium">{formatDate(deal.inspection_deadline)}</p>
              </div>
              <div className="rounded-lg bg-muted/50 p-3">
                <span className="text-[10px] text-muted-foreground">Closing Date</span>
                <p className="text-xs font-medium">{formatDate(deal.closing_date)}</p>
              </div>
              <div className="rounded-lg bg-muted/50 p-3">
                <span className="text-[10px] text-muted-foreground">Created</span>
                <p className="text-xs font-medium">{formatDate(deal.created_at)}</p>
              </div>
            </div>
          </section>

          {/* Actions */}
          <div className="flex gap-2 pt-4 pb-6">
            <Button className="flex-1">Update Status</Button>
            <Button variant="outline" className="flex-1">Pitch to Buyers</Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
