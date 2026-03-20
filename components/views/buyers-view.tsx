"use client"

import { useState } from "react"
import { Search, Building2, CheckCircle, Phone, Mail, TrendingUp, Users } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Empty, EmptyDescription, EmptyTitle } from "@/components/ui/empty"
import { InputGroup, InputGroupInput, InputGroupAddon } from "@/components/ui/input-group"
import type { Buyer } from "@/lib/types"

interface BuyersViewProps {
  buyers: Buyer[]
}

// Demo buyers if none loaded
const demoBuyers: Buyer[] = [
  {
    id: "db1",
    company_name: "Desert Flip Investments",
    contact_name: "James Chen",
    phone: "(602) 555-0198",
    email: "james@desertflip.com",
    buy_box_zipcodes: ["85004", "85008", "85012", "85016"],
    buy_box_cities: ["Phoenix", "Scottsdale"],
    buy_box_states: ["AZ"],
    property_types: ["SFR", "Duplex"],
    max_price: 350000,
    min_arv: 200000,
    preferred_structures: ["assignment", "double_close"],
    target_roi_percentage: 20,
    total_deals_closed: 42,
    total_deals_pitched: 54,
    close_rate: 77.8,
    average_response_time_hours: 2.5,
    reliability_score: 95,
    is_active: true,
    is_verified: true,
    proof_of_funds_verified: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "db2",
    company_name: "Southwest Home Buyers",
    contact_name: "Sarah Martinez",
    phone: "(480) 555-0147",
    email: "sarah@swhomebuyers.com",
    buy_box_zipcodes: ["85251", "85254", "85260"],
    buy_box_cities: ["Scottsdale", "Paradise Valley"],
    buy_box_states: ["AZ"],
    property_types: ["SFR"],
    max_price: 500000,
    min_arv: 300000,
    preferred_structures: ["assignment"],
    target_roi_percentage: 18,
    total_deals_closed: 28,
    total_deals_pitched: 43,
    close_rate: 65.1,
    average_response_time_hours: 4.0,
    reliability_score: 88,
    is_active: true,
    is_verified: true,
    proof_of_funds_verified: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "db3",
    company_name: "Valley Renovations LLC",
    contact_name: "Mike Thompson",
    phone: "(623) 555-0234",
    email: "mike@valleyreno.com",
    buy_box_zipcodes: ["85281", "85282", "85283"],
    buy_box_cities: ["Tempe", "Mesa"],
    buy_box_states: ["AZ"],
    property_types: ["SFR", "Condo"],
    max_price: 280000,
    min_arv: 150000,
    preferred_structures: ["assignment", "double_close", "subject_to"],
    target_roi_percentage: 25,
    total_deals_closed: 18,
    total_deals_pitched: 35,
    close_rate: 51.4,
    average_response_time_hours: 6.0,
    reliability_score: 75,
    is_active: true,
    is_verified: true,
    proof_of_funds_verified: false,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
]

export function BuyersView({ buyers }: BuyersViewProps) {
  const [searchQuery, setSearchQuery] = useState("")
  
  const displayBuyers = buyers.length > 0 ? buyers : demoBuyers

  const filteredBuyers = displayBuyers.filter(buyer => {
    const query = searchQuery.toLowerCase()
    return (
      buyer.company_name?.toLowerCase().includes(query) ||
      buyer.contact_name.toLowerCase().includes(query) ||
      buyer.buy_box_cities?.some(city => city.toLowerCase().includes(query)) ||
      buyer.buy_box_zipcodes?.some(zip => zip.includes(query))
    )
  })

  const formatCurrency = (value?: number) => {
    if (!value) return "N/A"
    if (value >= 1000000) return `$${(value / 1000000).toFixed(1)}M`
    if (value >= 1000) return `$${(value / 1000).toFixed(0)}K`
    return `$${value.toFixed(0)}`
  }

  const getReliabilityColor = (score?: number) => {
    if (!score) return "text-muted-foreground"
    if (score >= 80) return "text-success"
    if (score >= 60) return "text-warning"
    return "text-destructive"
  }

  return (
    <div className="flex flex-col gap-4 px-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Cash Buyers</h2>
        <Badge variant="secondary">{filteredBuyers.length} active</Badge>
      </div>

      <InputGroup>
        <InputGroupAddon>
          <Search className="h-4 w-4" />
        </InputGroupAddon>
        <InputGroupInput
          placeholder="Search by name, company, or area..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </InputGroup>

      <div className="flex flex-col gap-2">
        {filteredBuyers.length === 0 ? (
          <Empty>
            <Users className="h-10 w-10 text-muted-foreground" />
            <EmptyTitle>No buyers found</EmptyTitle>
            <EmptyDescription>
              {searchQuery ? "Try a different search term" : "Add buyers to your network"}
            </EmptyDescription>
          </Empty>
        ) : (
          filteredBuyers.map(buyer => (
            <Card key={buyer.id} className="overflow-hidden">
              <CardContent className="p-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium truncate">{buyer.company_name || buyer.contact_name}</p>
                      {buyer.is_verified && (
                        <CheckCircle className="h-3.5 w-3.5 text-primary shrink-0" />
                      )}
                    </div>
                    {buyer.company_name && (
                      <p className="text-xs text-muted-foreground">{buyer.contact_name}</p>
                    )}
                    
                    <div className="flex items-center gap-1 mt-2">
                      <Building2 className="h-3 w-3 text-muted-foreground" />
                      <span className="text-xs text-muted-foreground truncate">
                        {buyer.buy_box_cities?.slice(0, 2).join(", ")}
                        {buyer.buy_box_cities && buyer.buy_box_cities.length > 2 && ` +${buyer.buy_box_cities.length - 2}`}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-1 mt-2">
                      {buyer.preferred_structures?.slice(0, 2).map(structure => (
                        <Badge key={structure} variant="outline" className="text-[10px]">
                          {structure.replace('_', ' ')}
                        </Badge>
                      ))}
                      <Badge variant="secondary" className="text-[10px]">
                        Max {formatCurrency(buyer.max_price)}
                      </Badge>
                    </div>

                    <div className="flex gap-2 mt-3">
                      {buyer.phone && (
                        <Button size="sm" variant="outline" className="h-7 px-2 gap-1 text-xs">
                          <Phone className="h-3 w-3" />
                          Call
                        </Button>
                      )}
                      {buyer.email && (
                        <Button size="sm" variant="outline" className="h-7 px-2 gap-1 text-xs">
                          <Mail className="h-3 w-3" />
                          Email
                        </Button>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-1">
                    <div className="text-right">
                      <div className="flex items-center gap-1">
                        <TrendingUp className={`h-3 w-3 ${getReliabilityColor(buyer.reliability_score)}`} />
                        <span className={`text-sm font-bold ${getReliabilityColor(buyer.reliability_score)}`}>
                          {buyer.reliability_score || 0}
                        </span>
                      </div>
                      <Progress value={buyer.reliability_score || 0} className="h-1.5 w-12 mt-1" />
                      <span className="text-[10px] text-muted-foreground">Reliability</span>
                    </div>

                    <div className="mt-2 text-right">
                      <p className="text-xs font-medium">{buyer.close_rate?.toFixed(1)}%</p>
                      <p className="text-[10px] text-muted-foreground">Close Rate</p>
                    </div>

                    <div className="text-right">
                      <p className="text-xs font-medium">{buyer.total_deals_closed}</p>
                      <p className="text-[10px] text-muted-foreground">Deals Closed</p>
                    </div>

                    {buyer.proof_of_funds_verified && (
                      <Badge variant="default" className="text-[9px] mt-1">
                        POF Verified
                      </Badge>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}
